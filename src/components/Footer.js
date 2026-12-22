export default function Footer() {
  return (
    <footer className="border-t border-hairline bg-onyx py-14 sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-10">
        <div>
          <span className="font-serif text-2xl font-medium tracking-editorial text-ink-primary">
            Gaby Pratas
          </span>
          <span className="mt-1 block text-[9px] font-light uppercase tracking-[0.28em] text-ink-secondary sm:text-[10px]">
            Joias em Prata 925
          </span>
          <p className="mt-2 text-[11px] font-light uppercase tracking-[0.24em] text-ink-secondary">
            Prata 925 | Garantia Vitalícia | Entrega Rápida
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] uppercase tracking-luxury text-ink-secondary">
          <a href="#topo" className="transition-colors hover:text-ink-primary">
            Início
          </a>
          <a
            href="#colecao"
            className="transition-colors hover:text-ink-primary"
          >
            Coleção
          </a>
          <a
            href="#diferenciais"
            className="transition-colors hover:text-ink-primary"
          >
            Garantia
          </a>
        </div>

        <p className="text-[11px] font-light text-ink-secondary">
          © {new Date().getFullYear()} Gaby Pratas. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
