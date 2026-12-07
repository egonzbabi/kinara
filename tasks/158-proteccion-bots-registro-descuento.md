---
id: 158
title: "Protección contra bots en el registro del 10% de bienvenida"
status: in-progress
---

## Contexto

La usuaria (2026-12-06) notó ~30 registros nuevos desde el sábado. Revisión de la tabla `discount_signups`: 38 registros desde el 5 de diciembre (antes ≈1 por semana), ninguno ha usado su código, dominios de correo ajenos a México (proveedores de EE. UU./Japón, escuelas y empresas), horarios de madrugada y un par con 14 s de diferencia. Parece tráfico automático. El riesgo no es el descuento (el código solo sirve con el correo registrado) sino mandar correos de bienvenida a terceros: daña la reputación del dominio `kinarafit.com.mx` en Resend y ensucia la lista. El formulario (`WelcomeDiscountBanner` → `/api/newsletter-signup`) no tenía ninguna protección. La usuaria pidió implementarla.

## Objetivo

Frenar los registros automáticos sin cambiar lo que ve una clienta real (mismo formulario, mismos textos), sin pedir cuentas nuevas ni migraciones.

## Archivos involucrados

- `app/lib/signup-guard.server.ts` (nuevo: token firmado con tiempo, tope de registros por hora)
- `app/routes/api.newsletter-token.tsx` (nuevo: entrega el token)
- `app/routes/api.newsletter-signup.tsx` (valida token, campo trampa, tope y reenvío)
- `app/components/WelcomeDiscountBanner.tsx` (campo trampa invisible + token)
- `app/routes.ts`, `app/lib/discount-signups.server.ts`

## Restricciones específicas de esta tarea

- El formulario se ve y se comporta igual para una persona real: nada de captchas ni pasos extra; el campo trampa es invisible y fuera del orden de tabulación.
- No se borra ni modifica ningún registro existente.
- Sin migraciones ni variables de entorno nuevas (el token se firma con un secreto de servidor ya existente).
- Cuando el servidor rechaza por sospecha, el mensaje es neutro y pide recargar; si cae el campo trampa se responde «éxito» falso para no dar pistas al bot.

## Criterios de aceptación

- [x] Un POST directo sin token válido (como haría un bot) es rechazado y no crea registro ni manda correo.
- [x] Un token enviado en menos de 3 s, o vencido (> 6 h), o alterado, es rechazado.
- [x] El campo trampa lleno responde «ok» sin crear registro ni mandar correo.
- [ ] Tope: más de 12 registros nuevos en la última hora → 429 con mensaje claro, sin crear registro.
- [ ] Un correo ya registrado no recibe otro correo si su registro tiene menos de 10 minutos.
- [x] Un registro normal desde el sitio (escribir correo y enviar) sigue funcionando igual. (Verificado que el formulario manda correo + token + campo trampa vacío; no se creó ningún registro real.)
- [x] Typecheck sin errores; probado en local.

## Verificación de requisitos anteriores

- Pendiente al cerrar.

## Notas de progreso

- 2026-12-06: tarea abierta tras el análisis de los registros. Implementación en curso.
- 2026-12-06 (2): implementado en local, sin subir. Probado contra el servidor local con curl: sin token → 400; token inmediato → 400; token alterado o falso → 400; campo trampa lleno → «ok» falso sin crear nada; token válido pasa (llega a validar el correo). El formulario real manda `email`, `token` y `website` vacío (petición interceptada en el navegador, sin crear registros). Pendientes sin probar de punta a punta para no crear registros ni correos reales: el tope de 12/hora y el enfriamiento de 10 min del reenvío (lógica simple, revisada por lectura). Falta el «sí súbelo» de la usuaria. Después de subir: vigilar si siguen entrando registros raros; si persisten, siguiente paso = confirmar el correo con un enlace (doble confirmación) o Cloudflare Turnstile (requiere cuenta de la usuaria).
