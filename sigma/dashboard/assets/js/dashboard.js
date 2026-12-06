/* SIGMA — arranque común de cada dashboard (la página declara data-role en <body>). */
(async function () {
  const role = document.body.dataset.role;
  const user = await SigmaAuth.guard(role);
  if (!user) return;
  const name = user.nombre || document.body.dataset.roleLabel;
  document.getElementById("userGreeting").textContent = `Bienvenido, ${name}`;
  document.querySelectorAll("[data-logout]").forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); SigmaAuth.logout(); })
  );
})();
