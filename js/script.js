"use strict";

/* ==========================================================================
   CONFIGURACIÓN DE MICROSOFT FORMS  (único bloque que debes editar)
   --------------------------------------------------------------------------
   Cada botón "ACTIVAR MI PASAPORTE" abre el MISMO formulario y envía la
   familia correspondiente. Hay dos formas de configurarlo (usa UNA):

   A) PLANTILLA_PRELLENADA  (recomendada): un solo enlace prellenado donde la
      respuesta de la pregunta "Familia de formación" se reemplaza por {{FAMILIA}}.
   B) ENLACES_POR_FAMILIA: pegar cinco enlaces prellenados, uno por familia.

   Si no configuras ninguna, los botones abren el formulario normal (sin precarga).
   ========================================================================== */
const FORMULARIO_URL = "https://forms.cloud.microsoft/r/9tfQtHKDPf?origin=lprLink";

const PLANTILLA_PRELLENADA = "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=gcPCyy4vk02R0VBskxas50ZeROJSTWBKsg9kREqmb9NURFBKMVQ2MjBNOENHQkJZN1paS0tQSk8yUy4u&r63e46f31551f4a009a974c6dac7d2adf={{FAMILIA}}";

const ENLACES_POR_FAMILIA = {
  contabilidad: "",   // pegar aquí el enlace prellenado de CONTABILIDAD Y FINANZAS
  gestion:      "",   // ... de GESTIÓN ORGANIZACIONAL
  mercadeo:     "",   // ... de MERCADEO Y LOGÍSTICA
  ofimatica:    "",   // ... de OFIMÁTICA
  salud:        ""    // ... de SALUD
};

/* Nombre EXACTO que recibe el formulario como respuesta de "Familia de formación" */
const FAMILIAS = {
  contabilidad: "CONTABILIDAD Y FINANZAS",
  gestion:      "GESTIÓN ORGANIZACIONAL",
  mercadeo:     "MERCADEO Y LOGÍSTICA",
  ofimatica:    "OFIMÁTICA",
  salud:        "SALUD"
};

/* ========================= UTILIDADES ========================= */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const p1 = $("#pantalla-1"), p2 = $("#pantalla-2");

/* ========================= ENLACES A FORMS ========================= */
function urlFamilia(id) {
  const directo = (ENLACES_POR_FAMILIA[id] || "").trim();
  if (/^https?:\/\//.test(directo)) return directo;                       // opción B
  if (/^https?:\/\//.test(PLANTILLA_PRELLENADA) && PLANTILLA_PRELLENADA.includes("{{FAMILIA}}"))
    return PLANTILLA_PRELLENADA.replace("{{FAMILIA}}", encodeURIComponent(FAMILIAS[id])); // opción A
  return FORMULARIO_URL;                                                  // sin precarga
}
(function configurarBotones() {
  if (urlFamilia("salud") === FORMULARIO_URL)
    console.warn("Enlace prellenado sin configurar: los botones abren el formulario sin respuestas precargadas.");
  $$(".btn-activar").forEach((a) => { a.href = urlFamilia(a.dataset.familia); });
  $$(".tarjeta").forEach((t, i) => t.style.setProperty("--i", i));
})();

/* ========================= SELLOS ========================= */
let seqN = 0;
function selloRedondo(el) {
  const n = ++seqN, t1 = el.dataset.t1, t2 = el.dataset.t2;
  const grande = t2.length > 9 ? 15 : 20;
  el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">
    <defs><path id="arco${n}" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0"/></defs>
    <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="4.5"/>
    <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <text font-family="Work Sans,Arial,sans-serif" font-size="9.5" font-weight="700" fill="currentColor">
      <textPath href="#arco${n}" textLength="262" lengthAdjust="spacing">${t1}</textPath></text>
    <path d="M18 60h10M92 60h10" stroke="currentColor" stroke-width="2"/>
    <text x="60" y="${60 + grande * 0.34}" text-anchor="middle" font-family="Work Sans,Arial,sans-serif" font-size="${grande > 15 ? 11.5 : 8.6}" font-weight="700" fill="currentColor">${t2}</text>
    <path d="M60 33l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="currentColor"/>
    <path d="M60 87l2.4-5 5.4-.6-4-3.7 1.1-5.3-4.9 2.7-4.9-2.7 1.1 5.3-4 3.7 5.4.6z" fill="currentColor" opacity="0"/>
  </svg>`;
}
$$(".sello.redondo").forEach(selloRedondo);

/* Los sellos aparecen uno por uno, una sola vez por ventana */
const selladas = new Set();
function sellar(pantalla, inicio, paso) {
  if (selladas.has(pantalla.id)) return;
  selladas.add(pantalla.id);
  const lista = $$(".sello", pantalla);
  lista.forEach((s, i) => {
    const poner = () => {
      if (sinMovimiento) { s.classList.add("listo"); return; }
      s.classList.add("show");
      s.addEventListener("animationend", () => s.classList.add("listo"), { once: true });
    };
    setTimeout(poner, inicio + i * paso);
  });
}

/* ========================= NAVEGACIÓN ========================= */
let actual = 1;
function ir(n, { historia = true } = {}) {
  if (n === actual) return;
  actual = n;
  [p1, p2].forEach((p, i) => {
    const on = i + 1 === n;
    p.classList.toggle("activa", on);
    p.setAttribute("aria-hidden", String(!on));
    p.inert = !on;
  });
  $$(".menu a").forEach((a) => {
    const on = Number(a.dataset.ir) === n;
    a.classList.toggle("activo", on);
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  if (n === 2) { p2.scrollTop = 0; sellar(p2, 900, 850); }
  if (historia) history.pushState({ n }, "", n === 1 ? "#inicio" : "#destinos");
  document.title = n === 1 ? "SENA | Pasaporte al Conocimiento – Formación virtual" : "SENA | Elige tu próximo destino";
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-ir]");
  if (!a) return;
  e.preventDefault();
  ir(Number(a.dataset.ir));
});
window.addEventListener("popstate", () => ir(location.hash === "#destinos" ? 2 : 1, { historia: false }));

/* ========================= INICIO ========================= */
if (location.hash === "#destinos") { actual = 0; ir(2, { historia: false }); }
else sellar(p1, 1500, 1100);   // sellos de la portada: aparecen progresivamente al ingresar
