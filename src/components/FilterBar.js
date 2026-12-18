"use client";

export const FILTERS = [
  "Todos",
  "Prata 925",
  "Banho de Ouro 18k",
  "Anéis",
  "Colares",
  "Brincos",
  "Pulseiras",
];

export default function FilterBar({ activeFilter, onSelectFilter, resultCount }) {
  return (
    <div className="flex flex-col gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="tablist"
        aria-label="Filtrar joias por categoria ou material"
        className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          const isGold = filter === "Banho de Ouro 18k";

          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectFilter(filter)}
              className={`shrink-0 whitespace-nowrap border px-4 py-2 text-[11px] uppercase tracking-luxury transition-all duration-200 ${
                isActive
                  ? "border-silver-light bg-silver-light font-medium text-onyx"
                  : isGold
                  ? "border-hairline bg-graphite text-ink-secondary hover:border-champagne/60 hover:text-champagne"
                  : "border-hairline bg-graphite text-ink-secondary hover:border-silver/60 hover:text-ink-primary"
              }`}
            >
              {isGold && !isActive && (
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-champagne/80 align-middle"
                />
              )}
              {filter}
            </button>
          );
        })}
      </div>

      <p className="shrink-0 text-xs font-light tracking-wider text-ink-secondary tabular-nums">
        {resultCount} {resultCount === 1 ? "peça encontrada" : "peças encontradas"}
      </p>
    </div>
  );
}
