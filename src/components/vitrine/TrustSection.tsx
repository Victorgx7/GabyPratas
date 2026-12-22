import { Award, ShieldCheck, Sparkles, Truck } from 'lucide-react';

const PILLARS = [
  {
    icon: Award,
    title: 'Prata 925 legítima',
    description:
      'Peças confeccionadas em prata de lei maciça com certificado de autenticidade e brilho duradouro.',
  },
  {
    icon: Sparkles,
    title: 'Garantia vitalícia em nossas peças',
    description:
      'Garantia de por vida no teor da prata em todas as nossas peças, com suporte dedicado pós-compra.',
  },
  {
    icon: ShieldCheck,
    title: 'Hipoalergênico (Níquel Free)',
    description:
      'Ligas livres de níquel e metais agressivos, pensadas para conforto absoluto em peles sensíveis.',
  },
  {
    icon: Truck,
    title: 'Envio seguro e rápido',
    description:
      'Embalagem rígida discreta, rastreamento completo em todo o Brasil e proteção integral até a entrega.',
  },
];

export function TrustSection() {
  return (
    <section
      id="diferenciais"
      aria-labelledby="diferenciais-heading"
      className="border-t border-hairline bg-graphite/60 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:mb-16 md:flex-row md:items-end">
          <div>
            <span
              className="text-[10px] font-normal uppercase tracking-[0.28em]"
              style={{ color: 'var(--cor-secundaria)' }}
            >
              Nossa Garantia
            </span>
            <h2
              id="diferenciais-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-ink-primary sm:text-4xl"
            >
              Excelência em cada detalhe
            </h2>
          </div>

          <p className="max-w-md text-xs font-light leading-relaxed tracking-wide text-ink-secondary sm:text-sm">
            Compromisso rigoroso com pureza dos metais, acabamento artesanal e experiência
            impecável do pedido ao unboxing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col bg-graphite p-7 transition-colors duration-300 hover:bg-graphite/80 sm:p-8"
              >
                <div className="mb-6 flex h-11 w-11 items-center justify-center border border-hairline bg-onyx">
                  <Icon
                    className="h-5 w-5 stroke-[1.25] text-silver"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-serif text-lg font-normal text-ink-primary">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-xs font-light leading-relaxed text-ink-secondary">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
