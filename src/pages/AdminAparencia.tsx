import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowUpRight, Check, RotateCcw, ShoppingBag } from 'lucide-react';
import {
  HERO_CAMPANHA_URL,
  IMAGENS_ESTUDIO_PRESETS,
  formatarMoeda,
  type Loja,
} from '../types/loja';
import { ImagemJoia } from '../components/ImagemJoia';

interface AdminAparenciaProps {
  loja: Loja | null;
  navegar: (caminho: string) => void;
  onSalvarLoja: (dados: Partial<Loja>) => Promise<void>;
}

const PRESETS_PALETA = [
  {
    nome: 'Ônix & Prata (Padrão)',
    cor_primaria: '#E5E5E5',
    cor_secundaria: '#C0C0C0',
    cor_fundo: '#0A0A0A',
    cor_texto: '#F2F2F2',
  },
  {
    nome: 'Ônix & Champanhe',
    cor_primaria: '#D4AF37',
    cor_secundaria: '#C0C0C0',
    cor_fundo: '#0A0A0A',
    cor_texto: '#F2F2F2',
  },
  {
    nome: 'Grafite & Prata Suave',
    cor_primaria: '#C0C0C0',
    cor_secundaria: '#9E9E9E',
    cor_fundo: '#141414',
    cor_texto: '#F2F2F2',
  },
  {
    nome: 'Atelier Claro',
    cor_primaria: '#141414',
    cor_secundaria: '#6E6E6E',
    cor_fundo: '#F7F7F7',
    cor_texto: '#0A0A0A',
  },
];

