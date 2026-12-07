import { issueSignupToken } from "~/lib/signup-guard.server";

// Entrega el token firmado del formulario de bienvenida (tarea 158). Nunca se
// cachea: la hora que lleva dentro es justo lo que se valida al enviar.
export function loader() {
  return Response.json(
    { token: issueSignupToken() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
