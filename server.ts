import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  configurarSenhaInicialAdmin,
  emitirTokenSessaoAdmin,
  extrairTokenBearer,
  getLojaIdAtual,
  getUsuarioAdminAtual,
  precisaConfigurarSenhaInicial,
  validarChaveSetupAdmin,
  verificarSenhaAdmin,
  verificarTokenSessaoAdmin,
} from './src/lib/auth.js';
import {
  atualizarLoja,
  atualizarProduto,
  atualizarStatusVenda,
  buscarLojaPorId,
  buscarLojaPublicaPorSlug,
  buscarProdutoPorId,
  criarProduto,
  criarVenda,
  excluirProduto,
  excluirVenda,
  listarProdutos,
  listarVendas,
  obterResumoDashboard,
} from './src/lib/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface AdminRequest extends Request {
  adminSession?: {
    sub: string;
    loja_id: number;
    papel: string;
    exp: number;
  };
}

/**
 * Middleware de segurança: bloqueia qualquer acesso às rotas /api/admin/*
 * sem token administrativo válido verificado no servidor.
 */
function exigirAdminAutenticado(req: AdminRequest, res: Response, next: NextFunction) {
  const token = extrairTokenBearer(req);
  const sessao = verificarTokenSessaoAdmin(token);
  if (!sessao) {
    return res.status(401).json({
      erro: 'Acesso restrito. Faça login como administrador para continuar.',
    });
  }
  req.adminSession = sessao;
  return next();
}

