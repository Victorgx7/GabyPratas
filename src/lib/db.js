/**
 * Camada isolada de acesso a dados (PostgreSQL + Fallback em Memória).
 *
 * Regras de negócio & Multi-Tenant:
 * - Todas as operações administrativas filtram estritamente por `loja_id`.
 * - Pedidos criados pela vitrine nascem com `status = 'pendente'` e `estoque_baixado = false`
 *   (não descontam estoque enquanto o cliente negocia no WhatsApp).
 * - Quando o lojista muda o status para `pago` ou `enviado`, o estoque é baixado
 *   automaticamente uma única vez (`estoque_baixado = true`).
 * - Se um pedido já baixado for marcado como `cancelado`, o estoque é estornado
 *   automaticamente (`estoque_baixado = false`).
 */

let pgPool = null;

async function obterPoolPostgres() {
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL === '1') {
      throw new Error('DATABASE_URL precisa ser configurada em produção.');
    }
    return null;
  }
  if (pgPool) {
    return pgPool;
  }
  const pg = await import('pg');
  if (!pg.Pool) {
    throw new Error('O driver PostgreSQL não disponibilizou o pool de conexões.');
  }
  pgPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
  });
  return pgPool;
}

function sanitizarUrlImagem(url) {
  const limpa = String(url || '').trim();
  if (!limpa) return '';
  if (limpa.startsWith('/')) return limpa;
  try {
    const parsed = new URL(limpa);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function diasAtras(dias, horas = 0) {
  const agora = Date.now();
  return new Date(agora - dias * 86400000 - horas * 3600000).toISOString();
}

const estadoMemoria = {
  proximoProdutoId: 7,
  proximaVendaId: 1051,
  proximoItemId: 15,
  lojas: [
    {
      id: 1,
      slug: 'gabypratas',
      nome: 'GabyPratas',
      whatsapp: '5511998423190',
      logo_url: '',
      cor_primaria: '#E5E5E5',
      cor_secundaria: '#C0C0C0',
      cor_fundo: '#0A0A0A',
      cor_texto: '#F2F2F2',
      criado_em: diasAtras(120),
    },
  ],
  produtos: [
    {
      id: 1,
      loja_id: 1,
      nome: 'Anel Solitário Lumière',
      categoria: 'Anéis',
      material: 'Prata 925',
      preco: 249.9,
      estoque: 14,
      ativo: true,
      imagem: '/src/assets/images/produto_anel_prata_1797913143185.jpg',
      criado_em: diasAtras(45),
    },
    {
      id: 2,
      loja_id: 1,
      nome: 'Colar Veneziana Hexágono',
      categoria: 'Colares',
      material: 'Prata 925',
      preco: 319.0,
      estoque: 4,
      ativo: true,
      imagem: '/src/assets/images/produto_colar_veneziana_1797913143232.jpg',
      criado_em: diasAtras(38),
    },
    {
      id: 3,
      loja_id: 1,
      nome: 'Pulseira Riviera Zircônia',
      categoria: 'Pulseiras',
      material: 'Prata 925',
      preco: 489.0,
      estoque: 3,
      ativo: true,
      imagem: '/src/assets/images/produto_pulseira_riviera_1797913145173.jpg',
      criado_em: diasAtras(32),
    },
    {
      id: 4,
      loja_id: 1,
      nome: 'Brinco Argola Escultural',
      categoria: 'Brincos',
      material: 'Prata 925',
      preco: 198.0,
      estoque: 18,
      ativo: true,
      imagem: '/src/assets/images/produto_brinco_argola_1797913143151.jpg',
      criado_em: diasAtras(25),
    },
    {
      id: 5,
      loja_id: 1,
      nome: 'Choker Elos Ovais',
      categoria: 'Colares',
      material: 'Prata 925',
      preco: 389.0,
      estoque: 0,
      ativo: true,
      imagem: '/src/assets/images/produto_choker_elos_1797913144596.jpg',
      criado_em: diasAtras(20),
    },
    {
      id: 6,
      loja_id: 1,
      nome: 'Conjunto Minimalist Obsidiana',
      categoria: 'Conjuntos',
      material: 'Prata 925',
      preco: 649.0,
      estoque: 7,
      ativo: true,
      imagem: '/src/assets/images/hero_gabypratas_1797913141587.jpg',
      criado_em: diasAtras(14),
    },
  ],
  vendas: [
    {
      id: 1050,
      loja_id: 1,
      cliente: 'Camila Ferraz',
      whatsapp: '5511971204498',
      total: 319.0,
      status: 'pendente',
      estoque_baixado: false,
      criado_em: diasAtras(0, 3),
      itens: [
        {
          id: 14,
          venda_id: 1050,
          produto_id: 2,
          produto_nome: 'Colar Veneziana Hexágono',
          quantidade: 1,
          preco_unitario: 319.0,
        },
      ],
    },
    {
      id: 1049,
      loja_id: 1,
      cliente: 'Mariana Albuquerque',
      whatsapp: '5511987654321',
      total: 489.0,
      status: 'pago',
      estoque_baixado: true,
      criado_em: diasAtras(1, 5),
      itens: [
        {
          id: 13,
          venda_id: 1049,
          produto_id: 3,
          produto_nome: 'Pulseira Riviera Zircônia',
          quantidade: 1,
          preco_unitario: 489.0,
        },
      ],
    },
    {
      id: 1048,
      loja_id: 1,
      cliente: 'Beatriz Nogueira',
      whatsapp: '5521994321180',
      total: 568.9,
      status: 'enviado',
      estoque_baixado: true,
      criado_em: diasAtras(3, 2),
      itens: [
        {
          id: 11,
          venda_id: 1048,
          produto_id: 1,
          produto_nome: 'Anel Solitário Lumière',
          quantidade: 1,
          preco_unitario: 249.9,
        },
        {
          id: 12,
          venda_id: 1048,
          produto_id: 2,
          produto_nome: 'Colar Veneziana Hexágono',
          quantidade: 1,
          preco_unitario: 319.0,
        },
      ],
    },
    {
      id: 1047,
      loja_id: 1,
      cliente: 'Larissa Mendonça',
      whatsapp: '5531991108844',
      total: 649.0,
      status: 'pago',
      estoque_baixado: true,
      criado_em: diasAtras(5, 6),
      itens: [
        {
          id: 10,
          venda_id: 1047,
          produto_id: 6,
          produto_nome: 'Conjunto Minimalist Obsidiana',
          quantidade: 1,
          preco_unitario: 649.0,
        },
      ],
    },
    {
      id: 1046,
      loja_id: 1,
      cliente: 'Isabela Monteiro',
      whatsapp: '5511964532201',
      total: 396.0,
      status: 'enviado',
      estoque_baixado: true,
      criado_em: diasAtras(9, 4),
      itens: [
        {
          id: 9,
          venda_id: 1046,
          produto_id: 4,
          produto_nome: 'Brinco Argola Escultural',
          quantidade: 2,
          preco_unitario: 198.0,
        },
      ],
    },
    {
      id: 1045,
      loja_id: 1,
      cliente: 'Fernanda Cavalcanti',
      whatsapp: '5511955430019',
      total: 878.0,
      status: 'pago',
      estoque_baixado: true,
      criado_em: diasAtras(14, 1),
      itens: [
        {
          id: 7,
          venda_id: 1045,
          produto_id: 3,
          produto_nome: 'Pulseira Riviera Zircônia',
          quantidade: 1,
          preco_unitario: 489.0,
        },
        {
          id: 8,
          venda_id: 1045,
          produto_id: 5,
          produto_nome: 'Choker Elos Ovais',
          quantidade: 1,
          preco_unitario: 389.0,
        },
      ],
    },
    {
      id: 1044,
      loja_id: 1,
      cliente: 'Renata Siqueira',
      whatsapp: '5541998761234',
      total: 249.9,
      status: 'cancelado',
      estoque_baixado: false,
      criado_em: diasAtras(19, 3),
      itens: [
        {
          id: 6,
          venda_id: 1044,
          produto_id: 1,
          produto_nome: 'Anel Solitário Lumière',
          quantidade: 1,
          preco_unitario: 249.9,
        },
      ],
    },
    {
      id: 1043,
      loja_id: 1,
      cliente: 'Sophia Duarte',
      whatsapp: '5511988112299',
      total: 1138.0,
      status: 'enviado',
      estoque_baixado: true,
      criado_em: diasAtras(24, 5),
      itens: [
        {
          id: 4,
          venda_id: 1043,
          produto_id: 6,
          produto_nome: 'Conjunto Minimalist Obsidiana',
          quantidade: 1,
          preco_unitario: 649.0,
        },
        {
          id: 5,
          venda_id: 1043,
          produto_id: 3,
          produto_nome: 'Pulseira Riviera Zircônia',
          quantidade: 1,
          preco_unitario: 489.0,
        },
      ],
    },
    {
      id: 1042,
      loja_id: 1,
      cliente: 'Gabriela Peixoto',
      whatsapp: '5521982347765',
      total: 517.0,
      status: 'pago',
      estoque_baixado: true,
      criado_em: diasAtras(42, 2),
      itens: [
        {
          id: 2,
          venda_id: 1042,
          produto_id: 2,
          produto_nome: 'Colar Veneziana Hexágono',
          quantidade: 1,
          preco_unitario: 319.0,
        },
        {
          id: 3,
          venda_id: 1042,
          produto_id: 4,
          produto_nome: 'Brinco Argola Escultural',
          quantidade: 1,
          preco_unitario: 198.0,
        },
      ],
    },
    {
      id: 1041,
      loja_id: 1,
      cliente: 'Juliana Rezende',
      whatsapp: '5511977318842',
      total: 749.7,
      status: 'enviado',
      estoque_baixado: true,
      criado_em: diasAtras(68, 4),
      itens: [
        {
          id: 1,
          venda_id: 1041,
          produto_id: 1,
          produto_nome: 'Anel Solitário Lumière',
          quantidade: 3,
          preco_unitario: 249.9,
        },
      ],
    },
  ],
};

// ============================================================================
// FUNÇÕES DE LOJA (TENANT)
// ============================================================================

export async function buscarLojaPorId(lojaId) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const { rows } = await pool.query('SELECT * FROM lojas WHERE id = $1 LIMIT 1', [lojaId]);
    return rows[0] || null;
  }
  const loja = estadoMemoria.lojas.find((l) => l.id === Number(lojaId));
  return loja ? { ...loja } : null;
}

