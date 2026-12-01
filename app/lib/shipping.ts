// Fallback si Skydropx no devuelve ninguna tarifa (caída del servicio, dirección
// no cotizable, etc.) — sin esto el checkout se bloquearía por completo.
// El pedido guarda el total cobrado, así que cambiar esta constante solo afecta pedidos nuevos.
export const SHIPPING_FEE_MXN = 150;

// Red de seguridad: descarta cualquier tarifa de Skydropx por debajo de este
// mínimo. Ninguna paquetería real cobra menos que esto — una tarifa así de baja
// es un dato mal configurado del lado del proveedor (ver caso PuntoPost $1.19),
// no una tarifa real que debamos ofrecerle al cliente.
export const MIN_SHIPPING_RATE_MXN = 50;

// Estimado automático de peso por prenda (decisión del usuario: no agregar un
// campo de peso real a `products`). Caja estándar única para toda prenda.
export const ESTIMATED_ITEM_WEIGHT_KG = 0.3;
export const PACKAGING_WEIGHT_KG = 0.2;
export const PARCEL_DIMENSIONS_CM = { height: 10, width: 25, length: 35 };

export function estimateParcel(totalQty: number) {
  const weight = Math.max(0.5, totalQty * ESTIMATED_ITEM_WEIGHT_KG + PACKAGING_WEIGHT_KG);
  return { weight: Math.round(weight * 100) / 100, ...PARCEL_DIMENSIONS_CM };
}

// Envío gratis (tarea 157): a partir de este monto en productos —ya con el
// descuento de promoción o código aplicado, sin contar el envío— la opción de
// envío más barata queda en $0. Si la clienta elige otra más cara, paga solo la
// diferencia contra la más barata. La guía se sigue comprando normal en Skydropx.
export const FREE_SHIPPING_MIN_MXN = 1500;

/** `productsTotal` = lo que paga por los productos, ya con descuentos y sin envío. */
export function qualifiesForFreeShipping(productsTotal: number): boolean {
  // Se compara en centavos enteros para no depender de decimales de punto flotante.
  return Math.round(productsTotal * 100) >= FREE_SHIPPING_MIN_MXN * 100;
}

/** Costo de envío de una tarifa una vez aplicada la regla de envío gratis.
 * `cheapest` es la tarifa más barata entre todas las cotizadas. */
export function shippingFeeWithFreeShipping(
  rateTotal: number,
  cheapest: number,
  qualifies: boolean,
): number {
  if (!qualifies) return rateTotal;
  return Math.max(0, Math.round((rateTotal - cheapest) * 100) / 100);
}

/** Aplica la regla a una lista de tarifas (cada una con su `total`). */
export function applyFreeShipping<T extends { total: number }>(rates: T[], qualifies: boolean): T[] {
  if (!qualifies || rates.length === 0) return rates;
  const cheapest = Math.min(...rates.map((r) => r.total));
  return rates.map((r) => ({
    ...r,
    total: shippingFeeWithFreeShipping(r.total, cheapest, true),
  }));
}
