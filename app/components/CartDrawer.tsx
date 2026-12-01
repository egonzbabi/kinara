import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useCart, type CartItem } from "~/context/CartContext";
import { formatPrice } from "~/lib/formatPrice";
import { FREE_SHIPPING_MIN_MXN, qualifiesForFreeShipping } from "~/lib/shipping";
import { productImage } from "~/lib/productImage";
import { Button, LinkButton } from "./Button";
import { cn } from "~/lib/cn";
import { useFocusTrap } from "~/hooks/useFocusTrap";
import { readSavedCode } from "~/lib/promo-code-storage";

export function CartDrawer() {
  const { items, subtotal, count, isOpen, close, remove, setQty } = useCart();
  const panelRef = useRef<HTMLElement>(null);
  // Descuento del código de promotora guardado al entrar por su enlace/QR
  // (tarea 150). Es una vista previa calculada por el servidor sin pedir el
  // correo; se cobra en /checkout, donde además se revisa "una vez por correo".
  const [promo, setPromo] = useState<{ percent: number; discount: number } | null>(null);

  useFocusTrap(isOpen, panelRef, close);

  // Envío gratis (tarea 157): se evalúa sobre los productos ya con el descuento
  // del código guardado (si lo hay y es válido). El servidor lo recalcula al pagar.
  const productsAfterDiscount = subtotal - (promo?.discount ?? 0);
  const hasFreeShipping = qualifiesForFreeShipping(productsAfterDiscount);

  useEffect(() => {
    const code = readSavedCode();
    if (!isOpen || items.length === 0 || !code) {
      setPromo(null);
      return;
    }
    const controller = new AbortController();
    fetch("/api/validate-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        code,
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
      }),
    })
      .then((res) => res.json())
      .then((data: { valid?: boolean; percent?: number; discount?: number }) => {
        setPromo(
          data.valid && data.percent && data.discount
            ? { percent: data.percent, discount: data.discount }
            : null,
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setPromo(null);
      });
    return () => controller.abort();
  }, [isOpen, items]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div
      // Ver mismo fix en SiteNav.tsx (MobileMenu): `inert` en vez de
      // `aria-hidden` cuando está cerrado, para que sus botones/links dejen
      // de ser alcanzables con Tab (tarea 102).
      inert={!isOpen}
      className={cn("fixed inset-0 z-[100]", !isOpen && "pointer-events-none")}
    >
      {/* Backdrop */}
      <button
        aria-label="Cerrar carrito de compras"
        onClick={close}
        className={cn(
          "absolute inset-0 bg-espresso/40 backdrop-blur-[2px] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Panel */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Tu carrito de compras"
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-sand shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl">
            Tu carrito de compras{" "}
            <span className="text-muted">({count})</span>
          </h2>
          <button
            onClick={close}
            aria-label="Cerrar"
            className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-bone"
          >
            <CloseIcon />
          </button>
        </header>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-2xl">Tu carrito de compras está vacío</p>
              <p className="max-w-[24ch] text-sm text-muted">
                Aún no has añadido nada. Descubre la nueva colección.
              </p>
              <Button variant="ink" onClick={close} className="mt-2">
                Seguir comprando
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <CartLine
                  key={item.key}
                  item={item}
                  onRemove={() => remove(item.key)}
                  onDec={() => setQty(item.key, item.qty - 1)}
                  onInc={() => setQty(item.key, item.qty + 1)}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <footer className="border-t border-line px-6 py-5">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-sm text-muted">Subtotal</span>
              <span className="font-display text-2xl">
                {formatPrice(subtotal)}
              </span>
            </div>
            <p className="mb-4 text-[12px] text-muted">
              Impuestos incluidos. Envío calculado al pagar.
            </p>
            <p
              className={`mb-4 text-[13px] ${hasFreeShipping ? "font-medium text-espresso" : "text-muted"}`}
              aria-live="polite"
            >
              {hasFreeShipping
                ? "¡Tienes envío gratis! Se aplica al pagar."
                : `Te faltan ${formatPrice(FREE_SHIPPING_MIN_MXN - productsAfterDiscount)} para envío gratis.`}
            </p>
            {promo && (
              <p className="mb-4 rounded-lg bg-bone px-3 py-2 text-[12px] text-espresso">
                <span className="font-medium">
                  Descuento de {promo.percent}%: −{formatPrice(promo.discount)}
                </span>{" "}
                en los productos sin precio tachado. Se aplica al pagar.
              </p>
            )}
            <LinkButton to="/checkout" variant="clay" full size="lg" onClick={close}>
              Finalizar compra
            </LinkButton>
            <button
              onClick={close}
              className="mt-3 w-full text-center text-[13px] text-muted underline-offset-4 hover:underline"
            >
              Seguir comprando
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

function CartLine({
  item,
  onRemove,
  onDec,
  onInc,
}: {
  item: CartItem;
  onRemove: () => void;
  onDec: () => void;
  onInc: () => void;
}) {
  const atMax = item.maxQty != null && item.qty >= item.maxQty;
  return (
    <li className="flex gap-4 py-5">
      <Link
        to={`/producto/${item.slug}`}
        className="h-28 w-22 shrink-0 overflow-hidden rounded-lg bg-bone"
      >
        <img
          src={productImage(item.image, { width: 160, height: 200 })}
          alt={item.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/producto/${item.slug}`}
            className="font-medium leading-tight hover:text-clay"
          >
            {item.name}
          </Link>
          <span className="whitespace-nowrap font-medium">
            {formatPrice(item.price * item.qty)}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-muted">
          {item.color} · Talla {item.size}
        </p>
        {atMax && (
          <p className="mt-1 text-[12px] text-clay">
            {item.maxQty === 1 ? "Solo hay 1 disponible" : `Máximo disponible: ${item.maxQty}`}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center rounded-full border border-line">
            <Stepper label="Quitar uno" onClick={onDec}>
              −
            </Stepper>
            <span className="w-7 text-center text-sm tabular-nums">
              {item.qty}
            </span>
            <Stepper label="Añadir uno" onClick={onInc} disabled={atMax}>
              +
            </Stepper>
          </div>
          <button
            onClick={onRemove}
            className="text-[13px] text-muted underline-offset-4 hover:text-clay hover:underline"
          >
            Eliminar
          </button>
        </div>
      </div>
    </li>
  );
}

function Stepper({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-8 w-8 place-items-center text-base leading-none transition-colors hover:text-clay disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-current"
    >
      {children}
    </button>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