export async function atualizarLoja(lojaId, dados) {
  const camposPermitidos = {
    nome: dados.nome !== undefined ? String(dados.nome).trim() : undefined,
    slug:
      dados.slug !== undefined
        ? String(dados.slug)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        : undefined,
    whatsapp: dados.whatsapp !== undefined ? String(dados.whatsapp).trim() : undefined,
    logo_url: dados.logo_url !== undefined ? sanitizarUrlImagem(dados.logo_url) : undefined,
    cor_primaria: dados.cor_primaria !== undefined ? String(dados.cor_primaria).trim() : undefined,
    cor_secundaria:
      dados.cor_secundaria !== undefined ? String(dados.cor_secundaria).trim() : undefined,
    cor_fundo: dados.cor_fundo !== undefined ? String(dados.cor_fundo).trim() : undefined,
    cor_texto: dados.cor_texto !== undefined ? String(dados.cor_texto).trim() : undefined,
  };

  const pool = await obterPoolPostgres();
  if (pool) {
    const atual = await buscarLojaPorId(lojaId);
    if (!atual) return null;
    const mesclado = {
      nome: camposPermitidos.nome ?? atual.nome,
      slug: camposPermitidos.slug || atual.slug,
      whatsapp: camposPermitidos.whatsapp ?? atual.whatsapp,
      logo_url: camposPermitidos.logo_url ?? atual.logo_url,
      cor_primaria: camposPermitidos.cor_primaria ?? atual.cor_primaria,
      cor_secundaria: camposPermitidos.cor_secundaria ?? atual.cor_secundaria,
      cor_fundo: camposPermitidos.cor_fundo ?? atual.cor_fundo,
      cor_texto: camposPermitidos.cor_texto ?? atual.cor_texto,
    };
    const { rows } = await pool.query(
      `UPDATE lojas
       SET nome = $1, slug = $2, whatsapp = $3, logo_url = $4,
           cor_primaria = $5, cor_secundaria = $6, cor_fundo = $7, cor_texto = $8
       WHERE id = $9
       RETURNING *`,
      [
        mesclado.nome,
        mesclado.slug,
        mesclado.whatsapp,
        mesclado.logo_url,
        mesclado.cor_primaria,
        mesclado.cor_secundaria,
        mesclado.cor_fundo,
        mesclado.cor_texto,
        lojaId,
      ]
    );
    return rows[0] || null;
  }

  const idx = estadoMemoria.lojas.findIndex((l) => l.id === Number(lojaId));
  if (idx === -1) return null;

  const atual = estadoMemoria.lojas[idx];
  const atualizada = {
    ...atual,
    nome:
      camposPermitidos.nome !== undefined && camposPermitidos.nome !== ''
        ? camposPermitidos.nome
        : atual.nome,
    slug: camposPermitidos.slug ? camposPermitidos.slug : atual.slug,
    whatsapp: camposPermitidos.whatsapp !== undefined ? camposPermitidos.whatsapp : atual.whatsapp,
    logo_url: camposPermitidos.logo_url !== undefined ? camposPermitidos.logo_url : atual.logo_url,
    cor_primaria: camposPermitidos.cor_primaria || atual.cor_primaria,
    cor_secundaria: camposPermitidos.cor_secundaria || atual.cor_secundaria,
    cor_fundo: camposPermitidos.cor_fundo || atual.cor_fundo,
    cor_texto: camposPermitidos.cor_texto || atual.cor_texto,
  };
  estadoMemoria.lojas[idx] = atualizada;
  return { ...atualizada };
}

