import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "./supabase.server";

// Protección contra bots del registro de bienvenida (tarea 158). Un token
// firmado por el servidor lleva la hora en que se abrió el formulario: un POST
// directo al endpoint (lo que hacen los bots) no lo trae, y una persona real
// tarda más de unos segundos en escribir su correo.

/** Menos que esto desde que se abrió el formulario = demasiado rápido para una persona. */
export const MIN_FORM_AGE_MS = 3_000;
/** Un token más viejo que esto ya no vale (se pide uno nuevo al recargar). */
export const MAX_FORM_AGE_MS = 6 * 60 * 60 * 1000;
/** Tope de registros NUEVOS por hora, para cortar una inundación sin importar su origen. */
export const MAX_NEW_SIGNUPS_PER_HOUR = 12;
/** Un correo ya registrado no recibe otro correo de bienvenida antes de esto. */
export const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

function secret(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY para firmar el token de registro.");
  return `kinara-signup-guard:${key}`;
}

function sign(ts: string): string {
  return createHmac("sha256", secret()).update(ts).digest("hex");
}

export function issueSignupToken(now: number = Date.now()): string {
  const ts = String(now);
  return `${ts}.${sign(ts)}`;
}

export type TokenCheck = { ok: true } | { ok: false; reason: "missing" | "invalid" | "too-fast" | "expired" };

export function checkSignupToken(token: unknown, now: number = Date.now()): TokenCheck {
  if (typeof token !== "string" || !token) return { ok: false, reason: "missing" };
  const [ts, mac, ...rest] = token.split(".");
  if (!ts || !mac || rest.length > 0 || !/^\d{10,16}$/.test(ts)) return { ok: false, reason: "invalid" };
  const expected = Buffer.from(sign(ts));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: "invalid" };
  }
  const age = now - Number(ts);
  if (age < MIN_FORM_AGE_MS) return { ok: false, reason: "too-fast" };
  if (age > MAX_FORM_AGE_MS) return { ok: false, reason: "expired" };
  return { ok: true };
}

/** Cuántos registros nuevos hubo en la última hora. En caso de error de BD
 * devuelve 0 (no se bloquea a clientas reales por una falla transitoria). */
export async function countRecentSignups(now: number = Date.now()): Promise<number> {
  const since = new Date(now - 60 * 60 * 1000).toISOString();
  const { count, error } = await supabaseAdmin
    .from("discount_signups")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if (error) {
    console.error("[signup-guard] no se pudo contar registros recientes:", error);
    return 0;
  }
  return count ?? 0;
}
