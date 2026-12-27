/**
 * Worker para cascadavelodenovia.com
 * - Sirve el sitio estático desde el binding de assets de Cloudflare.
 */
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extra },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname;

    // Redirección 308 de www -> dominio raíz (canonical sin www), para
    // consolidar la versión preferida ante Google y evitar contenido duplicado.
    if (hostname.startsWith("www.")) {
      const target = new URL(request.url);
      target.hostname = hostname.slice(4);
      return Response.redirect(target.toString(), 308);
    }

    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname.startsWith("/api/")) {
      if (url.pathname === "/api/weather" && (method === "GET" || method === "HEAD")) {
        return new Response(null, { status: 410, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...CORS_HEADERS } });
      }
      return json({ ok: false, error: "not_found" }, 404, { ...CORS_HEADERS, "X-Robots-Tag": "noindex" });
    }

    // Solicitudes de rutas amigables (no corresponden a un archivo estático):
    // se intenta servir primero un index de directorio existente (p. ej.
    // /como-llegar -> /como-llegar/index.html). Las guías no encontradas
    // devuelven 404; otras rutas conservan el fallback del cliente.
    if (method === "GET" && !/\.\w{1,8}$/.test(url.pathname)) {
      const p = url.pathname;
      const candidates = p.endsWith("/")
        ? [p + "index.html"]
        : [p + "/index.html", p + "/"];
      for (const c of candidates) {
        try {
          const a = await env.ASSETS.fetch(new URL(c, url.origin));
          if (a && a.status === 200) {
            return new Response(a.body, {
              status: 200,
              headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "index,follow" },
            });
          }
        } catch (_) {
          /* la ruta no existe como archivo estático */
        }
      }
      if (/^\/(?:en\/|zh\/)?que-ver-cerca(?:\/|$)/.test(p)) {
        return new Response(null, { status: 404 });
      }
      const asset = await env.ASSETS.fetch(new URL("/index.html", url.origin));
      const html = await asset.text();
      return new Response(html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "index,follow" },
      });
    }

    const fallback = await env.ASSETS.fetch(request);
    return fallback;
  },
};