export async function buscarLojaPublicaPorSlug(slug) {
  const slugLimpo = String(slug || '').trim().toLowerCase();
  const pool = await obterPoolPostgres();
  if (pool) {
    const { rows: lojas } = await pool.query('SELECT * FROM lojas WHERE slug = $1 LIMIT 1', [
      slugLimpo,
    ]);
    if (!lojas[0]) return null;
    const loja = lojas[0];
    const { rows: produtos } = await pool.query(
      `SELECT id, loja_id, nome, categoria, material, preco::float AS preco, estoque, ativo, imagem, criado_em
       FROM produtos
       WHERE loja_id = $1 AND ativo = TRUE
       ORDER BY estoque DESC, criado_em DESC`,
      [loja.id]
    );
    return { loja, produtos };
  }

  const loja = estadoMemoria.lojas.find((l) => l.slug.toLowerCase() === slugLimpo);
  if (!loja) return null;
  const produtos = estadoMemoria.produtos
    .filter((p) => p.loja_id === loja.id && p.ativo)
    .sort((a, b) => (b.estoque > 0 ? 1 : 0) - (a.estoque > 0 ? 1 : 0) || b.id - a.id)
    .map((p) => ({ ...p }));

  return { loja: { ...loja }, produtos };
}

// ============================================================================
// FUNÇÕES DE PRODUTOS (CRUD MULTI-TENANT)
// ============================================================================

