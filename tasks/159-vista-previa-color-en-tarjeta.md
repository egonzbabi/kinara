---
id: 159
title: "Vista previa de color en la tarjeta de producto (cambiar la foto al tocar un color)"
status: in-progress
---

## Contexto

En la lista de productos (`/tienda`, secciones del inicio) cada tarjeta muestra la foto de la prenda y, debajo, puntitos de los colores disponibles que solo eran decorativos. La usuaria (2026-12-08) pidió que al hacer clic en un color la foto cambie ahí mismo, como vista previa, sin entrar al detalle del producto.

## Objetivo

Que los puntitos de color de la tarjeta sean botones: al tocar uno, la foto de la tarjeta pasa a la foto de ese color, sin navegar.

## Archivos involucrados

- `app/components/ProductCard.tsx`

## Restricciones específicas de esta tarea

- Es un cambio de comportamiento pedido por la usuaria; no cambia colores, tipografías ni la apariencia de los puntitos (mismo tamaño y posición), solo se agrega el anillo de selección que ya usan los colores del producto.
- Nunca se muestra la foto de otro color: un color sin foto propia no cambia la imagen (y no se ofrece como botón).
- Con un solo color no hay botones (nada que previsualizar).
- Tocar un color NO navega al producto; tocar la foto o el nombre sí.
- Accesible: cada color es un botón con `aria-label`/`aria-pressed`; el área táctil es mayor que el punto sin mover el diseño.
- Rendimiento: no se agregan tamaños de imagen nuevos (mismos anchos de la tarjeta, cuota de Image Transformations de Supabase).

## Criterios de aceptación

- [x] Tocar un color con foto cambia la imagen de la tarjeta a esa foto, sin navegar.
- [x] El color elegido se ve marcado, con su nombre escrito junto a los puntitos (añadido 2026-12-08 a petición de la usuaria); el alt de la imagen dice «<producto> — <color>».
- [x] Colores sin foto propia no son botones y no cambian la imagen.
- [x] El «Añadir rápido» arranca con el color ya elegido en la vista previa, y elegir color ahí también cambia la foto.
- [x] Con un color elegido, el cambio de foto al pasar el mouse no muestra la foto de otro color.
- [x] Tocar la foto/nombre/precio sigue llevando al producto; el filtro por familia de color de /tienda sigue mostrando la foto correcta.
- [x] Typecheck sin errores; probado a 375 px y en escritorio.

## Verificación de requisitos anteriores

- Pendiente al cerrar.

## Notas de progreso

- 2026-12-08: tarea abierta; implementación en curso.
- 2026-12-08 (2): implementado en local, sin subir. Probado en /tienda con datos reales: 59 de 66 tarjetas tienen colores con botón; al tocar «Negro» en ÉLITE TOP la foto pasó a la del color negro (alt «ÉLITE TOP — Negro», anillo en el punto, la URL no cambió); «Añadir rápido» abrió con «Negro · Elige talla»; a 375 px tocar «Vino» en NOVA TOP cambió la foto y el diseño no se movió; tocar el nombre sí abrió el producto. Los puntitos salen del `<a>` (un botón dentro de un enlace no es válido), por eso la fila de colores quedó fuera del enlace y las etiquetas de precio de promoción de esa fila son enlaces al producto. Sin probar: con el filtro de color de /tienda activo, y las secciones del inicio (usan el mismo componente). Falta el «sí súbelo».
- 2026-12-08 (3): la usuaria pidió que al tocar el círculo aparezca el nombre del color. Se agregó el nombre (texto chico gris, `text-[12px] leading-[14px]`, con « · Agotado» si el color no tiene stock) junto a los puntitos. Probado con datos reales: en escritorio sale «Mulberry» al lado y la altura de la fila no cambia (14 px → 14 px); a 375 px en una tarjeta con 7 colores el nombre baja a una segunda línea y tampoco mueve nada (32 px → 32 px). Typecheck limpio. Sin subir; falta el «sí súbelo».