async function iniciarServidor() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // ==========================================================================
  // ROTAS DE AUTENTICAÇÃO ADMINISTRATIVA (/api/auth/*)
  // ==========================================================================

  app.get('/api/auth/status', (req: AdminRequest, res: Response) => {
    const token = extrairTokenBearer(req);
    const sessao = verificarTokenSessaoAdmin(token);
    return res.json({
      precisaConfigurarSenha: precisaConfigurarSenhaInicial(),
      autenticado: Boolean(sessao),
      usuario: sessao ? getUsuarioAdminAtual() : null,
    });
  });

  // Configuração inicial protegida por uma chave de provisionamento compartilhada fora da aplicação.
  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const { senha, chaveSetup } = req.body || {};
    const chaveValida = validarChaveSetupAdmin(chaveSetup);
    if (chaveValida === null) {
      return res.status(503).json({
        erro: 'Configuração inicial indisponível. Defina ADMIN_SETUP_KEY no servidor.',
      });
    }
    if (!chaveValida) {
      return res.status(401).json({ erro: 'Chave de configuração inválida.' });
    }
    const resultado = configurarSenhaInicialAdmin(senha);
    if (!resultado.ok) {
      return res.status(400).json({ erro: resultado.erro });
    }
    const token = emitirTokenSessaoAdmin(1);
    return res.status(201).json({
      token,
      usuario: getUsuarioAdminAtual(),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    if (precisaConfigurarSenhaInicial()) {
      return res.status(400).json({
        erro: 'Defina a senha inicial do administrador antes de entrar.',
      });
    }
    const { senha } = req.body || {};
    if (!verificarSenhaAdmin(senha)) {
      return res.status(401).json({ erro: 'Senha administrativa incorreta.' });
    }
    const token = emitirTokenSessaoAdmin(1);
    return res.json({
      token,
      usuario: getUsuarioAdminAtual(),
    });
  });

  // ==========================================================================
  // ROTAS DE API ADMINISTRATIVAS — PROTEGIDAS POR exigirAdminAutenticado
  // ==========================================================================

  const adminRouter = express.Router();
  adminRouter.use(exigirAdminAutenticado);

  // GET /api/admin/dashboard?dias=30
  adminRouter.get('/dashboard', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const dias = Number(req.query.dias || 30);
      const resumo = await obterResumoDashboard(lojaId, dias);
      return res.json({
        ...resumo,
        usuario: getUsuarioAdminAtual(),
      });
    } catch (erro) {
      console.error('Erro em GET /api/admin/dashboard:', erro);
      return res.status(500).json({ erro: 'Não foi possível carregar o resumo do painel.' });
    }
  });

  // GET /api/admin/loja
  adminRouter.get('/loja', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const loja = await buscarLojaPorId(lojaId);
      if (!loja) {
        return res.status(404).json({ erro: 'Loja não encontrada.' });
      }
      return res.json({ loja, usuario: getUsuarioAdminAtual() });
    } catch (erro) {
      console.error('Erro em GET /api/admin/loja:', erro);
      return res.status(500).json({ erro: 'Erro ao buscar configurações da loja.' });
    }
  });

  // PATCH /api/admin/loja
  adminRouter.patch('/loja', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const { nome, slug, whatsapp, logo_url, cor_primaria, cor_secundaria, cor_fundo, cor_texto } =
        req.body || {};

      if (nome !== undefined && String(nome).trim().length < 2) {
        return res.status(400).json({ erro: 'O nome da loja deve ter pelo menos 2 caracteres.' });
      }

      const hexRegex = /^#[0-9A-Fa-f]{6}$/;
      const cores = { cor_primaria, cor_secundaria, cor_fundo, cor_texto };
      for (const [chave, valor] of Object.entries(cores)) {
        if (valor !== undefined && !hexRegex.test(String(valor))) {
          return res
            .status(400)
            .json({ erro: `Cor inválida em ${chave}. Utilize o formato hexadecimal (#RRGGBB).` });
        }
      }

      const lojaAtualizada = await atualizarLoja(lojaId, {
        nome,
        slug,
        whatsapp,
        logo_url,
        cor_primaria,
        cor_secundaria,
        cor_fundo,
        cor_texto,
      });

      if (!lojaAtualizada) {
        return res.status(404).json({ erro: 'Loja não encontrada.' });
      }

      return res.json({ loja: lojaAtualizada });
    } catch (erro) {
      console.error('Erro em PATCH /api/admin/loja:', erro);
      return res.status(500).json({ erro: 'Erro ao atualizar a aparência da loja.' });
    }
  });

  // GET /api/admin/produtos
  adminRouter.get('/produtos', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const filtro = String(req.query.filtro || 'todos');
      const busca = String(req.query.busca || '');
      const categoria = String(req.query.categoria || '');

      const produtos = await listarProdutos(lojaId, { filtro, busca, categoria });
      return res.json({ produtos });
    } catch (erro) {
      console.error('Erro em GET /api/admin/produtos:', erro);
      return res.status(500).json({ erro: 'Erro ao listar produtos.' });
    }
  });

  // POST /api/admin/produtos
  adminRouter.post('/produtos', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const { nome, categoria, material, preco, estoque, ativo, imagem } = req.body || {};

      if (!nome || String(nome).trim().length < 2) {
        return res.status(400).json({ erro: 'Informe o nome da peça (mínimo 2 caracteres).' });
      }
      const precoNum = Number(preco);
      if (Number.isNaN(precoNum) || precoNum <= 0) {
        return res.status(400).json({ erro: 'Informe um preço válido maior que zero.' });
      }
      const estoqueNum = Number(estoque ?? 0);
      if (Number.isNaN(estoqueNum) || estoqueNum < 0) {
        return res.status(400).json({ erro: 'O estoque deve ser zero ou positivo.' });
      }

      const produto = await criarProduto(lojaId, {
        nome,
        categoria: categoria || 'Anéis',
        material: material || 'Prata 925',
        preco: precoNum,
        estoque: estoqueNum,
        ativo: ativo !== undefined ? Boolean(ativo) : true,
        imagem: imagem || '',
      });

      return res.status(201).json({ produto });
    } catch (erro) {
      console.error('Erro em POST /api/admin/produtos:', erro);
      return res.status(500).json({ erro: 'Erro ao cadastrar produto.' });
    }
  });

  // GET /api/admin/produtos/:id
  adminRouter.get('/produtos/:id', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: 'ID de produto inválido.' });
      }
      const produto = await buscarProdutoPorId(lojaId, id);
      if (!produto) {
        return res.status(404).json({ erro: 'Produto não encontrado nesta loja.' });
      }
      return res.json({ produto });
    } catch (erro) {
      console.error('Erro em GET /api/admin/produtos/:id:', erro);
      return res.status(500).json({ erro: 'Erro ao buscar produto.' });
    }
  });

  // PUT /api/admin/produtos/:id
  adminRouter.put('/produtos/:id', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: 'ID de produto inválido.' });
      }
      const { nome, categoria, material, preco, estoque, ativo, imagem } = req.body || {};

      if (nome !== undefined && String(nome).trim().length < 2) {
        return res.status(400).json({ erro: 'Informe um nome válido para a peça.' });
      }
      if (preco !== undefined && (Number.isNaN(Number(preco)) || Number(preco) <= 0)) {
        return res.status(400).json({ erro: 'Informe um preço válido maior que zero.' });
      }
      if (estoque !== undefined && (Number.isNaN(Number(estoque)) || Number(estoque) < 0)) {
        return res.status(400).json({ erro: 'O estoque não pode ser negativo.' });
      }

      const produto = await atualizarProduto(lojaId, id, {
        nome,
        categoria,
        material,
        preco,
        estoque,
        ativo,
        imagem,
      });

      if (!produto) {
        return res.status(404).json({ erro: 'Produto não encontrado nesta loja.' });
      }

      return res.json({ produto });
    } catch (erro) {
      console.error('Erro em PUT /api/admin/produtos/:id:', erro);
      return res.status(500).json({ erro: 'Erro ao atualizar produto.' });
    }
  });

  // DELETE /api/admin/produtos/:id
  adminRouter.delete('/produtos/:id', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: 'ID de produto inválido.' });
      }
      const removido = await excluirProduto(lojaId, id);
      if (!removido) {
        return res.status(404).json({ erro: 'Produto não encontrado nesta loja.' });
      }
      return res.json({ sucesso: true });
    } catch (erro) {
      console.error('Erro em DELETE /api/admin/produtos/:id:', erro);
      return res.status(500).json({ erro: 'Erro ao excluir produto.' });
    }
  });

  // GET /api/admin/vendas
  adminRouter.get('/vendas', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const status = String(req.query.status || 'todos');
      const busca = String(req.query.busca || '');
      const dias = Number(req.query.dias || 0);

      const vendas = await listarVendas(lojaId, { status, busca, dias });
      return res.json({ vendas });
    } catch (erro) {
      console.error('Erro em GET /api/admin/vendas:', erro);
      return res.status(500).json({ erro: 'Erro ao listar vendas.' });
    }
  });

  // POST /api/admin/vendas
  adminRouter.post('/vendas', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const { cliente, whatsapp, status, itens, total } = req.body || {};

      if (!cliente || String(cliente).trim().length < 2) {
        return res.status(400).json({ erro: 'Informe o nome do cliente.' });
      }
      if (!Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ erro: 'Adicione pelo menos um item ao pedido.' });
      }

      const venda = await criarVenda(lojaId, {
        cliente,
        whatsapp: whatsapp || '',
        status: status || 'pendente',
        itens,
        total,
      });

      return res.status(201).json({ venda });
    } catch (erro) {
      console.error('Erro em POST /api/admin/vendas:', erro);
      return res.status(500).json({ erro: 'Erro ao registrar pedido.' });
    }
  });

  // PATCH /api/admin/vendas/:id (baixa automática ao virar pago/enviado e estorno ao cancelar)
  adminRouter.patch('/vendas/:id', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const id = Number(req.params.id);
      const { status } = req.body || {};

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: 'ID do pedido inválido.' });
      }
      if (!['pendente', 'pago', 'enviado', 'cancelado'].includes(status)) {
        return res.status(400).json({ erro: 'Status inválido para o pedido.' });
      }

      const venda = await atualizarStatusVenda(lojaId, id, status);
      if (!venda) {
        return res.status(404).json({ erro: 'Pedido não encontrado nesta loja.' });
      }

      return res.json({ venda });
    } catch (erro) {
      console.error('Erro em PATCH /api/admin/vendas/:id:', erro);
      return res.status(500).json({ erro: 'Erro ao atualizar status do pedido.' });
    }
  });

  // DELETE /api/admin/vendas/:id
  adminRouter.delete('/vendas/:id', async (req: AdminRequest, res: Response) => {
    try {
      const lojaId = getLojaIdAtual(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erro: 'ID do pedido inválido.' });
      }
      const removido = await excluirVenda(lojaId, id);
      if (!removido) {
        return res.status(404).json({ erro: 'Pedido não encontrado nesta loja.' });
      }
      return res.json({ sucesso: true });
    } catch (erro) {
      console.error('Erro em DELETE /api/admin/vendas/:id:', erro);
      return res.status(500).json({ erro: 'Erro ao excluir pedido.' });
    }
  });

  app.use('/api/admin', adminRouter);

  // ==========================================================================
  // ROTAS PÚBLICAS DA VITRINE (/[slug]) — SOMENTE LEITURA + PRÉ-PEDIDO WHATSAPP
  // ==========================================================================

  app.get('/api/public/:slug', async (req, res) => {
    try {
      const dados = await buscarLojaPublicaPorSlug(req.params.slug);
      if (!dados) {
        return res.status(404).json({ erro: 'Vitrine não encontrada.' });
      }
      return res.json(dados);
    } catch (erro) {
      console.error('Erro em GET /api/public/:slug:', erro);
      return res.status(500).json({ erro: 'Erro ao carregar vitrine da loja.' });
    }
  });

  // Cria pré-pedido PENDENTE (sem baixar estoque) para finalização via WhatsApp
  app.post('/api/public/:slug/vendas', async (req, res) => {
    try {
      const dadosLoja = await buscarLojaPublicaPorSlug(req.params.slug);
      if (!dadosLoja) {
        return res.status(404).json({ erro: 'Loja não encontrada.' });
      }
      const { cliente, whatsapp, itens } = req.body || {};
      if (!Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ erro: 'Sua sacola está vazia.' });
      }

      const venda = await criarVenda(dadosLoja.loja.id, {
        cliente: cliente && String(cliente).trim().length >= 2 ? cliente : 'Cliente WhatsApp',
        whatsapp: whatsapp || '',
        status: 'pendente',
        itens,
      });

      return res.status(201).json({ venda });
    } catch (erro) {
      console.error('Erro em POST /api/public/:slug/vendas:', erro);
      return res.status(500).json({ erro: 'Erro ao registrar pré-pedido na vitrine.' });
    }
  });

  // ==========================================================================
  // FRONTEND VITE (DEV) OU ESTÁTICO (PRODUÇÃO)
  // ==========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor GabyPratas ativo em http://localhost:${PORT}`);
  });
}

iniciarServidor();