export async function listarProdutos(lojaId, { filtro = 'todos', busca = '', categoria = '' } = {}) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const condicoes = ['loja_id = $1'];
    const params = [lojaId];

    if (filtro === 'ativos') {
      condicoes.push('ativo = TRUE AND estoque > 0');
    } else if (filtro === 'sem_estoque') {
      condicoes.push('estoque = 0');
    }

    if (categoria) {
      params.push(categoria);
      condicoes.push(`categoria = $${params.length}`);
    }

    if (busca) {
      params.push(`%${busca}%`);
      condicoes.push(`(nome ILIKE $${params.length} OR categoria ILIKE $${params.length})`);
    }

    const { rows } = await pool.query(
      `SELECT id, loja_id, nome, categoria, material, preco::float AS preco, estoque, ativo, imagem, criado_em
       FROM produtos
       WHERE ${condicoes.join(' AND ')}
       ORDER BY criado_em DESC`,
      params
    );
    return rows;
  }

  let lista = estadoMemoria.produtos.filter((p) => p.loja_id === Number(lojaId));

  if (filtro === 'ativos') {
    lista = lista.filter((p) => p.ativo && p.estoque > 0);
  } else if (filtro === 'sem_estoque') {
    lista = lista.filter((p) => p.estoque === 0);
  }

  if (categoria && categoria !== 'Todas') {
    lista = lista.filter((p) => p.categoria.toLowerCase() === categoria.toLowerCase());
  }

  if (busca) {
    const termo = busca.toLowerCase();
    lista = lista.filter(
      (p) =>
        p.nome.toLowerCase().includes(termo) || p.categoria.toLowerCase().includes(termo)
    );
  }

  return lista
    .slice()
    .sort((a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime())
    .map((p) => ({ ...p }));
}

