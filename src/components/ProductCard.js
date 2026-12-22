"use client";

import { useState, useEffect, useRef } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/format";

export default function ProductCard({ product }) {
  const { addItem, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isGold = product.material === "Banho de Ouro 18k";

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    openCart();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-hairline bg-graphite transition-colors duration-300 hover:border-silver/40">
      {/* Product Photography with Smooth Crossfade Hover */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-onyx">
        <img
          src={product.imagem}
          alt={product.nome}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-[opacity,scale] duration-700 ease-luxury group-hover:scale-105 group-hover:opacity-0"
        />
        <img
          src={product.imagemHover}
          alt={`${product.nome} — detalhe`}
          loading="lazy"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-0 scale-[1.03] transition-[opacity,scale] duration-700 ease-luxury group-hover:scale-100 group-hover:opacity-100"
        />

        {/* Subtle Top Vignette for Badge Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-onyx/70 to-transparent"
        />

        {/* Discreet Material Badge */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-medium uppercase tracking-luxury backdrop-blur-md ${
            isGold
              ? "border-champagne/45 bg-onyx/75 text-champagne"
              : "border-silver/30 bg-onyx/75 text-silver-light"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1 w-1 rounded-full ${
              isGold ? "bg-champagne" : "bg-silver"
            }`}
          />
          {product.material}
        </span>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[10px] font-normal uppercase tracking-[0.2em] text-ink-secondary">
          {product.categoria}
        </p>

        <h3 className="mt-1.5 font-serif text-lg font-normal leading-snug text-ink-primary transition-colors group-hover:text-silver-light sm:text-[19px]">
          {product.nome}
        </h3>

        <div className="mt-4 flex flex-col gap-1 border-t border-hairline/80 pt-3.5">
          <span className="text-base font-medium tracking-wide text-ink-primary tabular-nums sm:text-[17px]">
            {formatCurrency(product.preco)}
          </span>
          <span className="text-[11px] font-light tracking-wide text-ink-secondary">
            {product.parcelamento}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`mt-5 flex w-full items-center justify-center gap-2 py-3 text-[11px] font-medium uppercase tracking-luxury transition-all duration-300 ease-luxury ${
            added
              ? "bg-ink-primary text-onyx"
              : "bg-silver-light text-onyx hover:bg-ink-primary active:scale-[0.99]"
          }`}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5 stroke-[2]" />
              <span>Adicionado</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5 stroke-[1.75]" />
              <span>Adicionar à Sacola</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
