import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useRouteLoaderData } from "react-router";
import type { Route } from "./+types/checkout";
import { useCart } from "~/context/CartContext";
import { formatPrice } from "~/lib/formatPrice";
import { cn } from "~/lib/cn";
import { seoMeta } from "~/lib/seo";
import { trackAddPaymentInfo, trackAddShippingInfo, trackBeginCheckout } from "~/lib/analytics";
import { isPromoActive, PROMO } from "~/lib/promo";
import {
  applyFreeShipping,
  FREE_SHIPPING_MIN_MXN,
  qualifiesForFreeShipping,
} from "~/lib/shipping";
import { PayPalButton } from "~/components/PayPalButton";
import { readSavedCode } from "~/lib/promo-code-storage";

// noindex: página transitoria y específica del carrito de cada visitante,
// no contenido a posicionar (tarea 003, SEO técnico).
export function meta(_: Route.MetaArgs) {
  return seoMeta({
    title: "Finalizar compra · KINARA",
    description: "Finaliza tu compra en KINARA.",
    path: "/checkout",
    noindex: true,
  });
}

type CodePreview =
  | { status: "idle" | "checking" }
  | { status: "valid"; percent: number; discount: number }
  | { status: "invalid"; error: string };

type Address = {
  name: string;
  email: string;
  phone: string;
  street1: string;
  postalCode: string;
  areaLevel1: string;
  areaLevel2: string;
  areaLevel3: string;
};

const EMPTY_ADDRESS: Address = {
  name: "",
  email: "",
  phone: "",
  street1: "",
  postalCode: "",
  areaLevel1: "",
  areaLevel2: "",
  areaLevel3: "",
};

type Rate = {
  providerName: string;
  providerDisplayName: string;
  serviceName: string;
  serviceCode: string;
  total: number;
  currency: string;
  days: number | null;
};

/** Una tarifa se identifica por transportista + servicio: varios transportistas
 * comparten el mismo `serviceCode` (ej. Imile y DHL "express"), así que el
 * código solo no basta para saber cuál eligió la clienta. */
const rateKey = (r: Pick<Rate, "providerName" | "serviceCode">) =>
  `${r.providerName}|${r.serviceCode}`;

type PostalCodeLookup =
  | { found: true; estado: string; municipio: string; colonias: string[] }
  | { found: false };

// En celular, 12 tarifas obligan a bajar mucho para llegar al botón de pago
// (tarea 149): se ven las más baratas y el resto queda en "Ver más opciones".
const VISIBLE_RATES = 3;

const inputClass =
  "mt-1.5 w-full rounded-lg border border-line bg-bone px-3 py-2.5 text-sm text-espresso focus:border-clay focus:outline-none";
const labelClass = "text-sm font-medium text-espresso";

// Mientras no haya credenciales de PayPal cargadas (tarea 131 — hoy solo
// existen en sandbox, en local), el botón ni se renderiza en producción, en
// vez de mostrarle a un cliente real un error de "no configurado".
const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string | undefined;

