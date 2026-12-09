# Flujo de tareas

Cada modificación al sitio se define como un archivo `NNN-nombre-corto.md` en esta carpeta (ej. `002-rediseno-hero.md`). Esto le da a cada tarea su propio contexto aislado, en vez de pedir cambios sueltos por chat.

## Orden de lectura obligatorio antes de ejecutar una tarea

1. [`../CLAUDE.md`](../CLAUDE.md) — reglas generales del proyecto (siempre aplican).
2. Este archivo — el formato y las convenciones de tareas.
3. [`REQUISITOS.md`](REQUISITOS.md) — checklist acumulado de todo lo que ya exigieron tareas anteriores.
4. El archivo de la tarea específica (`NNN-nombre.md`) — contexto, alcance y criterios de aceptación de ESA tarea.

Si una tarea entra en conflicto con `CLAUDE.md`, ganan las reglas de `CLAUDE.md` salvo que la tarea diga explícitamente que las reemplaza para ese caso puntual.

## Verificación contra requisitos anteriores (obligatorio)

Ninguna tarea se marca `done` solo por cumplir sus propios criterios de aceptación. Antes de cerrarla:

1. Revisar cada punto ya marcado en [`REQUISITOS.md`](REQUISITOS.md) y confirmar que el cambio no lo rompe (ej. si una tarea anterior exigió "LCP < 2.5s" o "todas las imágenes con alt", la tarea actual no puede regresar eso).
2. Si algo se rompió, arreglarlo antes de cerrar la tarea — no se abre una tarea nueva para arreglar una regresión introducida en la misma sesión.
3. Si esta tarea introduce un requisito nuevo que debe sobrevivir a futuro (un estándar, no un detalle puntual), agregarlo a `REQUISITOS.md` en la categoría correspondiente con `(origen: tarea NNN)`.
4. Dejar constancia en la tarea (sección "Verificación de requisitos anteriores") de qué se revisó y el resultado.

## Crear una tarea nueva

1. Copia [`_TEMPLATE.md`](_TEMPLATE.md) a `NNN-nombre-corto.md` (siguiente número disponible).
2. Rellena todas las secciones. Sé específico en "Criterios de aceptación" — son lo que determina si la tarea está terminada.
3. Marca `status: pending`.

## Estados

- `pending` — definida, no iniciada.
- `in-progress` — se está trabajando.
- `done` — cumple todos los criterios de aceptación y fue probada.

## Archivos de este sistema

- [`REQUISITOS.md`](REQUISITOS.md) — checklist acumulado, vivo, de todo lo que ya se exigió y no se puede romper.
- `_TEMPLATE.md` — plantilla para tareas nuevas.

## Índice de tareas

