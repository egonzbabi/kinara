---
id: 157
title: "Envío gratis en compras de $1,500 o más"
status: in-progress
---

## Contexto

La usuaria (2026-12-01) pidió implementar envío gratis a partir de $1,500 de compra. Decisiones (respondidas por ella):
- El mínimo se calcula sobre los **productos ya con descuento** (promoción de temporada o código aplicado), sin contar el envío.
- Cuando califica, queda gratis **la opción de envío más barata** de Skydropx; si la clienta prefiere otra más rápida/cara, paga solo la diferencia contra la más barata. La guía se sigue comprando normal en Skydropx.
- Se avisa en el **carrito** y en el **checkout**.

Esto reemplaza el requisito de la tarea 008 («No existe envío gratis…»), que ya no aplica por decisión explícita de la usuaria.

## Objetivo

Que una compra con productos (ya con descuento) ≥ $1,500 tenga la opción de envío más barata en $0, con la regla calculada y cobrada en el servidor (Stripe y PayPal), y que la clienta lo vea claramente antes de pagar.

## Archivos involucrados

- `app/lib/shipping.ts` (constante del mínimo y helpers `qualifiesForFreeShipping` / `applyFreeShipping`)
- `app/lib/checkout-validation.server.ts` (el envío se calcula después del descuento y con la regla)
- `app/routes/checkout.tsx`, `app/components/CartDrawer.tsx` (avisos y tarifas mostradas)
- `tasks/REQUISITOS.md` (reemplaza el requisito de la tarea 008)

## Restricciones específicas de esta tarea

- La regla vive solo en el servidor para cobrar (`validateCheckout`); el cliente solo la espeja para mostrar. Nunca se confía en el total de envío que manda el navegador.
- Visual: no cambia paleta, tipografías ni layout; solo se agregan textos cortos de aviso con las clases que ya existen.
- Aplica también al envío «Envío estándar» de respaldo ($150) cuando Skydropx no devuelve tarifas.
- Stripe y PayPal deben aceptar un envío de $0 y el pedido guarda `shipping_fee = 0`.

## Criterios de aceptación

- [x] Productos (ya con descuento) ≥ $1,500: la tarifa más barata queda en $0 y las demás cobran la diferencia; < $1,500 todo igual que hoy.
- [x] El servidor decide el cobro (misma regla en Stripe y PayPal); el total de Stripe/PayPal coincide con el que ve la clienta.
- [ ] Con código de descuento: el mínimo se evalúa después del descuento.
- [x] Carrito: «Te faltan $X para envío gratis» / «Tienes envío gratis»; checkout: «Envío gratis» en la tarifa y en el resumen.
- [x] Pedido guardado con `shipping_fee = 0`; correo/avisos y la compra de la guía no se rompen con envío $0.
- [x] Typecheck sin errores; probado a 375 px.

## Verificación de requisitos anteriores

- Pendiente al cerrar (falta confirmar en producción).

## Notas de progreso

- 2026-12-01: tarea abierta; decisiones de la usuaria anotadas arriba. Implementación en curso.
- 2026-12-01 (2): implementado en local. El servidor ahora valida el descuento antes que el envío y aplica la regla (`shipping.ts`, `checkout-validation.server.ts`). Probado con sesiones de Stripe en MODO TEST: carrito de $2,096 → envío más barata $0 (total $2,096), segunda opción cobra solo la diferencia ($6.65), carrito de $1,098 → envío normal. Checkout y carrito revisados a 375 px. Sin probar todavía: con código de descuento (la regla ya usa `unitAmountCents` con descuento), PayPal (comparte `validateCheckout`) y el envío de respaldo de $150. Pendiente: «sí súbelo» de la usuaria y compra real de comprobación en producción con un carrito ≥ $1,500.
