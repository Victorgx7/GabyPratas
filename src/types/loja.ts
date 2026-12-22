export type StatusVenda = 'pendente' | 'pago' | 'enviado' | 'cancelado';

export interface Loja {
  id: number;
  slug: string;
  nome: string;
  whatsapp: string;
  logo_url: string;
  cor_primaria: string;
  cor_secundaria: string;
  cor_fundo: string;
  cor_texto: string;
  criado_em: string;
}

export interface Produto {
  id: number;
  loja_id: number;
  nome: string;
  categoria: string;
  material?: string;
  preco: number;
  estoque: number;
  ativo: boolean;
  imagem: string;
  criado_em: string;
}

export interface VendaItem {
  id: number;
  venda_id: number;
  produto_id: number;
  produto_nome: string;
  quantidade: number;
  preco_unitario: number;
}

export interface Venda {
  id: number;
  loja_id: number;
  cliente: string;
  whatsapp: string;
  total: number;
  status: StatusVenda;
  estoque_baixado?: boolean;
  criado_em: string;
  itens: VendaItem[];
}

export interface UsuarioAdmin {
  nome: string;
  cargo: string;
  email: string;
  iniciais: string;
}

export interface PontoGrafico {
  label: string;
  valor: number;
  pedidos: number;
}

export interface ResumoDashboard {
  periodo: number;
  loja: Loja;
  usuario: UsuarioAdmin;
  kpis: {
    faturamentoTotal: number;
    pedidosRealizados: number;
    ticketMedio: number;
    estoqueBaixo: number;
  };
  vendasRecentes: Venda[];
  serieGrafico: PontoGrafico[];
  alertas: {
    estoqueBaixo: { id: number; nome: string; estoque: number }[];
    pedidosPendentes: { id: number; cliente: string; total: number }[];
  };
}

export interface ToastMensagem {
  id: number;
  tipo: 'sucesso' | 'erro' | 'info';
  texto: string;
}

export const CATEGORIAS_JOIAS = [
  'Anéis',
  'Colares',
  'Brincos',
  'Pulseiras',
  'Conjuntos',
  'Pingentes',
  'Tornozeleiras',
];

export const MATERIAIS_JOIAS = ['Prata 925', 'Banho de Ouro 18k', 'Ródio Branco'];

export const IMAGENS_ESTUDIO_PRESETS = [
  {
    label: 'Anel Solitário 925',
    url: '/src/assets/images/produto_anel_prata_1797913143185.jpg',
  },
  {
    label: 'Colar Veneziana',
    url: '/src/assets/images/produto_colar_veneziana_1797913143232.jpg',
  },
  {
    label: 'Pulseira Riviera',
    url: '/src/assets/images/produto_pulseira_riviera_1797913145173.jpg',
  },
  {
    label: 'Brinco Argola',
    url: '/src/assets/images/produto_brinco_argola_1797913143151.jpg',
  },
  {
    label: 'Choker Elos Ovais',
    url: '/src/assets/images/produto_choker_elos_1797913144596.jpg',
  },
  {
    label: 'Conjunto Obsidiana',
    url: '/src/assets/images/hero_gabypratas_1797913141587.jpg',
  },
];

export const HERO_CAMPANHA_URL = '/src/assets/images/hero_gabypratas_1797913141587.jpg';

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(valor || 0));
}

export function formatarParcelamento(valor: number, parcelas = 3): string {
  const parcela = Number(valor || 0) / parcelas;
  return `ou ${parcelas}x de ${formatarMoeda(parcela)} sem juros`;
}

export function formatarDataCurta(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '—';
  return data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '—';
  return data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatarWhatsAppExibicao(numero: string): string {
  const digitos = String(numero || '').replace(/\D/g, '');
  if (digitos.length === 13 && digitos.startsWith('55')) {
    return `+55 (${digitos.slice(2, 4)}) ${digitos.slice(4, 9)}-${digitos.slice(9)}`;
  }
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  return numero || 'Não informado';
}
