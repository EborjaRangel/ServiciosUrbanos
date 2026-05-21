/**
 * Fetch desde el navegador hacia rutas `/api/*` del mismo origen.
 * Con ngrok (plan gratuito), evita que la interstitial/HTML rompa JSON o bloquee el avance del formulario.
 */
export function fetchApiCliente(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("ngrok-skip-browser-warning", "69420");
  return fetch(input, { ...init, headers });
}
