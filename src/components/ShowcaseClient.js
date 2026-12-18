"use client";

import { useMemo, useState } from "react";
import Header from "@/components/Header";
import HeroBanner from "@/components/HeroBanner";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import TrustSection from "@/components/TrustSection";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";

export default function ShowcaseClient({ products }) {
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesFilter =
        activeFilter === "Todos" ||
        product.material === activeFilter ||
        product.categoria === activeFilter;

      const matchesSearch =
        !query ||
        product.nome.toLowerCase().includes(query) ||
        product.categoria.toLowerCase().includes(query) ||
        product.material.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [products, activeFilter, searchQuery]);

  const handleResetFilters = () => {
    setActiveFilter("Todos");
    setSearchQuery("");
  };

  return (
    <>
      <Header
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main>
        <HeroBanner />

        {/* Collection Showcase */}
        <section
          id="colecao"
          aria-labelledby="colecao-heading"
          className="scroll-mt-20 bg-onyx py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            {/* Section Title */}
            <div className="mb-10 flex flex-col gap-3 sm:mb-12">
              <span className="text-[10px] font-normal uppercase tracking-[0.28em] text-silver">
                Curadoria Exclusiva
              </span>
              <h2
                id="colecao-heading"
                className="font-serif text-3xl font-normal tracking-tight text-ink-primary sm:text-4xl"
              >
                Nossa Coleção
              </h2>
            </div>

            {/* Quick Filters */}
            <FilterBar
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
              resultCount={filteredProducts.length}
            />

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-12 flex flex-col items-center justify-center border border-hairline bg-graphite px-6 py-20 text-center">
                <p className="font-serif text-xl text-ink-primary">
                  Nenhuma joia encontrada
                </p>
                <p className="mt-2 max-w-sm text-xs font-light leading-relaxed text-ink-secondary">
                  Não encontramos peças correspondentes aos filtros ou termo
                  buscado. Tente limpar os filtros para visualizar todo o
                  catálogo.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 bg-silver-light px-6 py-3 text-[11px] font-medium uppercase tracking-luxury text-onyx transition-colors hover:bg-ink-primary"
                >
                  Ver Toda a Coleção
                </button>
              </div>
            )}
          </div>
        </section>

        <TrustSection />
      </main>

      <Footer />
      <CartDrawer />
    </>
  );
}
