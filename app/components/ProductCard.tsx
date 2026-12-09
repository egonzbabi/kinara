import { Link } from "react-router";
import { useEffect, useState } from "react";
import type { Product } from "~/data/products";
import { useCart, lineKey } from "~/context/CartContext";
import { formatPrice } from "~/lib/formatPrice";
import { productImage, productSrcSet } from "~/lib/productImage";
import { cn } from "~/lib/cn";
import { getColorFamily } from "~/lib/colorFamilies";
import { PROMO } from "~/lib/promo";
import { isColorSoldOut, isProductSoldOut, isSizeSoldOut } from "~/lib/availability";

// Solo 2 anchos (antes 3) — ver nota en ProductGallery.tsx sobre la cuota de
// "Image Transformations" de Supabase.
const CARD_WIDTHS = [400, 900];
const CARD_SIZES = "(min-width: 1024px) 23vw, (min-width: 640px) 30vw, 46vw";

export function ProductCard({
  product,
  priority = false,
  activeFamily,
  forceBadge,
}: {
  product: Product;
  priority?: boolean;
  /** Familia de color actualmente filtrada en /tienda (si es exactamente
   * una, ver ~/lib/colorFamilies). Se resuelve a cuál de los colores propios
   * del producto pertenece a esa familia y, si tiene foto para ese color, se
   * muestra esa en vez de la genérica — nunca la foto de otro color (mismo
   * patrón que la página de detalle de producto, tareas 009/018). */
  activeFamily?: string;
  /** Reemplaza la etiqueta a mostrar (product.badge es una sola bandera con
   * prioridad Nuevo > Best-seller > Oferta — un producto con las dos primero
   * nunca muestra "Oferta" por sí solo). Para secciones que agrupan por un
   * criterio específico, como Ofertas en el home, se fuerza esa etiqueta sin
   * tocar el dato guardado del producto. */
  forceBadge?: string;
}) {
  const { add, items } = useCart();
  const [hover, setHover] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  // Un producto puede tener más de un color dentro de la misma familia (ej.
  // "Ivory" y "Agua" son ambos "Blanco") pero solo alguno con foto propia —
  // hay que preferir el que sí tenga foto, no solo el primero que aparezca,
  // o se termina cayendo a la foto genérica (que puede ser de otro color por
  // completo) aunque exista una foto correcta disponible en esa familia.
  const familyColors = activeFamily
    ? product.colors.filter((c) => getColorFamily(c.name) === activeFamily)
    : [];
  const familyColorWithPhoto = familyColors.find((c) => product.colorImages?.[c.name]);
  const matchingColor = familyColorWithPhoto?.name ?? familyColors[0]?.name;
  // Color elegido en los puntitos de la tarjeta (tarea 159): cambia la foto
  // como vista previa, sin entrar al producto. Persiste aunque el mouse salga.
  const [previewColor, setPreviewColor] = useState<string | null>(null);
  const defaultColor = () => {
    if (previewColor) return previewColor;
    if (matchingColor) return matchingColor;
    return product.colors.length <= 1 ? (product.colors[0]?.name ?? "Único") : null;
  };
  const [color, setColor] = useState<string | null>(defaultColor);
  const [size, setSize] = useState<string | null>(
    product.sizes.length === 1 ? product.sizes[0] : null,
  );
  const [attempted, setAttempted] = useState(false);

  // Mismo caso que en la página de producto: el stock real es por
  // combinación color+talla, no por talla sola — si el color cambia y la
  // talla elegida quedó sin stock en ese color, se limpia.
  const stockFor = (c: string, s: string) => product.stockByVariant[`${c}|${s}`] ?? 0;
  useEffect(() => {
    if (color && size && stockFor(color, size) <= 0) setSize(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);
  // Ya hay en el carrito todas las unidades disponibles de esta combinación.
  const allInCart =
    Boolean(color && size) &&
    stockFor(color!, size!) > 0 &&
    (items.find((i) => i.key === lineKey({ productId: product.id, color: color!, size: size! }))
      ?.qty ?? 0) >= stockFor(color!, size!);

  // Solo se muestra la foto PROPIA del color elegido, nunca la de otro color.
  const previewPhoto = previewColor ? product.colorImages?.[previewColor] : undefined;
  const displayImage =
    previewPhoto ||
    (familyColorWithPhoto && product.colorImages?.[familyColorWithPhoto.name]) ||
    product.gallery[0];
  const shownColor = previewPhoto ? previewColor : matchingColor;
  // Con un color elegido no se hace el cambio a la 2.ª foto al pasar el mouse:
  // podría ser de otro color.
  const hasSecond = product.gallery.length > 1 && !previewPhoto;
  const selectColor = (name: string) => {
    setPreviewColor(name);
    setColor(name);
  };
  // Precarga la foto del color al pasar el mouse/enfocar, para que el cambio
  // sea inmediato. Mismo tamaño que ya usa la tarjeta (no suma transformaciones).
  const preloadColor = (name: string) => {
    const url = product.colorImages?.[name];
    if (url) new Image().src = productImage(url, { width: 400, height: 500 });
  };
  // Agotado por color (tarea 153): el color elegido no tiene tallas, o el
  // producto completo no tiene stock en ningún color.
  const productSoldOut = isProductSoldOut(product);
  const colorSoldOut = Boolean(color) && isColorSoldOut(product, color!);
  const unavailable = productSoldOut || colorSoldOut;
  const soldOutSizes = product.listedSizes.filter((s) => isSizeSoldOut(product, s, color));
  const displayBadge = productSoldOut ? "Agotado" : (forceBadge ?? product.badge);

  const resetQuickAdd = () => {
    setQuickAddOpen(false);
    setAttempted(false);
    setColor(defaultColor());
    setSize(product.sizes.length === 1 ? product.sizes[0] : null);
  };

  const openQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    setQuickAddOpen(true);
  };

  const confirmQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (unavailable) return;
    if (!color || !size || stockFor(color, size) <= 0) {
      setAttempted(true);
      return;
    }
    if (allInCart) return;
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.colorImages?.[color] ?? product.gallery[0],
      color,
      size,
      maxQty: stockFor(color, size),
    });
    resetQuickAdd();
  };

  return (
    <article className="group">
      <Link
        to={`/producto/${product.slug}`}
        className="block"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => {
          setHover(false);
          resetQuickAdd();
        }}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-bone">
          <img
            src={productImage(displayImage, { width: 400, height: 500 })}
            srcSet={productSrcSet(displayImage, CARD_WIDTHS, { heightRatio: 1.25 })}
            sizes={CARD_SIZES}
            alt={shownColor ? `${product.name} — ${shownColor}` : product.name}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
              hover && hasSecond ? "opacity-0" : "opacity-100",
            )}
          />
          {hasSecond && (
            <img
              src={productImage(product.gallery[1], { width: 400, height: 500 })}
              srcSet={productSrcSet(product.gallery[1], CARD_WIDTHS, { heightRatio: 1.25 })}
              sizes={CARD_SIZES}
              alt=""
              aria-hidden
              loading="lazy"
              className={cn(
                "absolute inset-0 h-full w-full scale-[1.03] object-cover transition-opacity duration-500",
                hover ? "opacity-100" : "opacity-0",
              )}
            />
          )}

          {/* Marca de la promoción de temporada (tarea 148): arriba a la derecha de
              la foto. Para no encimarse con la etiqueta de siempre (Nuevo,
              Best-seller) en tarjetas angostas: las fechas van abreviadas por
              debajo de `xl` y, en celular, baja debajo de esa etiqueta. */}
          {(product.onPromo || product.promoPreviewPrice !== undefined) && (
            <span
              className={cn(
                "absolute right-3 rounded-2xl bg-clay px-2 py-1 text-center text-[11px] font-semibold leading-tight tracking-wide text-bone shadow-sm sm:top-3 sm:px-2.5",
                displayBadge ? "top-[46px]" : "top-3",
              )}
            >
              {product.onPromo ? (
                `${PROMO.name} −${PROMO.percent}%`
              ) : (
                <>
                  {PROMO.name}
                  <span className="block text-[10px] font-medium xl:hidden">
                    {PROMO.rangeShortCompact}
                  </span>
                  <span className="hidden text-[10px] font-medium xl:block">
                    {PROMO.rangeShort}
                  </span>
                </>
              )}
            </span>
          )}

          {displayBadge && (
            <span
              className={cn(
                "absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
                displayBadge === "Best-seller"
                  ? "bg-espresso text-bone"
                  : displayBadge === "Nuevo"
                    ? "bg-sage text-bone"
                    : displayBadge === "Oferta"
                      ? "bg-clay-deep text-bone"
                      : displayBadge === "Edición"
                        ? "bg-clay text-bone"
                        : "bg-bone text-espresso",
              )}
            >
              {displayBadge}
            </span>
          )}

          {/* Quick add. Se revela con `group-hover` (mouse) y también con
              `group-focus-within` (teclado): sin esto, el botón "Añadir
              rápido" seguía siendo alcanzable con Tab pero invisible
              (opacity-0) para quien no usa mouse — quedaba un control
              enfocado sin foco visible en pantalla (tarea 005). */}
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            {quickAddOpen ? (
              <div className="rounded-xl bg-sand/95 p-3 backdrop-blur">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-muted">
                    {color ?? "Elige color"} ·{" "}
                    {unavailable ? "Agotado" : (size ?? "Elige talla")}
                  </span>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      resetQuickAdd();
                    }}
                    aria-label="Cerrar"
                    className="text-muted hover:text-espresso"
                  >
                    ✕
                  </button>
                </div>

                {product.colors.length > 1 && (
                  <div
                    className={cn(
                      "mt-2 flex flex-wrap gap-1.5 rounded-full",
                      attempted && !color && "outline outline-2 outline-offset-2 outline-clay",
                    )}
                  >
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={(e) => {
                          e.preventDefault();
                          selectColor(c.name);
                        }}
                        title={isColorSoldOut(product, c.name) ? `${c.name} — Agotado` : c.name}
                        aria-label={isColorSoldOut(product, c.name) ? `${c.name} — Agotado` : c.name}
                        aria-pressed={color === c.name}
                        className={cn(
                          "relative h-6 w-6 overflow-hidden rounded-full border transition-transform",
                          color === c.name
                            ? "ring-2 ring-espresso ring-offset-1 ring-offset-sand"
                            : "border-line hover:scale-110",
                          isColorSoldOut(product, c.name) && "opacity-60",
                        )}
                        style={{ background: c.hex }}
                      >
                        {isColorSoldOut(product, c.name) && (
                          <span
                            aria-hidden
                            className="absolute left-1/2 top-[-2px] h-[calc(100%+4px)] w-[2px] -translate-x-1/2 rotate-45 bg-espresso shadow-[0_0_0_1px_var(--color-bone)]"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {product.listedSizes.length > 1 && (
                  <div
                    className={cn(
                      "mt-2 flex flex-wrap gap-1 rounded-lg",
                      attempted && !size && "outline outline-2 outline-offset-2 outline-clay",
                    )}
                  >
                    {product.listedSizes.map((s) => {
                      const outOfStock = isSizeSoldOut(product, s, color);
                      return (
                        <button
                          key={s}
                          onClick={(e) => {
                            e.preventDefault();
                            if (!outOfStock) setSize(s);
                          }}
                          disabled={outOfStock}
                          aria-pressed={size === s}
                          title={outOfStock ? (color ? `Agotado en ${color}` : "Agotado") : undefined}
                          aria-label={outOfStock ? `Talla ${s} — Agotado` : undefined}
                          className={cn(
                            "min-w-7 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                            outOfStock
                              ? "cursor-not-allowed border-line text-muted/50 line-through"
                              : size === s
                                ? "border-espresso bg-espresso text-bone"
                                : "border-line hover:border-espresso",
                          )}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                )}
                {!unavailable && soldOutSizes.length > 0 && (
                  <p className="mt-1.5 text-[11px] font-medium text-clay-deep">
                    Agotado: {soldOutSizes.join(", ")}
                  </p>
                )}

                <button
                  onClick={confirmQuickAdd}
                  className={cn(
                    "mt-2.5 w-full rounded-full py-2 text-[12px] font-semibold transition-colors",
                    unavailable || (color && size && stockFor(color, size) <= 0) || allInCart
                      ? "cursor-not-allowed bg-line text-muted"
                      : "bg-espresso text-bone hover:bg-clay",
                  )}
                >
                  {productSoldOut
                    ? "Agotado"
                    : colorSoldOut
                      ? "Agotado en este color"
                      : color && size && stockFor(color, size) <= 0
                    ? "Agotado en esta combinación"
                    : allInCart
                      ? "Ya tienes todas las disponibles"
                      : "Agregar al carrito"}
                </button>
              </div>
            ) : (
              <button
                onClick={openQuickAdd}
                className="w-full rounded-full bg-sand/95 py-3 text-[13px] font-semibold backdrop-blur transition-colors hover:bg-espresso hover:text-bone"
              >
                Añadir rápido
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start justify-between gap-3 pt-3">
          <div className="min-w-0">
            <h3 className="truncate font-medium leading-tight">
              {product.name}
            </h3>
            {/* data-nosnippet (tarea 142): el texto completo de la descripción
                está en el HTML aunque se vea cortado a una línea, y Google lo
                usaba como fragmento del resultado de la marca. */}
            <p className="mt-0.5 line-clamp-1 text-[13px] text-muted" data-nosnippet="">
              {product.description}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="font-medium">{formatPrice(product.price)}</span>
            {product.compareAt && (
              <span className="ml-1.5 text-[13px] text-muted line-through">
                {formatPrice(product.compareAt)}
              </span>
            )}
          </div>
        </div>
      </Link>
      {/* Colores (tarea 159): puntitos que cambian la foto de la tarjeta como vista
          previa. Van FUERA del enlace al producto (un botón dentro de un enlace
          no es válido) y solo son botones los colores que tienen foto propia y
          cuando hay más de uno; el resto sigue siendo decorativo, con su texto
          equivalente para lector de pantalla. */}
      <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="sr-only">
          Colores disponibles: {product.colors.map((c) => c.name).join(", ")}
        </span>
        {product.colors.map((c) => {
          const soldOut = isColorSoldOut(product, c.name);
          const label = soldOut ? `${c.name} — Agotado` : c.name;
          const canPreview = product.colors.length > 1 && Boolean(product.colorImages?.[c.name]);
          if (!canPreview) {
            return (
              <span
                key={c.name}
                title={c.name}
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border border-line"
                style={{ background: c.hex }}
              />
            );
          }
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => selectColor(c.name)}
              onMouseEnter={() => preloadColor(c.name)}
              onFocus={() => preloadColor(c.name)}
              title={label}
              aria-label={`Ver ${label}`}
              aria-pressed={previewColor === c.name}
              className={cn(
                // El ::before agranda el área táctil sin mover el diseño.
                "relative h-3.5 w-3.5 cursor-pointer rounded-full border transition-transform before:absolute before:-inset-1.5 before:content-['']",
                previewColor === c.name
                  ? "ring-2 ring-espresso ring-offset-2 ring-offset-sand"
                  : "border-line hover:scale-110",
                soldOut && "opacity-60",
              )}
              style={{ background: c.hex }}
            />
          );
        })}
        {/* Nombre del color elegido (tarea 159). `leading-[14px]` = alto del
            puntito, para que al aparecer no mueva nada. */}
        {previewColor && product.colorImages?.[previewColor] && (
          <span className="ml-1 text-[12px] leading-[14px] text-muted" aria-hidden="true">
            {previewColor}
            {isColorSoldOut(product, previewColor) && " · Agotado"}
          </span>
        )}
        {/* Precio de la promoción de temporada (tarea 148) en esta fila y no en
            la del precio: ahí le quitaba espacio al nombre del producto. */}
        {product.promoPreviewPrice !== undefined && (
          <Link
            to={`/producto/${product.slug}`}
            tabIndex={-1}
            className="ml-auto text-[13px] font-semibold text-clay"
          >
            {PROMO.name}: {formatPrice(product.promoPreviewPrice)}
          </Link>
        )}
        {product.onPromo && (
          <Link
            to={`/producto/${product.slug}`}
            tabIndex={-1}
            className="ml-auto text-[13px] font-semibold text-clay"
          >
            Precio {PROMO.name}
          </Link>
        )}
      </div>
    </article>
  );
}