| # | Archivo | Estado | Descripción |
|---|---------|--------|-------------|
| 001 | [001-ejemplo.md](001-ejemplo.md) | ejemplo | Tarea de muestra — bórrala cuando ya no la necesites de referencia |
| 002 | [002-performance-core-web-vitals.md](002-performance-core-web-vitals.md) | done | Performance y Core Web Vitals |
| 003 | [003-seo-tecnico.md](003-seo-tecnico.md) | done | SEO técnico (metadatos, canonical, Open Graph, JSON-LD Organization/Product, sitemap.xml, robots.txt) |
| 004 | [004-google-analytics.md](004-google-analytics.md) | done | Google Analytics 4 con Consent Mode + eventos de e-commerce (view_item, add_to_cart, begin_checkout, purchase) |
| 005 | [005-ui-ux-accesibilidad.md](005-ui-ux-accesibilidad.md) | done | Auditoría de UI/UX y accesibilidad (WCAG AA) — Lighthouse 100/100 |
| 006 | [006-supabase-productos.md](006-supabase-productos.md) | done | Migrar catálogo e imágenes a Supabase |
| 007 | [007-stripe-checkout.md](007-stripe-checkout.md) | done | Cobros con Stripe Checkout Sessions hospedado, modo test |
| 008 | [008-copy-envios-pesos.md](008-copy-envios-pesos.md) | done | Actualizar copy de envíos/devoluciones a pesos mexicanos |
| 009 | [009-fotos-por-color.md](009-fotos-por-color.md) | done | Fotos reales por color de producto desde el catálogo del proveedor (5 productos) |
| 010 | [010-fotos-por-color-restante.md](010-fotos-por-color-restante.md) | done | Fotos por color restantes — 8 productos más con foto real por color |
| 011 | [011-fotos-lulu-top.md](011-fotos-lulu-top.md) | done | Fotos por color de LULU TOP (080924 y 2315), omitido de tareas 009/010 |
| 012 | [012-ajustar-color-hex-swatch.md](012-ajustar-color-hex-swatch.md) | done | Ajustar `color_hex` de 62 colores para que el swatch coincida con la foto real |
| 013 | [013-galeria-miniaturas-por-color.md](013-galeria-miniaturas-por-color.md) | done | Miniaturas de la galería del detalle de producto muestran la foto de cada color |
| 014 | [014-boton-volver-detalle.md](014-boton-volver-detalle.md) | done | Botón "Volver" en el detalle de producto regresa a la tienda con filtros y scroll intactos |
| 015 | [015-panel-admin-productos.md](015-panel-admin-productos.md) | done | Panel de administración de productos (login + CRUD) |
| 016 | [016-modelo-id-regenerado.md](016-modelo-id-regenerado.md) | done | Campo `modelo` por color/talla + regenerar `products.id` |
| 017 | [017-skydropx-envios.md](017-skydropx-envios.md) | done | Integración de Skydropx para cotización real de envíos |
| 018 | [018-catalogo-parte-2.md](018-catalogo-parte-2.md) | in-progress | Catálogo parte 2 — 21 productos nuevos + completar YUCA BRA |
| 019 | [019-fotos-multiples-color.md](019-fotos-multiples-color.md) | done | Múltiples fotos por color + carrusel en la página de producto |
| 020 | [020-badge-oferta.md](020-badge-oferta.md) | done | Agregar "Oferta" como opción de destacar producto |
| 021 | [021-menu-tipos-producto.md](021-menu-tipos-producto.md) | done | Menú principal: quitar Hombre, reemplazar Mujer por tipos de producto |
| 022 | [022-tienda-colores-home.md](022-tienda-colores-home.md) | done | Limpieza de /tienda, colores exactos, quitar Hombre, rediseño de home |
| 023 | [023-header-logo-menu-banner.md](023-header-logo-menu-banner.md) | done | Header: menú principal debajo del logo KINARA, logo más grande, banner más lento |
| 024 | [024-hero-collage-copy.md](024-hero-collage-copy.md) | done | Hero de home: collage de 4 fotos + nuevo copy del título |
| 025 | [025-hero-carrusel.md](025-hero-carrusel.md) | done | Hero de home: collage → carrusel automático + "universo" a "mundo" |
| 026 | [026-hero-crop-ropa.md](026-hero-crop-ropa.md) | done | Hero: corregir encuadre para que se vea la ropa deportiva, no solo el torso |
| 027 | [027-admin-pedidos-detalle.md](027-admin-pedidos-detalle.md) | done | Admin/Pedidos: mostrar toda la info de la tienda + de Skydropx por pedido |
| 028 | [028-modelo-y-guia-skydropx.md](028-modelo-y-guia-skydropx.md) | done | Admin/Pedidos: modelo en productos + compra real de guía con Skydropx (número de rastreo) |
| 029 | [029-validacion-direccion-cp.md](029-validacion-direccion-cp.md) | done | Checkout: validar/autocompletar colonia-municipio-estado contra el código postal |
| 030 | [030-vercel-skydropx-env-vars.md](030-vercel-skydropx-env-vars.md) | done | Fix: faltaban las 11 variables de entorno de Skydropx en Vercel (producción) |
| 031 | [031-seccion-ofertas-home.md](031-seccion-ofertas-home.md) | done | Home: sección de Ofertas antes de Lo nuevo |
| 032 | [032-pagina-contacto.md](032-pagina-contacto.md) | done | Página de Contacto (formulario por email) + link en el menú |
| 033 | [033-admin-mensajes.md](033-admin-mensajes.md) | done | Admin: pantalla /admin/mensajes para ver los mensajes de contacto |
| 034 | [034-familias-de-color.md](034-familias-de-color.md) | done | Filtro de color en /tienda: agrupar por familia + reflejar el color en la foto |
| 035 | [035-aviso-privacidad.md](035-aviso-privacidad.md) | done | Página /aviso-de-privacidad (borrador — pendiente de revisión legal) |
| 036 | [036-hero-transicion-pagina.md](036-hero-transicion-pagina.md) | done | Hero de home: transición de foto tipo "página" + zoom lento (Ken Burns) |
| 037 | [037-correo-confirmacion-pedido.md](037-correo-confirmacion-pedido.md) | done | Correo de confirmación de pedido al cliente (Resend) |
| 038 | [038-slogan-footer.md](038-slogan-footer.md) | done | Slogan de marca siempre visible (header fijo) |
| 039 | [039-modelo-a-sku.md](039-modelo-a-sku.md) | done | Cambiar la etiqueta "Modelo" por "SKU" en el admin |
| 040 | [040-sku-detalle-producto.md](040-sku-detalle-producto.md) | done | Mostrar el SKU en el detalle de producto |
| 041 | [041-footer-tienda-sincronizado.md](041-footer-tienda-sincronizado.md) | done | Footer: columna Tienda con las mismas opciones que el menú |
| 042 | [042-admin-inventario.md](042-admin-inventario.md) | done | Admin: sección de Inventario (tabla con fotos, imprimible y descargable) |
| 043 | [043-inventario-excel-fotos.md](043-inventario-excel-fotos.md) | done | Inventario: descarga en Excel real con fotos y celdas combinadas |
| 044 | [044-inventario-rediseno.md](044-inventario-rediseno.md) | done | Rediseño de /admin/inventario: tarjetas de resumen + agrupado por producto |
| 045 | [045-inventario-valuado-sku.md](045-inventario-valuado-sku.md) | done | Inventario: valuación de stock + SKU original visible y buscable |
| 046 | [046-excel-inventario-merge-filas.md](046-excel-inventario-merge-filas.md) | done | Excel de inventario: reduce alto de fila y combina todas las columnas repetidas |
| 047 | [047-excel-inventario-foto-nombre-original.md](047-excel-inventario-foto-nombre-original.md) | done | Excel de inventario: columna de foto más ancha + columna Nombre original |
| 048 | [048-inventario-quita-tarjeta-sin-stock.md](048-inventario-quita-tarjeta-sin-stock.md) | done | Inventario: quitar la tarjeta "Sin stock" y unificar el color de celdas sin talla |
| 049 | [049-excel-inventario-precio-color-merge.md](049-excel-inventario-precio-color-merge.md) | done | Excel de inventario: mueve Precio junto a Color y combina filas por color |
| 050 | [050-excel-inventario-foto-tamano-fijo.md](050-excel-inventario-foto-tamano-fijo.md) | done | Excel de inventario: fotos de tamaño fijo (ya no se estiran a la celda) |
| 051 | [051-excel-inventario-foto-margen-superior.md](051-excel-inventario-foto-margen-superior.md) | done | Excel de inventario: margen superior en la foto para que no se encime con el producto de arriba |
| 052 | [052-excel-inventario-alinear-titulos-arriba.md](052-excel-inventario-alinear-titulos-arriba.md) | done | Excel de inventario: alinear los títulos arriba, con la foto |
| 053 | [053-excel-inventario-impresion-titulo-anchos.md](053-excel-inventario-impresion-titulo-anchos.md) | done | Excel de inventario: título con fecha/hora, columnas auto-ajustadas, impresión en una página |
| 054 | [054-excel-inventario-rayas-numero-pagina.md](054-excel-inventario-rayas-numero-pagina.md) | done | Excel de inventario: rayas tenues en todos los renglones + número de página en el pie de impresión |
| 055 | [055-excel-inventario-formato-moneda.md](055-excel-inventario-formato-moneda.md) | done | Excel de inventario: Precio y Valor con formato de moneda (2 decimales) |
| 056 | [056-excel-inventario-pagina-sin-total.md](056-excel-inventario-pagina-sin-total.md) | done | Excel de inventario: pie de página solo con "Página X" (sin total, por limitación de Google Sheets) |
| 057 | [057-excel-inventario-fecha-zona-horaria-mexico.md](057-excel-inventario-fecha-zona-horaria-mexico.md) | done | Excel de inventario: fecha usa hora de México, no UTC del servidor (bug de nombre de archivo adelantado un día) |
| 058 | [058-tallas-reducidas-por-producto.md](058-tallas-reducidas-por-producto.md) | done | Leyenda "Tallas reducidas" pasa a ser opción por producto en el admin (default prendida) |
| 059 | [059-admin-productos-volver-a-fila-editada.md](059-admin-productos-volver-a-fila-editada.md) | done | Admin/Productos: al guardar, la lista regresa con scroll y resaltado a la fila del producto editado |
| 060 | [060-inventario-imprimir-pdf-fijo.md](060-inventario-imprimir-pdf-fijo.md) | done | Inventario: "Imprimir" genera un PDF real y fijo (landscape, rayas, font grande, sin cortar fotos entre páginas) |
| 061 | [061-politica-cambios-y-devoluciones.md](061-politica-cambios-y-devoluciones.md) | done | Página de Política de Cambios y Devoluciones + enlazar todos los mensajes de "no hay devoluciones" |
| 062 | [062-aviso-de-privacidad-actualizado.md](062-aviso-de-privacidad-actualizado.md) | done | Aviso de Privacidad: reemplazo por el texto real del usuario (razón social, domicilio, marketing) |
| 063 | [063-politica-de-envios.md](063-politica-de-envios.md) | done | Página de Política de Envíos + conectar el link "Envíos y entregas" del footer |
| 064 | [064-movimientos-de-inventario.md](064-movimientos-de-inventario.md) | done | Entradas y salidas de inventario (registro con fecha/concepto que ajusta el stock) |
| 065 | [065-admin-productos-columna-sku.md](065-admin-productos-columna-sku.md) | done | Admin/Productos: agregar columna SKU a la lista + buscar por SKU |
| 066 | [066-movimientos-sku-usuario-fecha-real.md](066-movimientos-sku-usuario-fecha-real.md) | done | Movimientos de inventario: selección por SKU (con nombre original/actual), fecha real de registro y usuario |
| 067 | [067-fix-sku-no-se-guarda-al-cambiarlo.md](067-fix-sku-no-se-guarda-al-cambiarlo.md) | done | Fix: al cambiar un SKU existente en el admin, el auto-llenado lo revertía |
| 068 | [068-fix-scroll-fila-editada-no-funcionaba.md](068-fix-scroll-fila-editada-no-funcionaba.md) | done | Fix: al guardar un producto, la lista no regresaba a esa fila (2 causas: #hash ignorado por ScrollRestoration, y el setSearchParams posterior sin preventScrollReset) |
| 069 | [069-ofertas-completas-y-etiqueta-correcta.md](069-ofertas-completas-y-etiqueta-correcta.md) | done | Home/Ofertas: mostrar todos los productos en oferta, siempre con la etiqueta "Oferta" |
| 070 | [070-descuento-de-bienvenida-registro.md](070-descuento-de-bienvenida-registro.md) | done | 10% de descuento en la primera compra al dejar el correo (mínimo $799) |
| 071 | [071-admin-productos-nombre-original.md](071-admin-productos-nombre-original.md) | done | Admin/Productos: mostrar el nombre original (slug/URL) debajo del nombre actual |
| 072 | [072-fix-formatprice-sin-decimales.md](072-fix-formatprice-sin-decimales.md) | done | Fix: formatPrice no mostraba siempre 2 decimales (854.1 en vez de 854.10) |
| 073 | [073-reintento-correos-resend.md](073-reintento-correos-resend.md) | done | Reintento automático (1 vez) al enviar correos con Resend, para no perder el correo si falla la primera vez |
| 074 | [074-fix-carrusel-fotos-extra-color.md](074-fix-carrusel-fotos-extra-color.md) | done | Fix: el carrusel de fotos extra del color no aparecía hasta hacer clic explícito en el color |
| 075 | [075-conteo-fisico-inventario.md](075-conteo-fisico-inventario.md) | done | Conteo físico de inventario: capturar el conteo en papel y comparar contra el sistema |
| 076 | [076-fix-guardar-talla-sin-existencias.md](076-fix-guardar-talla-sin-existencias.md) | done | Fix: no se podía dar de alta un color/talla con 0 existencias (se perdía en silencio al guardar) |
| 077 | [077-checkbox-existe-sin-stock.md](077-checkbox-existe-sin-stock.md) | done | Checkbox "Existe sin stock" — dar de alta talla en 0 sin escribir el SKU a mano |
| 078 | [078-bloquear-existencias-fuera-de-movimientos.md](078-bloquear-existencias-fuera-de-movimientos.md) | done | Bloquea el stock al editar un producto — solo se cambia desde Movimientos |
| 079 | [079-carga-inicial-como-movimiento.md](079-carga-inicial-como-movimiento.md) | done | El stock inicial de un producto nuevo también queda registrado en Movimientos |
| 080 | [080-descargar-diferencias-conteo-excel.md](080-descargar-diferencias-conteo-excel.md) | done | Botón para descargar en Excel las diferencias del conteo físico vs el sistema |
| 081 | [081-talla-unica-accesorios.md](081-talla-unica-accesorios.md) | done | Talla "Única" para accesorios (productos sin S/M/L/XL) |
| 082 | [082-talla-unica-checkbox-independiente.md](082-talla-unica-checkbox-independiente.md) | done | Talla única: checkbox independiente de la categoría (guantes sí tienen talla) |
| 083 | [083-ofertas-en-menu-principal.md](083-ofertas-en-menu-principal.md) | done | Enlace "Ofertas" en el menú principal, filtra /tienda por isOnSale |
| 084 | [084-folio-movimientos-inventario.md](084-folio-movimientos-inventario.md) | done | Número de referencia (folio) secuencial en cada movimiento de inventario |
| 085 | [085-permitir-stock-inicial-color-nuevo.md](085-permitir-stock-inicial-color-nuevo.md) | done | Permite cargar stock real al agregar un color/talla nueva a un producto existente |
| 086 | [086-galeria-elegir-foto-de-color.md](086-galeria-elegir-foto-de-color.md) | done | Galería genérica: elegir una foto ya subida a un color, sin volver a subirla |
| 087 | [087-video-hero-principal.md](087-video-hero-principal.md) | done | El hero de home es un solo video, centrado, sin carrusel de fotos |
| 088 | [088-hero-video-completo-y-optimizado.md](088-hero-video-completo-y-optimizado.md) | done | Hero: video completo (sin recortar ropa) + optimizado para carga rápida |
| 089 | [089-hero-video-rediseno-tarjeta-flotante.md](089-hero-video-rediseno-tarjeta-flotante.md) | done | Rediseño del hero: video como tarjeta flotante sobre fondo ambiental, sin barras de color |
| 090 | [090-hero-critica-profesional-y-mejoras.md](090-hero-critica-profesional-y-mejoras.md) | done | Hero: crítica profesional del rediseño (089) — respeto a `prefers-reduced-motion`, color grading de marca, entrada animada y micro-interacción del CTA |
| 091 | [091-hero-tarjeta-video-mas-ancha.md](091-hero-tarjeta-video-mas-ancha.md) | done | Hero: tarjeta de video más grande y con proporción menos vertical (cuerpo completo, sin recorte) |
| 092 | [092-hero-video-formato-cuadrado.md](092-hero-video-formato-cuadrado.md) | done | Hero: el archivo de video pasa a formato cuadrado (recortado, sin fondo blanco de sobra) |
| 093 | [093-hero-copy-y-posicion-texto.md](093-hero-copy-y-posicion-texto.md) | done | Hero: nuevo copy ("El mundo de las mujeres"), se quita el párrafo de tejidos y el texto sube de posición |
| 094 | [094-hero-fuente-acento-syne.md](094-hero-fuente-acento-syne.md) | done | Hero: fuente de acento (Syne) para la frase grande, "El mundo de las mujeres" pasa a texto secundario más chico |
| 095 | [095-hero-corazon-y-comparativo-fuente.md](095-hero-corazon-y-comparativo-fuente.md) | done | Hero: corazón rojo al final de "El mundo de las mujeres" + comparativo de fuentes itálicas (se mantiene Fraunces) |
| 096 | [096-hero-corazon-grande-y-bodoni-moda.md](096-hero-corazon-grande-y-bodoni-moda.md) | done | Hero: corazón más grande + fuente sofisticada (Bodoni Moda) para la frase grande, reemplaza a Syne |
| 097 | [097-admin-reordenar-fotos-visible.md](097-admin-reordenar-fotos-visible.md) | done | Admin/Productos: controles de reordenar fotos ya subidas, visibles y con mejor tamaño de clic |
| 098 | [098-shooting-fotos-producto-masivo.md](098-shooting-fotos-producto-masivo.md) | done | Catálogo: subida masiva de fotos del shooting profesional (reemplazo por color, ~30 productos) |
| 099 | [099-hero-video-collage-10-fotos.md](099-hero-video-collage-10-fotos.md) | done | Hero: video actualizado a un collage de 10 fotos con Ken Burns y transiciones cruzadas |
| 100 | [100-hero-performance-lcp.md](100-hero-performance-lcp.md) | done | Performance: auditoría Lighthouse y corrección del LCP del hero (video de fondo → imagen estática + recompresión) |
| 101 | [101-fotos-reales-home-y-limpieza.md](101-fotos-reales-home-y-limpieza.md) | done | Home: fotos reales del shooting en tiles de categoría, fix de fotos rotas del lookbook (desactivado por ahora) y limpieza de preload muerto |
| 102 | [102-accesibilidad-auditoria.md](102-accesibilidad-auditoria.md) | done | Accesibilidad: hallazgos de la auditoría de performance (aria-hidden con foco, salto de heading, aria-label del carrito, contraste) |
| 103 | [103-editorial-foto-real-sin-unsplash.md](103-editorial-foto-real-sin-unsplash.md) | done | Home: última foto de stock de Unsplash reemplazada por foto real del shooting (EditorialSplit), `PHOTO`/`img()` eliminados |
| 104 | [104-hero-poster-webp-y-preload.md](104-hero-poster-webp-y-preload.md) | done | Performance: el poster del hero seguía sin pasar por `productImage()` — LCP seguía fallando tras la tarea 100 |
| 106 | [106-editorial-copy-diversidad-comunidad.md](106-editorial-copy-diversidad-comunidad.md) | done | Home: nuevo copy de "Nuestra filosofía" (diversidad, mujeres, urbano, comunidad KINARA) |
| 107 | [107-tienda-orden-ropa-antes-accesorios.md](107-tienda-orden-ropa-antes-accesorios.md) | done | Tienda: orden por defecto — toda la ropa agrupada por tipo, accesorios al final |
| 108 | [108-fix-logout-falso-editar-producto.md](108-fix-logout-falso-editar-producto.md) | done | Fix: cerraba la sesión de admin ante un error transitorio de red/DB, no solo cuando el acceso era revocado de verdad |
| 109 | [109-admin-drag-and-drop-fotos.md](109-admin-drag-and-drop-fotos.md) | done | Admin/Productos: arrastrar y soltar para reordenar fotos (sin borrar y volver a subir) |
| 110 | [110-home-banner-descuento-arriba.md](110-home-banner-descuento-arriba.md) | done | Home: banner de 10% de descuento (registro) justo debajo del hero |
| 111 | [111-banner-descuento-rebote.md](111-banner-descuento-rebote.md) | done | Home: el banner de descuento llama la atención (rebote de entrada + flecha animada) |
| 112 | [112-buscador-header.md](112-buscador-header.md) | done | Buscador funcional en el menú (antes era un botón muerto) |
| 113 | [113-footer-quitar-links-falsos.md](113-footer-quitar-links-falsos.md) | done | Footer: quitar links que no llevan a nada real (Marca, Guía de tallas, Términos, Cookies) |
| 114 | [114-hero-video-mas-chico-copy-kinara.md](114-hero-video-mas-chico-copy-kinara.md) | done | Home: video del hero un poco más chico + KINARA antes de la última frase |
| 115 | [115-hero-rediseno-full-bleed.md](115-hero-rediseno-full-bleed.md) | done | Home: rediseño del hero a full-bleed con un solo titular (inspirado en Lululemon/Vuori/Gymshark/Alo) |
| 116 | [116-hero-zoom-kenburns-y-calidad-video.md](116-hero-zoom-kenburns-y-calidad-video.md) | done | Home: zoom Ken Burns continuo en el video del hero + mejora de calidad del video |
| 117 | [117-hero-zoom-desde-foto-completa.md](117-hero-zoom-desde-foto-completa.md) | done | Home: el zoom del hero arranca desde la foto completa (sin recortar), no desde el recorte de cover |
| 118 | [118-hero-video-nuevo-14-fotos.md](118-hero-video-nuevo-14-fotos.md) | done | Home: nuevo video del hero armado con 14 fotos reales del shooting |
| 119 | [119-fix-subida-fotos-limite-vercel.md](119-fix-subida-fotos-limite-vercel.md) | done | Fix: subir foto de producto tronaba por el límite de 4.5MB de Vercel |
| 120 | [120-quitar-cara-jacket-fit.md](120-quitar-cara-jacket-fit.md) | done | JACKET FIT: quitar la cara de las fotos (modelo de stock, no es de la marca) |
| 121 | [121-galeria-carrusel-izquierda-fotos-color.md](121-galeria-carrusel-izquierda-fotos-color.md) | done | Detalle de producto: el carrusel de fotos extra del color pasa a la izquierda, en vez de debajo de la foto |
| 122 | [122-seccion-proximamente.md](122-seccion-proximamente.md) | done | Nueva sección "Próximamente" en el home con 10 prendas nuevas |
| 123 | [123-admin-reordenar-colores.md](123-admin-reordenar-colores.md) | in-progress | Admin/Productos: reordenar los colores de un producto |
| 124 | [124-buscar-movimientos-por-sku-o-nombre.md](124-buscar-movimientos-por-sku-o-nombre.md) | in-progress | Movimientos de inventario: buscar por SKU o nombre en el historial |
| 125 | [125-fix-foto-rota-chaqueta-encuentra-lo-tuyo.md](125-fix-foto-rota-chaqueta-encuentra-lo-tuyo.md) | done | Fix: foto rota de Chaqueta en "Encuentra lo tuyo" |
| 126 | [126-fix-carrusel-izquierda-no-scrolleaba.md](126-fix-carrusel-izquierda-no-scrolleaba.md) | done | Fix: el carrusel de fotos a la izquierda no hacía scroll con muchas fotos |
| 127 | [127-menu-tipos-dinamico.md](127-menu-tipos-dinamico.md) | done | Menú y footer: los tipos de ropa salen del catálogo real, no de una lista fija |
| 128 | [128-nuevo-video-hero.md](128-nuevo-video-hero.md) | done | Home: reemplazar el video del hero (mujer jugando tenis) |
| 129 | [129-editorial-carrusel-fotos-grupo.md](129-editorial-carrusel-fotos-grupo.md) | done | Home: "Nuestra filosofía" ahora muestra un carrusel de 9 fotos reales de grupo, en orden aleatorio |
| 130 | [130-segundo-reemplazo-video-hero.md](130-segundo-reemplazo-video-hero.md) | done | Home: segundo reemplazo del video del hero + fix de imagen OG desactualizada |
| 131 | [131-paypal-checkout.md](131-paypal-checkout.md) | in-progress | Pagar con PayPal (además de Stripe) — flujo de pago probado en sandbox; falta registrar webhook en producción para reembolsos |
| 132 | [132-feed-google-merchant.md](132-feed-google-merchant.md) | in-progress | Feed de productos `/feed.xml` para Google Merchant Center (solo ropa) |
| 133 | [133-politica-devoluciones-datos-estructurados.md](133-politica-devoluciones-datos-estructurados.md) | in-progress | Política de devoluciones en los datos estructurados de cada producto (Google) |
| 134 | [134-redes-sociales-datos-marca.md](134-redes-sociales-datos-marca.md) | in-progress | Instagram en los datos estructurados de la marca (Google) y en el pie de página |
| 135 | [135-cache-largo-imagenes-storage.md](135-cache-largo-imagenes-storage.md) | in-progress | Cache de 1 año para fotos de producto y video del hero en Supabase Storage |
| 136 | [136-paginas-por-tipo-de-prenda.md](136-paginas-por-tipo-de-prenda.md) | in-progress | Páginas propias por tipo de prenda (SEO): conjuntos, tops, leggings, chamarras, enterizos, pants |
| 137 | [137-estabilizar-velocidad-inicio.md](137-estabilizar-velocidad-inicio.md) | in-progress | Estabilizar la velocidad del inicio: HTML en caché de borde + caché del catálogo |
| 138 | [138-favicon-circulo-k.md](138-favicon-circulo-k.md) | in-progress | Favicon con el logo (círculo con la K) |
| 139 | [139-descripcion-inicio-comunidad.md](139-descripcion-inicio-comunidad.md) | in-progress | Descripción del inicio en Google: ropa deportiva + comunidad |
| 140 | [140-titulos-feed-merchant.md](140-titulos-feed-merchant.md) | in-progress | Títulos descriptivos en el feed de Merchant Center |
| 141 | [141-fix-eventos-ga4.md](141-fix-eventos-ga4.md) | in-progress | Fix: los eventos de GA4 (view_item, add_to_cart, begin_checkout, purchase) no llegaban |
| 142 | [142-frase-comunidad-inicio-y-nosnippet.md](142-frase-comunidad-inicio-y-nosnippet.md) | in-progress | Frase de comunidad bajo la portada + data-nosnippet en descripciones (fragmento de Google) |
| 143 | [143-pagina-tiktok.md](143-pagina-tiktok.md) | in-progress | Página /tiktok (enlace en la bio) con las prendas de los videos |
| 144 | [144-indexacion-paginas-por-tipo.md](144-indexacion-paginas-por-tipo.md) | in-progress | Ayudar a que Google indexe las páginas por tipo (enlaces internos + datos propios) |
| 145 | [145-whatsapp-consultas.md](145-whatsapp-consultas.md) | done | WhatsApp para consultas (producto, pie de página y contacto) |
| 146 | [146-cambios-de-talla-visibles.md](146-cambios-de-talla-visibles.md) | done | Hacer visible el cambio de talla en la página de producto |
| 147 | [147-correo-pedido-enviado-rastreo.md](147-correo-pedido-enviado-rastreo.md) | in-progress | Correo automático 'Tu pedido va en camino' con botón de rastreo al comprar la guía |
| 148 | [148-promocion-buen-fin-30.md](148-promocion-buen-fin-30.md) | in-progress | Promoción Buen Fin: 30% automático del 10 al 17 de noviembre de 2026 |
| 149 | [149-checkout-total-visible-y-envios.md](149-checkout-total-visible-y-envios.md) | done | Checkout: total visible, lista de envíos más corta y eventos de GA4 de envío/pago |
| 150 | [150-codigo-qr-promotoras-20.md](150-codigo-qr-promotoras-20.md) | done | Códigos de descuento por promotora con QR y porcentaje variable, desde el 18 de nov de 2026 |
| 151 | [151-checkout-tarifa-envio-por-transportista.md](151-checkout-tarifa-envio-por-transportista.md) | done | Checkout: la tarifa de envío elegida se identifica por transportista + servicio (DHL vs Imile) |
| 152 | [152-proximamente-desde-admin.md](152-proximamente-desde-admin.md) | done | Próximamente administrable desde el admin, con vista ampliada y paso a producto |
| 153 | [153-agotado-por-color.md](153-agotado-por-color.md) | in-progress | Mostrar 'Agotado' cuando un color no tiene tallas disponibles |
| 154 | [154-promocion-black-friday-cyber-monday.md](154-promocion-black-friday-cyber-monday.md) | in-progress | Promoción Black Friday y Cyber Monday: 30% automático del 27 al 30 de noviembre de 2026 |
| 155 | [155-meses-sin-intereses.md](155-meses-sin-intereses.md) | in-progress | Meses sin intereses (3 MSI) en el pago con tarjeta |
| 156 | [156-qr-promotoras-con-texto.md](156-qr-promotoras-con-texto.md) | in-progress | QR de promotoras con la marca KINARA y el texto «Descuento exclusivo para las clientas de…» |
| 157 | [157-envio-gratis-1500.md](157-envio-gratis-1500.md) | in-progress | Envío gratis en compras de $1,500 o más |
| 158 | [158-proteccion-bots-registro-descuento.md](158-proteccion-bots-registro-descuento.md) | in-progress | Protección contra bots en el registro del 10% de bienvenida |
| 159 | [159-vista-previa-color-en-tarjeta.md](159-vista-previa-color-en-tarjeta.md) | in-progress | Vista previa de color en la tarjeta de producto (cambiar la foto al tocar un color) |
| 160 | [160-admin-productos-filtro-por-tipo.md](160-admin-productos-filtro-por-tipo.md) | in-progress | Admin → Productos: filtrar y mostrar por tipo en lugar de por categoría |

Sin orden fijo — se ejecutan según se indique. La tarea 004 tiene un prerrequisito a cargo del usuario (crear la property de GA4) antes de poder implementarse.