export async function buscarProdutoPorId(lojaId, id) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const { rows } = await pool.query(
      `SELECT id, loja_id, nome, categoria, material, preco::float AS preco, estoque, ativo, imagem, criado_em
       FROM produtos
       WHERE id = $1 AND loja_id = $2
       LIMIT 1`,
      [id, lojaId]
    );
    return rows[0] || null;
  }

  const produto = estadoMemoria.produtos.find(
    (p) => p.id === Number(id) && p.loja_id === Number(lojaId)
  );
  return produto ? { ...produto } : null;
}

export async function criarProduto(lojaId, dados) {
  const novoRegistro = {
    nome: String(dados.nome || '').trim(),
    categoria: String(dados.categoria || 'Anéis').trim(),
    material: String(dados.material || 'Prata 925').trim(),
    preco: Number(dados.preco),
    estoque: Math.max(0, Math.floor(Number(dados.estoque ?? 0))),
    ativo: dados.ativo !== undefined ? Boolean(dados.ativo) : true,
    imagem: sanitizarUrlImagem(dados.imagem),
  };

  const pool = await obterPoolPostgres();
  if (pool) {
    const { rows } = await pool.query(
      `INSERT INTO produtos (loja_id, nome, categoria, material, preco, estoque, ativo, imagem)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, loja_id, nome, categoria, material, preco::float AS preco, estoque, ativo, imagem, criado_em`,
      [
        lojaId,
        novoRegistro.nome,
        novoRegistro.categoria,
        novoRegistro.material,
        novoRegistro.preco,
        novoRegistro.estoque,
        novoRegistro.ativo,
        novoRegistro.imagem,
      ]
    );
    return rows[0];
  }

  const criado = {
    id: estadoMemoria.proximoProdutoId++,
    loja_id: Number(lojaId),
    ...novoRegistro,
    criado_em: new Date().toISOString(),
  };
  estadoMemoria.produtos.unshift(criado);
  return { ...criado };
}

export async function atualizarProduto(lojaId, id, dados) {
  const atual = await buscarProdutoPorId(lojaId, id);
  if (!atual) return null;

  const atualizado = {
    nome: dados.nome !== undefined ? String(dados.nome).trim() : atual.nome,
    categoria: dados.categoria !== undefined ? String(dados.categoria).trim() : atual.categoria,
    material: dados.material !== undefined ? String(dados.material).trim() : atual.material || 'Prata 925',
    preco: dados.preco !== undefined ? Number(dados.preco) : atual.preco,
    estoque:
      dados.estoque !== undefined ? Math.max(0, Math.floor(Number(dados.estoque))) : atual.estoque,
    ativo: dados.ativo !== undefined ? Boolean(dados.ativo) : atual.ativo,
    imagem: dados.imagem !== undefined ? sanitizarUrlImagem(dados.imagem) : atual.imagem,
  };

  const pool = await obterPoolPostgres();
  if (pool) {
    const { rows } = await pool.query(
      `UPDATE produtos
       SET nome = $1, categoria = $2, material = $3, preco = $4, estoque = $5, ativo = $6, imagem = $7
       WHERE id = $8 AND loja_id = $9
       RETURNING id, loja_id, nome, categoria, material, preco::float AS preco, estoque, ativo, imagem, criado_em`,
      [
        atualizado.nome,
        atualizado.categoria,
        atualizado.material,
        atualizado.preco,
        atualizado.estoque,
        atualizado.ativo,
        atualizado.imagem,
        id,
        lojaId,
      ]
    );
    return rows[0] || null;
  }

  const idx = estadoMemoria.produtos.findIndex(
    (p) => p.id === Number(id) && p.loja_id === Number(lojaId)
  );
  if (idx === -1) return null;
  estadoMemoria.produtos[idx] = { ...estadoMemoria.produtos[idx], ...atualizado };
  return { ...estadoMemoria.produtos[idx] };
}

export async function excluirProduto(lojaId, id) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const { rowCount } = await pool.query(
      'DELETE FROM produtos WHERE id = $1 AND loja_id = $2',
      [id, lojaId]
    );
    return rowCount > 0;
  }

  const idx = estadoMemoria.produtos.findIndex(
    (p) => p.id === Number(id) && p.loja_id === Number(lojaId)
  );
  if (idx === -1) return false;
  estadoMemoria.produtos.splice(idx, 1);
  return true;
}

// ============================================================================
// FUNÇÕES DE VENDAS & BAIXA INTELIGENTE DE ESTOQUE (WHATSAPP)
// ============================================================================