export function AdminAparencia({ loja, navegar, onSalvarLoja }: AdminAparenciaProps) {
  const [nome, setNome] = useState('GabyPratas');
  const [slug, setSlug] = useState('gabypratas');
  const [whatsapp, setWhatsapp] = useState('5511998423190');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrimaria, setCorPrimaria] = useState('#E5E5E5');
  const [corSecundaria, setCorSecundaria] = useState('#C0C0C0');
  const [corFundo, setCorFundo] = useState('#0A0A0A');
  const [corTexto, setCorTexto] = useState('#F2F2F2');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (loja) {
      setNome(loja.nome);
      setSlug(loja.slug);
      setWhatsapp(loja.whatsapp);
      setLogoUrl(loja.logo_url || '');
      setCorPrimaria(loja.cor_primaria);
      setCorSecundaria(loja.cor_secundaria);
      setCorFundo(loja.cor_fundo);
      setCorTexto(loja.cor_texto);
    }
  }, [loja]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await onSalvarLoja({
        nome,
        slug,
        whatsapp,
        logo_url: logoUrl,
        cor_primaria: corPrimaria,
        cor_secundaria: corSecundaria,
        cor_fundo: corFundo,
        cor_texto: corTexto,
      });
    } finally {
      setSalvando(false);
    }
  }

  function aplicarPreset(preset: (typeof PRESETS_PALETA)[number]) {
    setCorPrimaria(preset.cor_primaria);
    setCorSecundaria(preset.cor_secundaria);
    setCorFundo(preset.cor_fundo);
    setCorTexto(preset.cor_texto);
  }

  const variaveisPreview = {
    '--cor-primaria': corPrimaria,
    '--cor-secundaria': corSecundaria,
    '--cor-fundo': corFundo,
    '--cor-texto': corTexto,
  } as CSSProperties;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-silver">
            Identidade Visual
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal tracking-tight text-ink-primary">
            Aparência &amp; Tema
          </h1>
          <p className="mt-1 text-xs font-light text-ink-secondary">
            Personalize a vitrine pública{' '}
            <span className="font-mono text-silver">/{slug || 'gabypratas'}</span> com prévia
            em tempo real
          </p>
        </div>

        <button
          type="button"
          onClick={() => navegar(`/${loja?.slug || 'gabypratas'}`)}
          className="inline-flex items-center gap-1.5 self-start border border-hairline bg-graphite px-4 py-2.5 text-[11px] uppercase tracking-luxury text-silver-light transition-colors hover:border-silver hover:text-ink-primary sm:self-auto whitespace-nowrap shrink-0"
        >
          <span>Abrir vitrine ao vivo</span>
          <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Formulário */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 border border-hairline bg-graphite p-6 xl:col-span-5"
        >
          <div>
            <h2 className="font-serif text-lg font-normal text-ink-primary">Dados da Marca</h2>
            <p className="mt-0.5 text-xs font-light text-ink-secondary">
              Exibidos no cabeçalho, rodapé e mensagem automática do WhatsApp
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary">
                Nome da loja
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full border border-hairline bg-onyx px-3.5 py-2.5 text-sm text-ink-primary focus:border-silver focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary">
                  Slug da vitrine
                </label>
                <div className="flex items-center border border-hairline bg-onyx px-3 focus-within:border-silver">
                  <span className="font-mono text-xs text-ink-secondary">/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) =>
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                    }
                    className="w-full bg-transparent py-2.5 pl-1 font-mono text-sm text-ink-primary focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary">
                  WhatsApp comercial
                </label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="5511998423190"
                  className="w-full border border-hairline bg-onyx px-3.5 py-2.5 font-mono text-sm text-ink-primary focus:border-silver focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-luxury text-ink-secondary">
                URL do logotipo (opcional)
              </label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://... (deixe vazio para assinatura tipográfica)"
                className="w-full border border-hairline bg-onyx px-3.5 py-2.5 font-mono text-xs text-silver placeholder:text-ink-secondary/60 focus:border-silver focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-normal text-ink-primary">
                Variáveis CSS do Tema
              </h2>
              <button
                type="button"
                onClick={() => aplicarPreset(PRESETS_PALETA[0])}
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-luxury text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <RotateCcw className="h-3 w-3 stroke-[1.5]" />
                <span>Padrão</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PRESETS_PALETA.map((preset) => (
                <button
                  key={preset.nome}
                  type="button"
                  onClick={() => aplicarPreset(preset)}
                  className="flex items-center gap-2 border border-hairline bg-onyx p-2 text-left transition-colors hover:border-silver"
                >
                  <div className="flex shrink-0 -space-x-1">
                    <span
                      className="h-4 w-4 rounded-full border border-hairline"
                      style={{ backgroundColor: preset.cor_fundo }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-hairline"
                      style={{ backgroundColor: preset.cor_primaria }}
                    />
                  </div>
                  <span className="truncate text-[11px] text-silver">{preset.nome}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: '--cor-primaria',
                  sub: 'Botões e acentos',
                  valor: corPrimaria,
                  setter: setCorPrimaria,
                },
                {
                  label: '--cor-secundaria',
                  sub: 'Subtítulos e detalhes',
                  valor: corSecundaria,
                  setter: setCorSecundaria,
                },
                {
                  label: '--cor-fundo',
                  sub: 'Fundo da vitrine',
                  valor: corFundo,
                  setter: setCorFundo,
                },
                {
                  label: '--cor-texto',
                  sub: 'Tipografia principal',
                  valor: corTexto,
                  setter: setCorTexto,
                },
              ].map((campo) => (
                <div
                  key={campo.label}
                  className="space-y-2 border border-hairline bg-onyx p-3"
                >
                  <div>
                    <p className="font-mono text-[10px] text-silver">{campo.label}</p>
                    <p className="text-[10px] font-light text-ink-secondary">{campo.sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={campo.valor}
                      onChange={(e) => campo.setter(e.target.value.toUpperCase())}
                      aria-label={campo.label}
                      className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={campo.valor}
                      onChange={(e) => campo.setter(e.target.value.toUpperCase())}
                      maxLength={7}
                      className="w-full bg-transparent font-mono text-xs uppercase text-ink-primary focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="flex w-full items-center justify-center gap-2 bg-silver-light px-4 py-3 text-xs font-semibold uppercase tracking-luxury text-onyx transition-colors hover:bg-ink-primary disabled:opacity-50"
          >
            <Check className="h-4 w-4 stroke-[2]" />
            <span>{salvando ? 'Salvando...' : 'Salvar Tema e Publicar'}</span>
          </button>
        </form>

        {/* Prévia ao Vivo */}
        <section className="overflow-hidden border border-hairline bg-graphite xl:col-span-7">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
            <div>
              <h2 className="font-serif text-lg font-normal text-ink-primary">
                Prévia ao Vivo
              </h2>
              <p className="text-xs font-light text-ink-secondary">
                Reflexo fiel da vitrine pública com as variáveis CSS injetadas
              </p>
            </div>
            <span className="font-mono text-xs text-ink-secondary">
              /{slug || 'gabypratas'}
            </span>
          </div>

          <div
            style={{
              ...variaveisPreview,
              backgroundColor: 'var(--cor-fundo)',
              color: 'var(--cor-texto)',
            }}
            className="space-y-6 p-6 transition-colors duration-200"
          >
            {/* Mini Navbar GabyPratas */}
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="leading-none">
                <span className="block font-serif text-xl font-medium tracking-editorial">
                  {nome || 'GabyPratas'}
                </span>
                <span
                  className="mt-1 block text-[9px] font-light uppercase tracking-[0.28em]"
                  style={{ color: 'var(--cor-secundaria)' }}
                >
                  Prata 925
                </span>
              </div>
              <div className="flex items-center gap-5 text-[10px] uppercase tracking-luxury opacity-80">
                <span>Coleção</span>
                <span>Anéis</span>
                <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
              </div>
            </div>

            {/* Mini Hero */}
            <div className="relative overflow-hidden border border-hairline p-6">
              <img
                src={HERO_CAMPANHA_URL}
                alt="Prévia editorial"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-onyx via-onyx/80 to-onyx/25" />
              <div className="relative z-10 max-w-sm space-y-3">
                <p
                  className="text-[10px] uppercase tracking-[0.28em]"
                  style={{ color: 'var(--cor-secundaria)' }}
                >
                  Coleção Atemporal
                </p>
                <h3 className="font-serif text-2xl font-normal leading-tight">
                  Brilho silencioso.{' '}
                  <span className="block italic" style={{ color: 'var(--cor-primaria)' }}>
                    Presença eterna.
                  </span>
                </h3>
                <span
                  className="inline-block px-4 py-2 text-[10px] font-medium uppercase tracking-luxury"
                  style={{
                    backgroundColor: 'var(--cor-primaria)',
                    color: 'var(--cor-fundo)',
                  }}
                >
                  Ver Coleção
                </span>
              </div>
            </div>

            {/* Mini Cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  nome: 'Anel Solitário Lumière',
                  cat: 'Anéis',
                  preco: 249.9,
                  img: IMAGENS_ESTUDIO_PRESETS[0].url,
                },
                {
                  nome: 'Pulseira Riviera Zircônia',
                  cat: 'Pulseiras',
                  preco: 489.0,
                  img: IMAGENS_ESTUDIO_PRESETS[2].url,
                },
              ].map((item) => (
                <div
                  key={item.nome}
                  className="border border-hairline bg-graphite overflow-hidden"
                >
                  <ImagemJoia
                    src={item.img}
                    alt={item.nome}
                    className="aspect-[4/5] w-full"
                  />
                  <div className="p-3.5">
                    <p
                      className="text-[9px] uppercase tracking-[0.2em]"
                      style={{ color: 'var(--cor-secundaria)' }}
                    >
                      {item.cat}
                    </p>
                    <p className="mt-1 truncate font-serif text-sm">{item.nome}</p>
                    <p className="mt-2 font-mono text-xs tabular-nums">
                      {formatarMoeda(item.preco)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
