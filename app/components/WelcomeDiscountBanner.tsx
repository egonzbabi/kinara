import { useEffect, useRef, useState } from "react";
import { useFetcher, useLocation } from "react-router";
import { Button } from "./Button";
import { formatPrice } from "~/lib/formatPrice";
import { DISCOUNT_PERCENT, DISCOUNT_MIN_SUBTOTAL_MXN } from "~/lib/discount-constants";
import { cn } from "~/lib/cn";

type ActionData = { ok: true; emailSent: boolean } | { error: string };

export function WelcomeDiscountBanner() {
  const fetcher = useFetcher<ActionData>();
  const isSubmitting = fetcher.state === "submitting";
  const [email, setEmail] = useState("");
  // Campo trampa (tarea 158): invisible para una persona; solo un bot lo llena.
  const [trap, setTrap] = useState("");
  // Token firmado del servidor con la hora en que se abrió el formulario; el
  // servidor rechaza los envíos sin token o demasiado rápidos (tarea 158).
  const tokenRef = useRef<{ token: string; receivedAt: number } | null>(null);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/newsletter-token", { cache: "no-store" })
      .then((res) => res.json())
      .then((d: { token?: string }) => {
        if (!cancelled && d.token) tokenRef.current = { token: d.token, receivedAt: Date.now() };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const data = fetcher.data;
  const success = data && "ok" in data;
  const errorMessage = data && "error" in data ? data.error : null;

  useEffect(() => {
    if (success) setEmail("");
  }, [success]);

  // La barra de anuncios (todo el sitio) enlaza aquí con /#bienvenida — el
  // #hash solo no alcanza (ScrollRestoration de React Router no lo mira en
  // una carga fresca, ver tarea 068), así que el scroll se hace a mano. El
  // efecto depende de location.hash (no solo se ejecuta al montar) para que
  // también funcione si ya se está en el home y se hace clic en el mensaje.
  useEffect(() => {
    if (location.hash !== "#bienvenida") return;
    document.getElementById("bienvenida")?.scrollIntoView({ block: "center" });
  }, [location.hash]);

  return (
    <section id="bienvenida" className="pad py-[clamp(40px,6vw,72px)]">
      <div className="reveal reveal-bounce rounded-2xl bg-espresso px-6 py-10 text-center text-bone sm:px-12 sm:py-14">
        <h2 className="font-display text-[clamp(24px,3.4vw,38px)] leading-tight">
          Llévate {DISCOUNT_PERCENT}% en tu primera compra
        </h2>
        <span className="mt-3 block text-[15px] font-semibold uppercase tracking-[0.16em] text-bone sm:text-lg">
          Únete a la comunidad de mujeres Kinara
        </span>
        <p className="mx-auto mt-3 max-w-[46ch] text-sm text-bone/70">
          Regístrate con tu correo y te mandamos tu código — válido desde{" "}
          {formatPrice(DISCOUNT_MIN_SUBTOTAL_MXN)} en productos, sin contar el envío.
        </p>

        {/* Flechita que rebota apuntando al formulario — sigue llamando la
            atención después del rebote de entrada de arriba (tarea 111). Se
            oculta cuando ya se registró (no hay nada a lo que apuntar). */}
        {!success && (
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            className="motion-safe:animate-bounce mx-auto mt-4 h-5 w-5 text-clay"
          >
            <path
              d="M12 4v14m0 0-6-6m6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {success ? (
          <p className="mx-auto mt-7 max-w-[40ch] text-sm font-medium text-bone">
            {data && "emailSent" in data && data.emailSent
              ? "Listo — revisa tu correo, ahí te mandamos tu código. Cuando pagues, ingrésalo en el checkout para aplicar tu descuento."
              : "Listo — ya quedó tu código registrado. Úsalo en el checkout al momento de pagar para aplicar tu descuento."}
          </p>
        ) : (
          <fetcher.Form
            method="post"
            action="/api/newsletter-signup"
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={async (e) => {
              // fetcher.Form manda application/x-www-form-urlencoded; la acción
              // espera JSON — se intercepta y se manda el JSON a mano.
              e.preventDefault();
              // Si alguien envía casi al instante (autocompletado), se espera lo
              // que falta para que el servidor no lo tome por un envío automático.
              const t = tokenRef.current;
              if (t) {
                const wait = 3200 - (Date.now() - t.receivedAt);
                if (wait > 0) await new Promise((r) => setTimeout(r, wait));
              }
              fetcher.submit(
                { email, token: t?.token ?? "", website: trap },
                { method: "post", action: "/api/newsletter-signup", encType: "application/json" },
              );
            }}
          >
            {/* Trampa para bots: fuera de pantalla, fuera del orden de tabulación
                y oculta a lectores de pantalla. */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                No llenar este campo
                <input
                  type="text"
                  name="hp-extra"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                />
              </label>
            </div>
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className={cn(
                "w-full rounded-lg border border-bone/25 bg-bone/10 px-4 py-2.5 text-sm text-bone",
                "placeholder:text-bone/50 focus:border-clay focus:outline-none",
              )}
            />
            <Button type="submit" variant="clay" disabled={isSubmitting} className="whitespace-nowrap">
              {isSubmitting ? "Enviando…" : "Quiero mi código"}
            </Button>
          </fetcher.Form>
        )}

        {errorMessage && (
          <p className="mx-auto mt-3 max-w-[40ch] text-sm font-medium text-clay">{errorMessage}</p>
        )}
      </div>
    </section>
  );
}