export async function listarVendas(lojaId, { status = '', busca = '', dias = 0 } = {}) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const condicoes = ['v.loja_id = $1'];
    const params = [lojaId];

    if (status && status !== 'todos') {
      params.push(status);
      condicoes.push(`v.status = $${params.length}`);
    }
    if (busca) {
      params.push(`%${busca}%`);
      condicoes.push(`(v.cliente ILIKE $${params.length} OR v.whatsapp ILIKE $${params.length})`);
    }
    if (dias > 0) {
      params.push(Number(dias));
      condicoes.push(`v.criado_em >= NOW() - ($${params.length} || ' days')::INTERVAL`);
    }

    const { rows: vendas } = await pool.query(
      `SELECT v.id, v.loja_id, v.cliente, v.whatsapp, v.total::float AS total, v.status, v.estoque_baixado, v.criado_em
       FROM vendas v
       WHERE ${condicoes.join(' AND ')}
       ORDER BY v.criado_em DESC`,
      params
    );

    if (vendas.length === 0) return [];

    const vendaIds = vendas.map((v) => v.id);
    const { rows: itens } = await pool.query(
      `SELECT vi.id, vi.venda_id, vi.produto_id, p.nome AS produto_nome, vi.quantidade, vi.preco_unitario::float AS preco_unitario
       FROM venda_itens vi
       LEFT JOIN produtos p ON p.id = vi.produto_id
       WHERE vi.venda_id = ANY($1::int[])`,
      [vendaIds]
    );

    return vendas.map((v) => ({
      ...v,
      itens: itens.filter((i) => i.venda_id === v.id),
    }));
  }

  let lista = estadoMemoria.vendas.filter((v) => v.loja_id === Number(lojaId));

  if (status && status !== 'todos') {
    lista = lista.filter((v) => v.status === status);
  }

  if (dias > 0) {
    const limite = Date.now() - Number(dias) * 86400000;
    lista = lista.filter((v) => new Date(v.criado_em).getTime() >= limite);
  }

  if (busca) {
    const termo = busca.toLowerCase();
    lista = lista.filter(
      (v) =>
        v.cliente.toLowerCase().includes(termo) ||
        String(v.id).includes(termo) ||
        v.whatsapp.toLowerCase().includes(termo) ||
        v.itens.some((i) => i.produto_nome.toLowerCase().includes(termo))
    );
  }

  return lista
    .slice()
    .sort((a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime())
    .map((v) => ({ ...v, itens: v.itens.map((i) => ({ ...i })) }));
}

export async function criarVenda(lojaId, dados) {
  const cliente = String(dados.cliente || '').trim() || 'Cliente WhatsApp';
  const whatsapp = String(dados.whatsapp || '').trim();
  const statusValido = ['pendente', 'pago', 'enviado', 'cancelado'].includes(dados.status)
    ? dados.status
    : 'pendente';
  const baixarAgora = statusValido === 'pago' || statusValido === 'enviado';
  const itensEntrada = Array.isArray(dados.itens) ? dados.itens : [];

  const pool = await obterPoolPostgres();
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      let totalCalculado = 0;
      const itensResolvidos = [];

      for (const item of itensEntrada) {
        const { rows } = await client.query(
          'SELECT id, nome, preco::float AS preco, estoque FROM produtos WHERE id = $1 AND loja_id = $2',
          [item.produto_id, lojaId]
        );
        const prod = rows[0];
        if (!prod) continue;
        const qtd = Math.max(1, Math.floor(Number(item.quantidade || 1)));
        const precoUnit = Number(prod.preco);
        totalCalculado += precoUnit * qtd;
        itensResolvidos.push({
          produto_id: prod.id,
          produto_nome: prod.nome,
          quantidade: qtd,
          preco_unitario: precoUnit,
        });
        if (baixarAgora) {
          await client.query(
            'UPDATE produtos SET estoque = GREATEST(0, estoque - $1) WHERE id = $2 AND loja_id = $3',
            [qtd, prod.id, lojaId]
          );
        }
      }

      const totalFinal = itensResolvidos.length > 0 ? totalCalculado : Number(dados.total || 0);
      const { rows: vendaRows } = await client.query(
        `INSERT INTO vendas (loja_id, cliente, whatsapp, total, status, estoque_baixado)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, loja_id, cliente, whatsapp, total::float AS total, status, estoque_baixado, criado_em`,
        [lojaId, cliente, whatsapp, totalFinal, statusValido, baixarAgora]
      );
      const venda = vendaRows[0];

      for (const item of itensResolvidos) {
        await client.query(
          `INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario)
           VALUES ($1, $2, $3, $4)`,
          [venda.id, item.produto_id, item.quantidade, item.preco_unitario]
        );
      }

      await client.query('COMMIT');
      return { ...venda, itens: itensResolvidos };
    } catch (erro) {
      await client.query('ROLLBACK');
      throw erro;
    } finally {
      client.release();
    }
  }

  let totalCalculado = 0;
  const itensResolvidos = [];

  for (const item of itensEntrada) {
    const prod = estadoMemoria.produtos.find(
      (p) => p.id === Number(item.produto_id) && p.loja_id === Number(lojaId)
    );
    if (!prod) continue;
    const qtd = Math.max(1, Math.floor(Number(item.quantidade || 1)));
    const precoUnit = Number(prod.preco);
    totalCalculado += precoUnit * qtd;
    if (baixarAgora) {
      prod.estoque = Math.max(0, prod.estoque - qtd);
    }
    itensResolvidos.push({
      id: estadoMemoria.proximoItemId++,
      venda_id: estadoMemoria.proximaVendaId,
      produto_id: prod.id,
      produto_nome: prod.nome,
      quantidade: qtd,
      preco_unitario: precoUnit,
    });
  }

  const novaVenda = {
    id: estadoMemoria.proximaVendaId++,
    loja_id: Number(lojaId),
    cliente,
    whatsapp,
    total: Number((itensResolvidos.length > 0 ? totalCalculado : Number(dados.total || 0)).toFixed(2)),
    status: statusValido,
    estoque_baixado: baixarAgora,
    criado_em: new Date().toISOString(),
    itens: itensResolvidos,
  };

  estadoMemoria.vendas.unshift(novaVenda);
  return { ...novaVenda, itens: novaVenda.itens.map((i) => ({ ...i })) };
}

