"use client";

import { useEffect, useRef } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCurrency, buildWhatsAppOrderUrl } from "@/lib/format";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    closeCart,
  } = useCart();

  const dialogRef = useRef(null);

  // Sync React state with native top-layer <dialog> modal
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Keep state synchronized when dismissed via Escape or light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => closeCart();
    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without native <dialog closedby="any"> support
    let cleanupBackdrop = null;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) {
          dialog.close();
        }
      };
      dialog.addEventListener("click", handleBackdropClick);
      cleanupBackdrop = () =>
        dialog.removeEventListener("click", handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (cleanupBackdrop) cleanupBackdrop();
    };
  }, [closeCart]);

  const whatsappUrl = buildWhatsAppOrderUrl(items, subtotal, "5519999999999");

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="sacola-title"
      className="cart-drawer"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-hairline px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <h2
            id="sacola-title"
            className="font-serif text-xl font-normal tracking-wide text-ink-primary"
          >
            Sua Sacola
          </h2>
          {totalItems > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-silver-light px-1.5 text-[10px] font-semibold tabular-nums text-onyx">
              {totalItems}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={closeCart}
          aria-label="Fechar sacola"
          className="inline-flex h-9 w-9 items-center justify-center border border-transparent text-ink-secondary transition-colors hover:border-hairline hover:text-ink-primary"
        >
          <X className="h-5 w-5 stroke-[1.5]" />
        </button>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-12 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center border border-hairline bg-onyx">
              <ShoppingBag className="h-6 w-6 stroke-[1.25] text-ink-secondary" />
            </div>
            <p className="font-serif text-lg text-ink-primary">
              Sua sacola está vazia
            </p>
            <p className="mt-2 max-w-[240px] text-xs font-light leading-relaxed text-ink-secondary">
              Explore nossa coleção de joias em Prata 925 e Banho de Ouro 18k.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="mt-7 bg-silver-light px-6 py-3 text-[11px] font-medium uppercase tracking-luxury text-onyx transition-colors hover:bg-ink-primary"
            >
              Continuar Explorando
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-hairline">
            {items.map((item) => {
              const isGold = item.material === "Banho de Ouro 18k";
              return (
                <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                  <div className="h-24 w-20 shrink-0 overflow-hidden border border-hairline bg-onyx">
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-sm font-normal leading-snug text-ink-primary sm:text-[15px]">
                          {item.nome}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remover ${item.nome} da sacola`}
                          className="shrink-0 p-1 text-ink-secondary transition-colors hover:text-ink-primary"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>

                      <span
                        className={`mt-1 inline-block text-[10px] font-medium uppercase tracking-wider ${
                          isGold ? "text-champagne" : "text-silver"
                        }`}
                      >
                        {item.material}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center border border-hairline bg-onyx">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantidade - 1)
                          }
                          aria-label={`Diminuir quantidade de ${item.nome}`}
                          className="flex h-7 w-7 items-center justify-center text-ink-secondary transition-colors hover:text-ink-primary"
                        >
                          <Minus className="h-3 w-3 stroke-[1.75]" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-medium tabular-nums text-ink-primary">
                          {item.quantidade}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantidade + 1)
                          }
                          aria-label={`Aumentar quantidade de ${item.nome}`}
                          className="flex h-7 w-7 items-center justify-center text-ink-secondary transition-colors hover:text-ink-primary"
                        >
                          <Plus className="h-3 w-3 stroke-[1.75]" />
                        </button>
                      </div>

                      {/* Item Price */}
                      <div className="text-right">
                        <span className="block text-sm font-medium tabular-nums text-ink-primary">
                          {formatCurrency(item.preco * item.quantidade)}
                        </span>
                        {item.quantidade > 1 && (
                          <span className="block text-[10px] tabular-nums text-ink-secondary">
                            {formatCurrency(item.preco)} un.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer / WhatsApp Checkout */}
      {items.length > 0 && (
        <div className="shrink-0 border-t border-hairline bg-graphite px-5 py-5 sm:px-6">
          <div className="flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-luxury text-ink-secondary">
              Subtotal
            </span>
            <span className="font-serif text-xl font-normal tabular-nums text-ink-primary">
              {formatCurrency(subtotal)}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] font-light text-ink-secondary">
            Atendimento personalizado e confirmação de frete pelo WhatsApp.
          </p>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex w-full items-center justify-center gap-2.5 bg-silver-light px-5 py-3.5 text-center text-[11px] font-semibold uppercase tracking-luxury text-onyx transition-all duration-300 ease-luxury hover:bg-ink-primary"
          >
            <MessageCircle className="h-4 w-4 stroke-[1.75]" />
            <span>Finalizar Pedido pelo WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={closeCart}
            className="mt-3 w-full py-2 text-center text-[11px] uppercase tracking-luxury text-ink-secondary transition-colors hover:text-ink-primary"
          >
            Continuar Comprando
          </button>
        </div>
      )}
    </dialog>
  );
}
