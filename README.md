# GabyPratas — Vitrine de Joias & Dashboard Administrativo SaaS

Aplicação full-stack para gerenciamento de lojas de joias em prata 925 e semijoias, arquitetada desde a Fase 1 para evoluir para um **SaaS multi-tenant** com isolamento por `loja_id`, controle de privilégios entre cliente e administrador, personalização dinâmica de tema via variáveis CSS e fluxo de fechamento de pedidos pelo WhatsApp com baixa automática de estoque.

---

## Principais Funcionalidades

### Vitrine Pública (`/` e `/[slug]`)
- **Identidade visual Dark Luxury:** paleta Ônix (`#0A0A0A`), Grafite (`#141414`), bordas finas (`#2A2A2A`), Prata (`#C0C0C0` / `#E5E5E5`) e tipografia **Playfair Display + Montserrat**.
- **Tema dinâmico por loja:** injeção automática das variáveis `--cor-primaria`, `--cor-secundaria`, `--cor-fundo` e `--cor-texto` configuradas no painel.
- **Navbar fixa responsiva:** efeito *backdrop blur*, categorias com indicador animado, busca expansível (desktop e mobile), menu mobile e contador de itens na sacola.
- **Catálogo interativo:** filtro por material/categoria, cards 4:5 com parcelamento, indicação de estoque e sacola lateral deslizante (`<dialog>`).
- **Fechamento pelo WhatsApp:** cria um pré-pedido **`pendente`** (sem travar o estoque) e gera a mensagem pronta para o WhatsApp da loja com o número único `#ID`, itens e total.

### Painel Administrativo (`/admin/*`) — Acesso Restrito
- **Autenticação obrigatória (`/admin/login`):** clientes não possuem acesso ao painel; todas as rotas `/api/admin/*` exigem token administrativo verificado no servidor (`401 Unauthorized` sem sessão).
- **Visão Geral (`/admin`):** 4 KPIs (Faturamento Confirmado, Pedidos Confirmados, Ticket Médio e Estoque Baixo), tabela rápida de produtos, vendas recentes, resumo da paleta ativa e gráfico interativo de desempenho por período (7, 30 ou 90 dias).
- **Produtos & Estoque (`/admin/produtos`):** CRUD completo (criar, visualizar, editar e excluir em modal), filtros por status/categoria, ordenação e controle de material (`Prata 925`, `Banho de Ouro 18k`, `Ródio Branco`).
- **Vendas & Pedidos (`/admin/vendas`):** gestão de pedidos com atualização de status (`pendente`, `pago`, `enviado`, `cancelado`), criação manual e botão rápido **Dar Baixa**.
  - **Baixa automática de estoque:** ao mudar um pedido de `pendente` para `pago` (ou `enviado`), o estoque das peças é descontado automaticamente.
  - **Estorno automático:** ao marcar um pedido já baixado como `cancelado`, as peças retornam automaticamente ao estoque.
- **Aparência & Tema (`/admin/aparencia`):** edição de nome, slug, WhatsApp, logotipo e 4 cores com **prévia ao vivo** da vitrine.

---

## Arquitetura & Estrutura do Projeto

```text
├── schema.sql                       # Script PostgreSQL/Supabase (lojas, usuarios_admin, produtos, vendas, venda_itens)
├── server.ts                        # Servidor Express com APIs /api/auth/*, /api/admin/* e /api/public/*
├── .env.example                     # Modelo de variáveis de ambiente
└── src/
    ├── lib/
    │   ├── auth.js                  # Autenticação scrypt + HMAC Bearer + getLojaIdAtual() (multi-tenant)
    │   ├── db.js                    # Camada de banco isolada (PostgreSQL + fallback em memória)
    │   └── api.ts                   # Cliente HTTP com token administrativo em memória
    ├── types/
    │   └── loja.ts                  # Tipos e formatadores pt-BR
    ├── components/
    │   ├── AdminLayout.tsx          # Sidebar multi-tenant, barra superior, alertas e logout
    │   ├── GraficoDesempenho.tsx    # Gráfico SVG interativo de vendas
    │   ├── ProdutoModal.tsx         # Modais de cadastro, edição, detalhes e exclusão
    │   ├── ImagemJoia.tsx           # Componente de imagem com fallback resiliente
    │   └── vitrine/                 # Componentes modulares da vitrine (Header, Hero, FilterBar, ProductCard, CartDrawer, TrustSection, Footer)
    └── pages/
        ├── VitrinePublica.tsx       # Rota pública /[slug]
        ├── AdminLogin.tsx           # Tela de login e configuração de primeiro acesso
        ├── AdminVisaoGeral.tsx      # Rota /admin
        ├── AdminProdutos.tsx        # Rota /admin/produtos
        ├── AdminVendas.tsx          # Rota /admin/vendas
        └── AdminAparencia.tsx       # Rota /admin/aparencia
```