export async function atualizarStatusVenda(lojaId, id, novoStatus) {
  if (!['pendente', 'pago', 'enviado', 'cancelado'].includes(novoStatus)) {
    return null;
  }

  const deveTerBaixa = novoStatus === 'pago' || novoStatus === 'enviado';

  const pool = await obterPoolPostgres();
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows: atuais } = await client.query(
        'SELECT * FROM vendas WHERE id = $1 AND loja_id = $2 FOR UPDATE',
        [id, lojaId]
      );
      const vendaAtual = atuais[0];
      if (!vendaAtual) {
        await client.query('ROLLBACK');
        return null;
      }

      const { rows: itens } = await client.query(
        'SELECT produto_id, quantidade FROM venda_itens WHERE venda_id = $1',
        [id]
      );

      let novoEstoqueBaixado = Boolean(vendaAtual.estoque_baixado);

      // Baixa automática ao confirmar pagamento/envio
      if (deveTerBaixa && !novoEstoqueBaixado) {
        for (const item of itens) {
          await client.query(
            'UPDATE produtos SET estoque = GREATEST(0, estoque - $1) WHERE id = $2 AND loja_id = $3',
            [item.quantidade, item.produto_id, lojaId]
          );
        }
        novoEstoqueBaixado = true;
      }

      // Estorno automático ao cancelar um pedido que já teve baixa
      if (!deveTerBaixa && novoEstoqueBaixado) {
        for (const item of itens) {
          await client.query(
            'UPDATE produtos SET estoque = estoque + $1 WHERE id = $2 AND loja_id = $3',
            [item.quantidade, item.produto_id, lojaId]
          );
        }
        novoEstoqueBaixado = false;
      }

      const { rows: atualizadas } = await client.query(
        `UPDATE vendas SET status = $1, estoque_baixado = $2
         WHERE id = $3 AND loja_id = $4
         RETURNING id, loja_id, cliente, whatsapp, total::float AS total, status, estoque_baixado, criado_em`,
        [novoStatus, novoEstoqueBaixado, id, lojaId]
      );
      await client.query('COMMIT');
      return atualizadas[0] || null;
    } catch (erro) {
      await client.query('ROLLBACK');
      throw erro;
    } finally {
      client.release();
    }
  }

  const idx = estadoMemoria.vendas.findIndex(
    (v) => v.id === Number(id) && v.loja_id === Number(lojaId)
  );
  if (idx === -1) return null;

  const vendaAtual = estadoMemoria.vendas[idx];
  let novoEstoqueBaixado = Boolean(vendaAtual.estoque_baixado);

  if (deveTerBaixa && !novoEstoqueBaixado) {
    for (const item of vendaAtual.itens) {
      const prod = estadoMemoria.produtos.find(
        (p) => p.id === item.produto_id && p.loja_id === Number(lojaId)
      );
      if (prod) {
        prod.estoque = Math.max(0, prod.estoque - item.quantidade);
      }
    }
    novoEstoqueBaixado = true;
  } else if (!deveTerBaixa && novoEstoqueBaixado) {
    for (const item of vendaAtual.itens) {
      const prod = estadoMemoria.produtos.find(
        (p) => p.id === item.produto_id && p.loja_id === Number(lojaId)
      );
      if (prod) {
        prod.estoque = prod.estoque + item.quantidade;
      }
    }
    novoEstoqueBaixado = false;
  }

  estadoMemoria.vendas[idx] = {
    ...vendaAtual,
    status: novoStatus,
    estoque_baixado: novoEstoqueBaixado,
  };
  return { ...estadoMemoria.vendas[idx] };
}

