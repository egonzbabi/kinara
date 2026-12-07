import type { Route } from "./+types/api.newsletter-signup";
import { getOrCreateDiscountSignup } from "~/lib/discount-signups.server";
import { sendWelcomeDiscountEmail, sendOwnerAlert } from "~/lib/resend.server";
import {
  checkSignupToken,
  countRecentSignups,
  MAX_NEW_SIGNUPS_PER_HOUR,
  RESEND_COOLDOWN_MS,
} from "~/lib/signup-guard.server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body: { email?: string; token?: string; website?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo de la solicitud inválido" }, { status: 400 });
  }

  // Protección contra bots (tarea 158). Campo trampa: es invisible para una
  // persona, así que si viene lleno fue un programa. Se responde «éxito» falso
  // para no darle pistas, sin crear registro ni mandar correo.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true, emailSent: true });
  }
  // Token firmado del servidor con la hora en que se abrió el formulario.
  const tokenCheck = checkSignupToken(body.token);
  if (!tokenCheck.ok) {
    console.warn(`[newsletter-signup] rechazado por token (${tokenCheck.reason})`);
    return Response.json(
      { error: "No pudimos procesar tu registro. Recarga la página e inténtalo de nuevo." },
      { status: 400 },
    );
  }

  const email = String(body.email || "").trim();
  if (!EMAIL_RE.test(email)) {
    return Response.json({ error: "Escribe un correo válido." }, { status: 400 });
  }

  // Tope global de registros nuevos por hora: corta una inundación venga de donde venga.
  if ((await countRecentSignups()) >= MAX_NEW_SIGNUPS_PER_HOUR) {
    console.warn("[newsletter-signup] tope de registros por hora alcanzado");
    return Response.json(
      { error: "Hay muchos registros en este momento. Inténtalo de nuevo en un rato." },
      { status: 429 },
    );
  }

  let signup;
  let isNew;
  try {
    const result = await getOrCreateDiscountSignup(email);
    signup = result.signup;
    isNew = result.isNew;
  } catch (err) {
    console.error("[newsletter-signup] error creando el código:", err);
    return Response.json({ error: "No se pudo generar tu código, intenta de nuevo." }, { status: 500 });
  }

  // Un correo que ya gastó su código no recibe uno nuevo — el reenvío es solo
  // para quien todavía no lo usa (perdió el correo, quiere reenviarlo, etc.).
  if (signup.usedAt) {
    return Response.json(
      { error: "Ya usaste tu código de bienvenida con este correo." },
      { status: 400 },
    );
  }

  // Un correo ya registrado hace poco no recibe otro correo (evita que se use
  // el formulario para llenarle la bandeja a alguien).
  if (!isNew && Date.now() - new Date(signup.createdAt).getTime() < RESEND_COOLDOWN_MS) {
    return Response.json({ ok: true, emailSent: true });
  }

  const emailResult = await sendWelcomeDiscountEmail({ email: signup.email, code: signup.code });
  if (!emailResult.sent) {
    console.error(`[newsletter-signup] correo no enviado para ${signup.email}:`, emailResult.error);
  }

  // Solo avisa en un registro nuevo de verdad — no en un reenvío del mismo
  // código a alguien que ya se había registrado antes.
  if (isNew) {
    await sendOwnerAlert({
      subject: `✨ Registro nuevo — ${signup.email}`,
      text: `${signup.email} se registró para el 10% de descuento de bienvenida.\n\nCódigo: ${signup.code}`,
    });
  }

  return Response.json({ ok: true, emailSent: emailResult.sent });
}