export default function Checkout() {
  const { items, subtotal, hydrated, reprice } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [attempted, setAttempted] = useState(false);

  const [cpLookup, setCpLookup] = useState<PostalCodeLookup | null>(null);
  const [cpLoading, setCpLoading] = useState(false);

  const [rates, setRates] = useState<Rate[] | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [showAllRates, setShowAllRates] = useState(false);
  const ratesSectionRef = useRef<HTMLElement>(null);

  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [paypalError, setPaypalError] = useState<string | null>(null);
  const [discountCode, setDiscountCode] = useState("");
  // Promoción de temporada (tarea 148): con la hora del servidor (root) para que
  // el HTML y la hidratación coincidan. Mientras dura, el código de bienvenida
  // no se acepta, así que el campo se reemplaza por un aviso.
  const rootData = useRouteLoaderData("root") as { now?: number } | undefined;
  const promoActive = isPromoActive(rootData?.now ?? Date.now());
  const appliedCode = promoActive ? "" : discountCode.trim();
  const [pricesUpdated, setPricesUpdated] = useState(false);

  // Código que llegó por el QR/enlace de una promotora (tarea 150): se escribe
  // solo en el campo, sin pisar lo que la clienta ya haya tecleado.
  useEffect(() => {
    const saved = readSavedCode();
    if (saved) setDiscountCode((current) => current || saved);
  }, []);

  // Vista previa del descuento (tarea 150): el servidor dice si el código sirve
  // y cuánto descuenta, con la misma regla con la que después cobra. Necesita el
  // correo porque cada código se limita por correo.
  const [codePreview, setCodePreview] = useState<CodePreview>({ status: "idle" });
  const emailOk = /^\S+@\S+\.\S+$/.test(address.email.trim());
  const itemsKey = items.map((i) => `${i.productId}:${i.qty}`).join(",");
  useEffect(() => {
    if (!appliedCode || !emailOk || items.length === 0) {
      setCodePreview({ status: "idle" });
      return;
    }
    setCodePreview({ status: "checking" });
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch("/api/validate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          code: appliedCode,
          email: address.email.trim(),
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data:
              | { valid: true; percent: number; discount: number }
              | { valid: false; error: string }
              | null,
          ) => {
            if (!data) return setCodePreview({ status: "idle" });
            setCodePreview(
              data.valid
                ? { status: "valid", percent: data.percent, discount: data.discount }
                : { status: "invalid", error: data.error },
            );
          },
        )
        .catch(() => {});
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // `items` entra por itemsKey: solo importan producto y cantidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedCode, address.email, emailOk, itemsKey]);

  useEffect(() => {
    if (hydrated && items.length === 0) navigate("/tienda");
  }, [hydrated, items.length, navigate]);

  // Precios vigentes (tarea 148): si empezó o terminó una promoción mientras el
  // producto estaba en el carrito, se actualiza el precio guardado antes de que
  // la clienta vea un total distinto al que se le va a cobrar. Una sola vez por
  // visita; si la consulta falla, el servidor igual cobra el precio correcto.
  const repriceChecked = useRef(false);
  useEffect(() => {
    if (!hydrated || items.length === 0 || repriceChecked.current) return;
    repriceChecked.current = true;
    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    fetch("/api/cart-prices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { prices?: Record<string, number> } | null) => {
        const prices = data?.prices;
        if (!prices) return;
        if (items.some((i) => prices[i.productId] !== undefined && prices[i.productId] !== i.price)) {
          reprice(prices);
          setPricesUpdated(true);
        }
      })
      .catch(() => {});
  }, [hydrated, items, reprice]);

  // GA4 begin_checkout (tarea 004) — una sola vez por visita a esta página
  // (no en cada re-render al cambiar cantidades/dirección), y solo cuando ya
  // se sabe que el carrito real no está vacío (mismo gate que el redirect de
  // arriba, para no dispararlo con el estado vacío previo a hidratar).
  const beginCheckoutFired = useRef(false);
  useEffect(() => {
    if (!hydrated || items.length === 0 || beginCheckoutFired.current) return;
    beginCheckoutFired.current = true;
    trackBeginCheckout(
      items.map((i) => ({ id: i.productId, name: i.name, price: i.price, quantity: i.qty })),
      subtotal,
    );
  }, [hydrated, items, subtotal]);

  // Autocompleta Estado/Municipio y convierte Colonia en lista desplegable en
  // cuanto el CP resuelve contra el catálogo de SEPOMEX (tarea 029) — evita
  // que se mande a Skydropx una combinación colonia/municipio/estado que no
  // corresponde al CP real.
  useEffect(() => {
    const cp = address.postalCode;
    if (!/^\d{5}$/.test(cp)) {
      setCpLookup(null);
      return;
    }
    let cancelled = false;
    setCpLoading(true);
    fetch(`/api/postal-code?cp=${cp}`)
      .then((res) => res.json())
      .then((data: PostalCodeLookup) => {
        if (cancelled) return;
        setCpLookup(data);
        if (data.found) {
          setAddress((prev) => {
            if (prev.postalCode !== cp) return prev;
            const colonia = data.colonias.includes(prev.areaLevel3)
              ? prev.areaLevel3
              : data.colonias[0];
            return { ...prev, areaLevel1: data.estado, areaLevel2: data.municipio, areaLevel3: colonia };
          });
        }
      })
      .catch(() => {
        if (!cancelled) setCpLookup(null);
      })
      .finally(() => {
        if (!cancelled) setCpLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [address.postalCode]);

  const updateField = (field: keyof Address, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    setRates(null);
    setSelectedKey(null);
  };
  const setField =
    (field: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      updateField(field, e.target.value);

  const missingFields = (Object.keys(EMPTY_ADDRESS) as (keyof Address)[]).filter(
    (field) => !address[field].trim(),
  );

  // GA4 add_shipping_info / add_payment_info (tarea 149): una vez por visita,
  // para completar el embudo (begin_checkout → envío → pago → compra).
  const gaItems = items.map((i) => ({
    id: i.productId,
    name: i.name,
    price: i.price,
    quantity: i.qty,
  }));
  const shippingInfoFired = useRef(false);
  const paymentInfoFired = useRef(false);
  const fireAddPaymentInfo = (paymentType: string) => {
    if (paymentInfoFired.current) return;
    paymentInfoFired.current = true;
    trackAddPaymentInfo(gaItems, subtotal, paymentType);
  };

  const onQuote = async () => {
    if (missingFields.length > 0) {
      setAttempted(true);
      return;
    }
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const res = await fetch("/api/shipping-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, address }),
      });
      const data = await res.json();
      if (data.rates) {
        setRates(data.rates);
        setSelectedKey(data.rates[0] ? rateKey(data.rates[0]) : null);
        setShowAllRates(false);
        if (data.rates.length > 0 && !shippingInfoFired.current) {
          shippingInfoFired.current = true;
          trackAddShippingInfo(
            gaItems,
            subtotal,
            `${data.rates[0].providerDisplayName} · ${data.rates[0].serviceName}`,
          );
        }
      } else {
        setQuoteError(data.error || "No se pudo cotizar el envío. Intenta de nuevo.");
      }
    } catch {
      setQuoteError("Error de conexión. Intenta de nuevo.");
    } finally {
      setQuoteLoading(false);
    }
  };

  const discountAmount = codePreview.status === "valid" ? codePreview.discount : 0;

  // Envío gratis (tarea 157): el mínimo se evalúa sobre los productos ya con
  // descuento. Si hay un código escrito pero aún no verificado, no se promete
  // el envío gratis todavía (el servidor lo recalcula al pagar; así nunca se
  // muestra un envío gratis que luego no se cobre gratis).
  const codePending = !!appliedCode && codePreview.status !== "valid";
  const productsAfterDiscount = subtotal - discountAmount;
  const freeShippingApplies = !codePending && qualifiesForFreeShipping(productsAfterDiscount);
  const shownRates = useMemo(
    () => (rates ? applyFreeShipping(rates, freeShippingApplies) : null),
    [rates, freeShippingApplies],
  );

  const selectedRate = shownRates?.find((r) => rateKey(r) === selectedKey) ?? null;

  // Solo las más baratas (las tarifas llegan ordenadas por precio); la elegida
  // siempre se queda a la vista aunque no esté entre las primeras.
  const visibleRates =
    shownRates && !showAllRates
      ? shownRates.filter((r, i) => i < VISIBLE_RATES || rateKey(r) === selectedKey)
      : shownRates;
  const hiddenRatesCount = shownRates && visibleRates ? shownRates.length - visibleRates.length : 0;
  const orderTotal = subtotal - discountAmount + (selectedRate?.total ?? 0);

  // En celular las tarifas aparecen debajo del formulario, fuera de pantalla:
  // al cotizar se baja solas hasta ahí para que no parezca que no pasó nada.
  const hasRates = !!rates && rates.length > 0;
  useEffect(() => {
    if (!hasRates) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ratesSectionRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [hasRates]);

  const onPay = async () => {
    if (!selectedRate) return;
    fireAddPaymentInfo("card_oxxo");
    setPayLoading(true);
    setPayError(null);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          address,
          shipping: {
            providerName: selectedRate.providerName,
            serviceCode: selectedRate.serviceCode,
            total: selectedRate.total,
          },
          discountCode: appliedCode || undefined,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setPayError(data.error || "No se pudo iniciar el pago. Intenta de nuevo.");
    } catch {
      setPayError("Error de conexión. Intenta de nuevo.");
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <div className="pad flex flex-col gap-8 py-12 sm:py-16">
      <div>
        <h1 className="font-display text-[clamp(30px,4vw,44px)]">Finalizar compra</h1>
        <p className="mt-1 text-muted">
          {items.length} {items.length === 1 ? "artículo" : "artículos"} · Subtotal{" "}
          {formatPrice(subtotal)}
        </p>
        {pricesUpdated && (
          <p role="status" className="mt-1 text-sm text-muted">
            Actualizamos los precios de tu carrito a los vigentes.
          </p>
        )}
      </div>

      <section className="rounded-xl bg-bone p-5">
        <h2 className="font-display text-lg text-espresso">Dirección de envío</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="checkout-name" className={labelClass}>Nombre completo</label>
            <input
              id="checkout-name"
              name="name"
              autoComplete="name"
              value={address.name}
              onChange={setField("name")}
              className={cn(inputClass, attempted && !address.name.trim() && "outline outline-2 outline-offset-2 outline-clay")}
            />
          </div>
          <div>
            <label htmlFor="checkout-email" className={labelClass}>Email</label>
            <input
              id="checkout-email"
              name="email"
              autoComplete="email"
              type="email"
              value={address.email}
              onChange={setField("email")}
              className={cn(inputClass, attempted && !address.email.trim() && "outline outline-2 outline-offset-2 outline-clay")}
            />
          </div>
          <div>
            <label htmlFor="checkout-phone" className={labelClass}>Teléfono</label>
            <input
              id="checkout-phone"
              name="phone"
              autoComplete="tel"
              type="tel"
              value={address.phone}
              onChange={setField("phone")}
              className={cn(inputClass, attempted && !address.phone.trim() && "outline outline-2 outline-offset-2 outline-clay")}
            />
          </div>
          <div>
            <label htmlFor="checkout-postal-code" className={labelClass}>Código postal</label>
            <input
              id="checkout-postal-code"
              name="postalCode"
              autoComplete="postal-code"
              value={address.postalCode}
              onChange={setField("postalCode")}
              inputMode="numeric"
              maxLength={5}
              className={cn(inputClass, attempted && !address.postalCode.trim() && "outline outline-2 outline-offset-2 outline-clay")}
            />
            {cpLoading && <p className="mt-1 text-[12px] text-muted">Buscando código postal…</p>}
            {cpLookup?.found === false && address.postalCode.length === 5 && (
              <p className="mt-1 text-[12px] text-clay">
                No encontramos ese código postal — verifica Colonia/Municipio/Estado manualmente.
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="checkout-street" className={labelClass}>Calle y número</label>
            <input
              id="checkout-street"
              name="street1"
              autoComplete="address-line1"
              value={address.street1}
              onChange={setField("street1")}
              className={cn(inputClass, attempted && !address.street1.trim() && "outline outline-2 outline-offset-2 outline-clay")}
            />
          </div>
          <div>
            <label htmlFor="checkout-colonia" className={labelClass}>Colonia</label>
            {cpLookup?.found ? (
              <select
                id="checkout-colonia"
                name="areaLevel3"
                autoComplete="address-level3"
                value={address.areaLevel3}
                onChange={(e) => updateField("areaLevel3", e.target.value)}
                className={cn(inputClass, attempted && !address.areaLevel3.trim() && "outline outline-2 outline-offset-2 outline-clay")}
              >
                {cpLookup.colonias.map((colonia) => (
                  <option key={colonia} value={colonia}>
                    {colonia}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="checkout-colonia"
                name="areaLevel3"
                autoComplete="address-level3"
                value={address.areaLevel3}
                onChange={setField("areaLevel3")}
                className={cn(inputClass, attempted && !address.areaLevel3.trim() && "outline outline-2 outline-offset-2 outline-clay")}
              />
            )}
          </div>
          <div>
            <label htmlFor="checkout-municipio" className={labelClass}>Alcaldía / Municipio</label>
            <input
              id="checkout-municipio"
              name="areaLevel2"
              autoComplete="address-level2"
              value={address.areaLevel2}
              onChange={setField("areaLevel2")}
              readOnly={cpLookup?.found === true}
              className={cn(
                inputClass,
                cpLookup?.found === true && "cursor-not-allowed bg-line/40 text-muted",
                attempted && !address.areaLevel2.trim() && "outline outline-2 outline-offset-2 outline-clay",
              )}
            />
          </div>
          <div>
            <label htmlFor="checkout-estado" className={labelClass}>Estado</label>
            <input
              id="checkout-estado"
              name="areaLevel1"
              autoComplete="address-level1"
              value={address.areaLevel1}
              onChange={setField("areaLevel1")}
              readOnly={cpLookup?.found === true}
              className={cn(
                inputClass,
                cpLookup?.found === true && "cursor-not-allowed bg-line/40 text-muted",
                attempted && !address.areaLevel1.trim() && "outline outline-2 outline-offset-2 outline-clay",
              )}
            />
          </div>
        </div>

        <button
          onClick={onQuote}
          disabled={quoteLoading}
          className="btn btn-ink mt-5"
        >
          {quoteLoading ? "Cotizando…" : "Ver opciones de envío"}
        </button>
        {quoteError && (
          <p className="mt-2 rounded-lg bg-clay/10 px-4 py-3 text-sm text-clay" role="alert">
            {quoteError}
          </p>
        )}
      </section>

      {rates && rates.length > 0 && (
        <section ref={ratesSectionRef} className="scroll-mt-4 rounded-xl bg-bone p-5">
          <h2 className="font-display text-lg text-espresso">Método de envío</h2>
          {freeShippingApplies ? (
            <p className="mt-2 text-sm font-medium text-espresso" aria-live="polite">
              Tu compra tiene envío gratis: la opción más económica va por nuestra cuenta.
            </p>
          ) : (
            !codePending && (
              <p className="mt-2 text-sm text-muted" aria-live="polite">
                Te faltan {formatPrice(FREE_SHIPPING_MIN_MXN - productsAfterDiscount)} en productos
                para tener envío gratis.
              </p>
            )
          )}
          <div className="mt-4 flex flex-col gap-2">
            {(visibleRates ?? shownRates ?? []).map((rate) => (
              <label
                key={rateKey(rate)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3",
                  selectedKey === rateKey(rate)
                    ? "border-espresso bg-espresso/5"
                    : "border-line hover:border-espresso",
                )}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping-rate"
                    checked={selectedKey === rateKey(rate)}
                    onChange={() => setSelectedKey(rateKey(rate))}
                  />
                  <span>
                    <span className="block text-sm font-medium text-espresso">
                      {rate.providerDisplayName} · {rate.serviceName}
                    </span>
                    {rate.days != null && (
                      <span className="block text-[13px] text-muted">
                        Entrega estimada: {rate.days} {rate.days === 1 ? "día" : "días"}
                      </span>
                    )}
                  </span>
                </span>
                <span className="whitespace-nowrap font-medium">
                  {rate.total === 0 ? "Gratis" : formatPrice(rate.total)}
                </span>
              </label>
            ))}
          </div>
          {(shownRates?.length ?? 0) > VISIBLE_RATES && (
            <button
              type="button"
              onClick={() => setShowAllRates((v) => !v)}
              aria-expanded={showAllRates}
              className="mt-3 text-sm font-medium text-espresso underline underline-offset-4 hover:text-clay"
            >
              {showAllRates ? "Ver menos opciones" : `Ver más opciones (${hiddenRatesCount})`}
            </button>
          )}

          {promoActive ? (
            <p className="mt-5 max-w-md rounded-lg bg-clay/10 px-4 py-3 text-sm text-espresso">
              <span className="font-semibold">
                {PROMO.fullName}: {PROMO.percent}% de descuento ya aplicado en tus productos.
              </span>{" "}
              No se suma con códigos de descuento.
            </p>
          ) : (
            <div className="mt-5 max-w-xs">
              <label className={labelClass}>¿Tienes un código de descuento?</label>
              <input
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                placeholder="ej. KINARA10-A3F9K2"
                className={cn(inputClass, "font-mono uppercase")}
              />
              {appliedCode && codePreview.status === "checking" && (
                <p className="mt-2 text-[13px] text-muted" aria-live="polite">
                  Verificando tu código…
                </p>
              )}
              {codePreview.status === "valid" && (
                <p
                  className="mt-2 rounded-lg bg-clay/10 px-3 py-2 text-[13px] text-espresso"
                  aria-live="polite"
                >
                  <span className="font-semibold">
                    Código aplicado: {codePreview.percent}% de descuento
                  </span>{" "}
                  en tus productos, sin contar el envío.
                </p>
              )}
              {codePreview.status === "invalid" && (
                <p className="mt-2 text-[13px] text-clay" role="alert">
                  {codePreview.error}
                </p>
              )}
              {appliedCode && codePreview.status === "idle" && !emailOk && (
                <p className="mt-2 text-[13px] text-muted">
                  Escribe tu correo arriba para verificar tu código.
                </p>
              )}
            </div>
          )}

          {selectedRate && (
            <div className="mt-5 max-w-sm border-t border-line pt-4">
              <dl aria-live="polite" className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                {codePreview.status === "valid" && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Descuento ({appliedCode.toUpperCase()})</dt>
                    <dd>−{formatPrice(codePreview.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Envío · {selectedRate.providerDisplayName}</dt>
                  <dd>{selectedRate.total === 0 ? "Gratis" : formatPrice(selectedRate.total)}</dd>
                </div>
                <div className="mt-1.5 flex justify-between gap-4 border-t border-line pt-2.5 text-base font-medium text-espresso">
                  <dt>Total</dt>
                  <dd>{formatPrice(orderTotal)}</dd>
                </div>
              </dl>
              {appliedCode && codePreview.status === "idle" && (
                <p className="mt-2 text-[13px] text-muted">
                  Tu código de descuento se aplica en el siguiente paso.
                </p>
              )}
            </div>
          )}

          <button
            onClick={onPay}
            disabled={!selectedRate || payLoading}
            className="btn btn-clay mt-5 w-full sm:w-auto"
          >
            {payLoading
              ? "Redirigiendo…"
              : selectedRate && (!appliedCode || codePreview.status === "valid")
                ? `Pagar ${formatPrice(orderTotal)} con tarjeta u OXXO`
                : "Pagar con tarjeta u OXXO"}
          </button>
          {payError && (
            <p className="mt-2 rounded-lg bg-clay/10 px-4 py-3 text-sm text-clay" role="alert">
              {payError}
            </p>
          )}

          {selectedRate && PAYPAL_CLIENT_ID && (
            <div className="mt-5 max-w-xs">
              <div className="mb-3 flex items-center gap-3 text-[13px] text-muted">
                <span className="h-px flex-1 bg-line" />
                o
                <span className="h-px flex-1 bg-line" />
              </div>
              <PayPalButton
                items={items}
                address={address}
                shipping={{
                  providerName: selectedRate.providerName,
                  serviceCode: selectedRate.serviceCode,
                  total: selectedRate.total,
                }}
                discountCode={appliedCode}
                onError={setPaypalError}
                onStart={() => fireAddPaymentInfo("paypal")}
              />
              {paypalError && (
                <p className="mt-2 rounded-lg bg-clay/10 px-4 py-3 text-sm text-clay" role="alert">
                  {paypalError}
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