export async function excluirVenda(lojaId, id) {
  const pool = await obterPoolPostgres();
  if (pool) {
    const { rowCount } = await pool.query('DELETE FROM vendas WHERE id = $1 AND loja_id = $2', [
      id,
      lojaId,
    ]);
    return rowCount > 0;
  }

  const idx = estadoMemoria.vendas.findIndex(
    (v) => v.id === Number(id) && v.loja_id === Number(lojaId)
  );
  if (idx === -1) return false;
  estadoMemoria.vendas.splice(idx, 1);
  return true;
}

// ============================================================================
// RESUMO DE KPIs E SÉRIE DO GRÁFICO DE DESEMPENHO
// ============================================================================

export async function obterResumoDashboard(lojaId, dias = 30) {
  const periodo = [7, 30, 90].includes(Number(dias)) ? Number(dias) : 30;
  const [loja, produtos, vendasPeriodo] = await Promise.all([
    buscarLojaPorId(lojaId),
    listarProdutos(lojaId),
    listarVendas(lojaId, { dias: periodo }),
  ]);

  // Faturamento real considera apenas vendas confirmadas (pago / enviado)
  const vendasConfirmadas = vendasPeriodo.filter(
    (v) => v.status === 'pago' || v.status === 'enviado'
  );
  const faturamentoTotal = vendasConfirmadas.reduce((acc, v) => acc + Number(v.total), 0);
  const pedidosRealizados = vendasConfirmadas.length;
  const ticketMedio = pedidosRealizados > 0 ? faturamentoTotal / pedidosRealizados : 0;
  const estoqueBaixoItens = produtos.filter((p) => p.estoque <= 5);
  const pedidosPendentes = vendasPeriodo.filter((v) => v.status === 'pendente');

  const numBaldes = periodo === 7 ? 7 : 6;
  const tamanhoBaldeMs = (periodo * 86400000) / numBaldes;
  const agora = Date.now();
  const serieGrafico = [];

  for (let i = numBaldes - 1; i >= 0; i--) {
    const fim = agora - i * tamanhoBaldeMs;
    const inicio = fim - tamanhoBaldeMs;
    const dataFim = new Date(fim);
    const label = dataFim.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });

    const vendasBalde = vendasConfirmadas.filter((v) => {
      const ts = new Date(v.criado_em).getTime();
      return ts >= inicio && ts <= fim;
    });

    const valor = Number(
      vendasBalde.reduce((acc, v) => acc + Number(v.total), 0).toFixed(2)
    );

    serieGrafico.push({
      label: label.replace('.', ''),
      valor,
      pedidos: vendasBalde.length,
    });
  }

  return {
    periodo,
    loja,
    kpis: {
      faturamentoTotal: Number(faturamentoTotal.toFixed(2)),
      pedidosRealizados,
      ticketMedio: Number(ticketMedio.toFixed(2)),
      estoqueBaixo: estoqueBaixoItens.length,
    },
    vendasRecentes: vendasPeriodo.slice(0, 5),
    serieGrafico,
    alertas: {
      estoqueBaixo: estoqueBaixoItens.map((p) => ({
        id: p.id,
        nome: p.nome,
        estoque: p.estoque,
      })),
      pedidosPendentes: pedidosPendentes.map((v) => ({
        id: v.id,
        cliente: v.cliente,
        total: v.total,
      })),
    },
  };
}
