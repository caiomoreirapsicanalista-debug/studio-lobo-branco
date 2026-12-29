/* A estrutura, os caminhos entre os verbetes e os atalhos funcionam sem este arquivo. */
(() => {
  // Só os caminhos do próprio guia transportam o mês escolhido.
  const month = new URL(location.href).searchParams.get("mes");
  const file = location.protocol === "file:";
  const carryMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
  const day = new URL(location.href).searchParams.get("dia") || "";
  const carryDay = /^[1-7]$/.test(day);
  if (file || carryMonth || carryDay) {
    const paths = new Set(["./", "agenda/"]);
    for (const entry of document.querySelectorAll(".indice a[href]")) {
      const path = entry.getAttribute("href").split(/[?#]/)[0];
      if (/^[a-z-]+\.html$/.test(path)) paths.add(path);
    }
    for (const link of document.querySelectorAll("a[href]")) {
      const path = link.getAttribute("href").split(/[?#]/)[0];
      if (!paths.has(path)) continue;
      const url = new URL(link.href);
      if (file && path.endsWith("/")) url.pathname += "index.html";
      if (carryMonth) url.searchParams.set("mes", month);
      if (carryDay) url.searchParams.set("dia", day);
      link.href = url.href;
    }
  }
  const root = document.documentElement;
  const theme = document.getElementById("tema");
  const menu = document.getElementById("menu");
  const nav = document.getElementById("portal");
  const narrow = matchMedia("(max-width: 1020px)");
  const storageKey = "replay:tema";
  root.classList.add("com-js");
  menu.hidden = theme.hidden = false;
  function paint(light) {
    root.classList.toggle("claro", light);
    root.dataset.theme = light ? "claro" : "escuro";
    theme.title = light ? "Ativar tema escuro" : "Ativar tema claro";
    theme.setAttribute("aria-label", theme.title);
  }
  let last = false;
  try { last = localStorage.getItem(storageKey) === "claro"; } catch {}
  paint(last);
  theme.addEventListener("click", () => {
    const light = !root.classList.contains("claro");
    paint(light);
    try { localStorage.setItem(storageKey, light ? "claro" : "escuro"); } catch {}
  });
  function expand(on) {
    menu.setAttribute("aria-expanded", String(on));
    nav.classList.toggle("aberto", on);
  }
  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("aberto");
    expand(open);
    if (open) nav.querySelector("a").focus();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("aberto")) {
      expand(false);
      menu.focus();
    }
  });
  for (const type of ["click", "focusin"])
    document.addEventListener(type, event => {
      if (!event.target.closest(".barra")) expand(false);
    });
  narrow.addEventListener("change", () => expand(false));
  const index = document.querySelector(".indice details");
  if (index) {
    const stacked = matchMedia("(max-width: 750px)");
    function layoutIndex() {
      if (!index.contains(document.activeElement)) index.open = !stacked.matches;
    }
    layoutIndex();
    stacked.addEventListener("change", layoutIndex);
    index.addEventListener("keydown", event => {
      if (event.key === "Escape" && index.open) {
        index.open = false;
        index.querySelector("summary").focus();
      }
    });
  }
  const links = [...document.querySelectorAll('.sumario a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  function highlight() {
    let active = -1;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= 110) active = i;
    });
    if (scrollY + innerHeight >= root.scrollHeight - 2) active = links.length - 1;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", highlight, {passive: true});
  addEventListener("resize", highlight);
  addEventListener("pageshow", () => {
    try { paint(localStorage.getItem(storageKey) === "claro"); } catch {}
    highlight();
  });
  highlight();
})();
