import { ArrowDownRight } from 'lucide-react';
import { HERO_CAMPANHA_URL } from '../../types/loja';

interface HeroBannerProps {
  nomeLoja: string;
}

export function HeroBanner({ nomeLoja }: HeroBannerProps) {
  return (
    <section
      id="topo"
      className="relative flex min-h-[82svh] items-end overflow-hidden pt-16 sm:min-h-[88svh] sm:items-center sm:pt-20"
      style={{ backgroundColor: 'var(--cor-fundo)' }}
    >
      {/* Fotografia Editorial Full-Bleed */}
      <img
        src={HERO_CAMPANHA_URL}
        alt={`Coleção ${nomeLoja} em Prata 925 sobre pedra negra de obsidiana`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-75 sm:object-[62%_center]"
      />

      {/* Gradient Scrims de Luxo Dark */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/60 to-onyx/40 sm:bg-gradient-to-r sm:from-onyx sm:via-onyx/80 sm:to-onyx/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-onyx to-transparent"
      />

      {/* Editorial Copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-24 sm:px-6 sm:py-24 lg:px-10">
        <div className="max-w-xl">
          <div className="mb-6 flex items-center gap-4">
            <span
              className="h-px w-10"
              style={{ backgroundColor: 'var(--cor-secundaria)' }}
              aria-hidden="true"
            />
            <span
              className="text-[10px] font-normal uppercase tracking-[0.28em] sm:text-[11px]"
              style={{ color: 'var(--cor-secundaria)' }}
            >
              Coleção Atemporal
            </span>
          </div>

          <h1
            className="font-serif text-4xl font-normal leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ color: 'var(--cor-texto)', textWrap: 'balance' }}
          >
            Brilho silencioso.{' '}
            <span className="block italic" style={{ color: 'var(--cor-primaria)' }}>
              Presença eterna.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-sm font-light leading-relaxed tracking-wide text-ink-secondary sm:text-[15px]">
            Joias minimalistas em Prata 925 legítima e vitalícia, desenhadas para
            atravessar tendências com absoluta sofisticação.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#colecao"
              className="group inline-flex items-center gap-3 px-7 py-3.5 text-xs font-medium uppercase tracking-luxury transition-all duration-300 ease-luxury hover:opacity-90 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--cor-primaria)',
                color: 'var(--cor-fundo)',
              }}
            >
              <span>Ver Coleção</span>
              <ArrowDownRight className="h-4 w-4 stroke-[1.75] transition-transform duration-300 ease-luxury group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href="#diferenciais"
              className="inline-flex items-center border border-hairline bg-graphite/40 px-6 py-3.5 text-xs font-normal uppercase tracking-luxury text-ink-primary backdrop-blur-sm transition-colors duration-300 hover:border-silver hover:text-silver-light whitespace-nowrap shrink-0"
            >
              Garantia &amp; Qualidade
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