---

## Rotas de API

### Autenticação
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/auth/status` | Verifica se há sessão ativa ou necessidade de senha inicial |
| `POST` | `/api/auth/setup` | Configura a senha administrativa uma única vez, exigindo `ADMIN_SETUP_KEY` |
| `POST` | `/api/auth/login` | Autentica o administrador e retorna token Bearer assinado |

### Administrativas *(exigem `Authorization: Bearer <token>` e filtram por `loja_id`)*
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard?dias=30` | KPIs, alertas de estoque/pedidos e série do gráfico |
| `GET` / `PATCH` | `/api/admin/loja` | Consulta e atualiza dados e paleta da loja |
| `GET` / `POST` | `/api/admin/produtos` | Lista e cadastra produtos da loja |
| `GET` / `PUT` / `DELETE` | `/api/admin/produtos/:id` | Consulta, edita e remove um produto da loja |
| `GET` / `POST` | `/api/admin/vendas` | Lista e cria pedidos manuais |
| `PATCH` / `DELETE` | `/api/admin/vendas/:id` | Atualiza status (com baixa/estorno de estoque) ou exclui pedido |

### Públicas *(sem acesso administrativo)*
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/public/:slug` | Retorna identidade visual e produtos ativos da vitrine |
| `POST` | `/api/public/:slug/vendas` | Registra pré-pedido `pendente` para finalização via WhatsApp |

---

## Configuração e Execução Local

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Copie `.env.example` para `.env` e ajuste conforme seu ambiente:

- `ADMIN_PASSWORD`: senha fixa do painel administrativo; configure-a no Vercel para manter o acesso entre instâncias.
- `ADMIN_SETUP_KEY`: segredo de provisionamento para o setup inicial local, com pelo menos 32 caracteres. Em produção, configure `ADMIN_PASSWORD` diretamente no Vercel; o setup em memória não é persistente entre instâncias.
- `DATABASE_URL`: string de conexão PostgreSQL do Supabase. É obrigatória no Vercel; sem ela, o fallback em memória só é usado no desenvolvimento local e não persiste dados.
- `SESSION_SECRET`: segredo estável de pelo menos 16 caracteres, obrigatório no Vercel para que sessões administrativas continuem válidas entre instâncias. Gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `SUPABASE_URL`: URL do projeto Supabase; neste projeto, é apenas informativa e não substitui `DATABASE_URL`.

### 3. Banco de dados PostgreSQL / Supabase
Em produção, configure `DATABASE_URL` com a string PostgreSQL do Supabase. O banco precisa ter as tabelas `lojas`, `usuarios_admin`, `produtos`, `vendas` e `venda_itens`, incluindo a loja de slug `gabypratas`. Este repositório não contém um arquivo `schema.sql`; se as tabelas ainda não foram criadas, prepare e execute o schema correspondente antes de testar a API.

### 4. Iniciar o servidor
```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`:
- **Vitrine Pública:** `http://localhost:3000/` ou `http://localhost:3000/gabypratas`
- **Painel Administrativo:** `http://localhost:3000/admin` (ou clique no cadeado discreto no rodapé da vitrine)

### 5. Build de produção
```bash
npm run build
npm start
```
