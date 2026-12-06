/* SIGMA — control de acceso en cliente.
   El cliente NO decide permisos: consulta al backend (/api/auth/me, basado en
   cookie de sesión HttpOnly) y solo usa la respuesta para redirigir / pintar.
   La autoridad real es el servidor (ver dev/server.js y BACKEND.md). */
(function () {
  const ROLES = ["estudiante", "profesor", "coordinador", "secretaria", "administrador"];
  const LOGIN_URL = "/login.html";
  const homeFor = (role) => `/dashboard/${role}/dashboard.html`;

  async function me() {
    try {
      const r = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      if (!r.ok) return null;
      const u = await r.json();
      return ROLES.includes(u.rol) ? u : null; // rol desconocido => sin acceso
    } catch { return null; }
  }

  /* Uso: SigmaAuth.guard("profesor") al cargar cada dashboard. */
  async function guard(expectedRole) {
    const u = await me();
    if (!u) { location.replace(LOGIN_URL); return null; }
    if (u.rol !== expectedRole) { location.replace(homeFor(u.rol)); return null; }
    document.documentElement.hidden = false;
    return u;
  }

  async function logout() {
    try { await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); } catch {}
    location.replace(LOGIN_URL);
  }

  // Tras volver con "atrás" desde bfcache, revalidar sesión.
  window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  window.SigmaAuth = { ROLES, homeFor, me, guard, logout, LOGIN_URL };
})();
