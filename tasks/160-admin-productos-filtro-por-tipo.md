---
id: 160
title: "Admin → Productos: filtrar y mostrar por tipo en lugar de por categoría"
status: in-progress
---

## Contexto

En Admin → Productos la lista tenía un filtro «Todas las categorías» (mujer / hombre / accesorios) y una columna «Categoría». La usuaria (2026-12-09) pidió que en lugar de seleccionar por categoría sea por **tipo** (Top, Bottom, Chaqueta, Enterizo, Set, Vestido…, el campo `kind` del producto, el mismo que usa la tienda en `/tienda?tipo=`). Aclaró (respuesta a la pregunta) que el cambio es en la **lista de productos**, no en el formulario de editar.

## Objetivo

Que el filtro y la columna de la lista de productos del admin usen el tipo.

## Archivos involucrados

- `app/routes/admin.productos.tsx` (filtro + columna)
- `app/lib/admin-catalog.server.ts` (la lista incluye `kind`)

## Restricciones específicas de esta tarea

- Solo cambia la lista del admin; no cambia cómo se guarda un producto, ni el formulario Editar/Nuevo (la categoría sigue existiendo en los datos y en la tienda).
- Sin cambios visuales fuera de los textos del filtro/columna.

## Criterios de aceptación

- [ ] El filtro dice «Todos los tipos» y lista los tipos que existen en los productos (ordenados), y filtra correctamente.
- [ ] La columna dice «Tipo» y muestra el tipo de cada producto.
- [ ] La búsqueda por nombre/SKU sigue funcionando combinada con el filtro.
- [x] Typecheck sin errores. (Pantalla del admin sin probar en navegador: pide contraseña y no la puedo ingresar; la usuaria la prueba con su sesión local.)

## Verificación de requisitos anteriores

- Pendiente al cerrar.

## Notas de progreso

- 2026-12-09: tarea abierta; implementación en curso.
- 2026-12-09: implementado en local, sin subir. `listAdminProducts` ahora devuelve `kind`; la lista filtra por tipo («Todos los tipos» + los tipos existentes, ordenados) y la columna es «Tipo». En la base hay 15 tipos distintos (Bottom 15, Set 12, Top 10, Chaqueta 7, Enterizo 6, Guantes 5, y varios accesorios con 1–2 productos: Accesorio, Banda, Muñequera, Ligas, Barra, Bolsa, Brick, Polainas, Vestido 1). Falta que la usuaria lo vea en /admin/productos local y diga «sí súbelo».
