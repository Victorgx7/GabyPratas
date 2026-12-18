"use client";

import { useState, useEffect, useRef } from "react";
import { ShoppingBag, Search, X, Menu } from "lucide-react";
import { useCart } from "@/context/CartContext";

const NAV_CATEGORIES = [
  { label: "Coleção", value: "Todos" },
  { label: "Anéis", value: "Anéis" },
  { label: "Colares", value: "Colares" },
  { label: "Brincos", value: "Brincos" },
  { label: "Pulseiras", value: "Pulseiras" },
];

export default function Header({
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
}) {
  const { totalItems, openCart } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleCategoryClick = (value) => {
    onSelectFilter(value);
    setMobileMenuOpen(false);
    const el = document.getElementById("colecao");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-hairline transition-colors duration-300 ${
        scrolled
          ? "bg-graphite/92 backdrop-blur-lg"
          : "bg-graphite/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-10">
        {/* Left: Mobile Menu Trigger + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-ink-primary transition-colors hover:text-silver-light lg:hidden"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 stroke-[1.5]" />
            ) : (
              <Menu className="h-5 w-5 stroke-[1.5]" />
            )}
          </button>

          <a
            href="#topo"
            onClick={() => onSelectFilter("Todos")}
            className="group flex flex-col leading-none"
          >
            <span className="font-serif text-xl font-medium tracking-editorial text-ink-primary transition-colors group-hover:text-silver-light sm:text-2xl">
              NOIRÉ
            </span>
            <span className="mt-1 text-[9px] font-light uppercase tracking-[0.28em] text-ink-secondary sm:text-[10px]">
              Prata 925 &amp; Ouro 18k
            </span>
          </a>
        </div>

        {/* Center: Desktop Category Nav */}
        <nav
          aria-label="Categorias principais"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_CATEGORIES.map((item) => {
            const isActive = activeFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => handleCategoryClick(item.value)}
                className={`relative py-2 text-xs font-normal uppercase tracking-luxury transition-colors duration-200 ${
                  isActive
                    ? "text-silver-light"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 bottom-0 h-px bg-silver-light transition-transform duration-300 ease-luxury origin-center ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: Search & Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Expandable Desktop Search */}
          <div className="hidden items-center md:flex">
            {searchOpen ? (
              <div className="flex items-center border-b border-hairline bg-transparent px-1 py-1 focus-within:border-silver">
                <Search className="mr-2 h-4 w-4 shrink-0 stroke-[1.5] text-ink-secondary" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar joia..."
                  aria-label="Buscar joia no catálogo"
                  className="w-40 bg-transparent text-xs tracking-wide text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none lg:w-48"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setSearchOpen(false);
                  }}
                  aria-label="Fechar busca"
                  className="ml-1 text-ink-secondary transition-colors hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5 stroke-[1.5]" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center text-ink-primary transition-colors hover:text-silver-light"
                aria-label="Abrir busca"
              >
                <Search className="h-[18px] w-[18px] stroke-[1.5]" />
              </button>
            )}
          </div>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-ink-primary transition-colors hover:text-silver-light md:hidden"
            aria-label={searchOpen ? "Fechar busca" : "Buscar"}
            aria-expanded={searchOpen}
          >
            {searchOpen ? (
              <X className="h-[18px] w-[18px] stroke-[1.5]" />
            ) : (
              <Search className="h-[18px] w-[18px] stroke-[1.5]" />
            )}
          </button>

          {/* Cart Button with Silver Badge */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-10 w-10 items-center justify-center text-ink-primary transition-colors hover:text-silver-light"
            aria-label={`Abrir sacola (${totalItems} ${
              totalItems === 1 ? "item" : "itens"
            })`}
          >
            <ShoppingBag className="h-[19px] w-[19px] stroke-[1.5]" />
            {totalItems > 0 && (
              <span
                className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-silver-light px-1 text-[10px] font-semibold leading-none tabular-nums text-onyx ring-2 ring-graphite"
                aria-hidden="true"
              >
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-t border-hairline bg-graphite/95 px-4 py-3 md:hidden">
          <div className="flex items-center border border-hairline bg-onyx/60 px-3 py-2 focus-within:border-silver">
            <Search className="mr-2.5 h-4 w-4 shrink-0 stroke-[1.5] text-ink-secondary" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar anéis, colares, prata..."
              aria-label="Buscar joia"
              autoFocus
              className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Limpar busca"
                className="ml-2 text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-4 w-4 stroke-[1.5]" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu mobile de categorias"
          className="border-t border-hairline bg-graphite px-4 py-5 lg:hidden"
        >
          <ul className="flex flex-col divide-y divide-hairline/70">
            {NAV_CATEGORIES.map((item) => {
              const isActive = activeFilter === item.value;
              return (
                <li key={item.value}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(item.value)}
                    className={`flex w-full items-center justify-between py-3.5 text-left text-xs uppercase tracking-editorial transition-colors ${
                      isActive ? "text-silver-light" : "text-ink-secondary"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`h-px w-5 transition-colors ${
                        isActive ? "bg-silver-light" : "bg-hairline"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
