// Pantallas propias de la app. Se carga después de app.js y usa sus funciones
// globales: $, esc, t, UI, contexto, aplicarIdioma, pintar.
(() => {
  const CLAVE = "historial", PERMISO = "permiso_ia", MAX = 100;
  let historial = [], permiso = false;

  // ---- Pestañas (por hash, así el botón Atrás de Android funciona) ----
  function ver() {
    const v = document.querySelector(`[data-vista="${location.hash.slice(1)}"]`) ? location.hash.slice(1) : "evaluar";
    document.querySelectorAll("[data-vista]").forEach(m => m.hidden = m.dataset.vista !== v);
    document.querySelectorAll(".tabs a").forEach(a => a.hash.slice(1) === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (detenerDictado) detenerDictado();
    $("retirado").textContent = "";
    scrollTo(0, 0);
  }
  addEventListener("hashchange", ver);

  // Con el teclado abierto la barra de pestañas taparía el texto. Al salir del campo vuelve con
  // demora: si reapareciera en el acto, taparía el botón que la persona está tocando.
  let vuelve;
  addEventListener("focusin", e => { if (e.target.matches("textarea")) { clearTimeout(vuelve); document.body.classList.add("escribiendo"); } });
  addEventListener("focusout", () => { clearTimeout(vuelve); vuelve = setTimeout(() => document.body.classList.remove("escribiendo"), 400); });

  // ---- Diálogo de confirmación ----
  function preguntar(titulo, texto, si, no) {
    const d = $("dialogo");
    $("dlg-t").textContent = titulo; $("dlg-p").textContent = texto;
    $("dlg-si").textContent = si; $("dlg-no").textContent = no;
    return new Promise(res => {
      let ok = false;
      $("dlg-si").onclick = () => { ok = true; d.close(); };
      $("dlg-no").onclick = () => d.close();
      d.onclose = () => res(ok);
      d.showModal();
    });
  }

  // ---- Permiso para enviar el texto a la IA (Apple, regla 5.1.2(i)) ----
  AS_CFG.antesDeEnviar = async () => {
    if (permiso) return true;
    if ($("dialogo").open) return false;
    permiso = await preguntar(t("consent_title"), t("consent_body"), t("consent_ok"), t("consent_no"));
    if (permiso) await Telefono.guardar(PERMISO, "1");
    $("retirar").hidden = !permiso;
    return permiso;
  };
  $("retirar").onclick = async () => {
    permiso = false;
    await Telefono.borrar(PERMISO);
    $("retirar").hidden = true;
    $("retirado").textContent = t("info_revoked");
  };

  // ---- Historial: solo en el teléfono ----
  const descripcion = x => x.texto.split("\n\n[Pregunta")[0];
  const guardar = () => Telefono.guardar(CLAVE, JSON.stringify(historial));
  function listar() {
    const f = new Intl.DateTimeFormat(UI, {dateStyle: "medium", timeStyle: "short"});
    $("lista").innerHTML = historial.length ? historial.map(x => `<article class="item">
      <button class="abrir" type="button" data-id="${x.id}"><b class="${esc(x.d.nivel)}">${esc(x.d.puntaje)}</b><span><span class="txt">${esc(descripcion(x))}</span><time>${esc(f.format(x.id))}</time></span></button>
      <button class="borrar" type="button" data-id="${x.id}" aria-label="${esc(t("hist_del"))}">×</button></article>`).join("")
      : `<p class="vacio">${esc(t("hist_empty"))}</p>`;
    $("borrartodo").hidden = !historial.length;
  }
  AS_CFG.alResultado = (d, texto) => {
    if (d.suficiente_info === false) return;          // una repregunta todavía no es un resultado
    historial = [{id: Date.now(), texto, d}, ...historial].slice(0, MAX);
    guardar(); listar();
  };
  $("lista").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const x = historial.find(h => h.id === +b.dataset.id);
    if (b.classList.contains("borrar")) { historial = historial.filter(h => h !== x); guardar(); listar(); return; }
    if (ocupado) { location.hash = "evaluar"; return; }
    contexto = x.texto;
    $("t").value = descripcion(x); $("t").dispatchEvent(new Event("input"));
    addEventListener("hashchange", () => pintar(x.d, true), {once: true});
    location.hash = "evaluar";
  };
  $("borrartodo").onclick = async () => {
    if (!(await preguntar(t("hist_clear"), t("hist_clear_q"), t("hist_clear"), t("consent_no")))) return;
    historial = []; guardar(); listar();
  };

  // ---- Compartir ----
  $("out").addEventListener("click", e => {
    if (!e.target.closest("#compartir")) return;
    Telefono.compartir(`AutomaScore: ${lastD.puntaje}/100 (${t("niv_" + lastD.nivel)})\n\n${lastD.resumen}\n\nhttps://automascore.com`);
  });

  // ---- Idioma ----
  $("idioma").onchange = e => aplicarIdioma(e.target.value, true);
  const alCambiar = () => { $("idioma").value = UI; listar(); };
  new MutationObserver(alCambiar).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});

  $("version").textContent = AS_CFG.version;
  alCambiar();
  ver();
  (async () => {
    permiso = (await Telefono.leer(PERMISO)) === "1";
    $("retirar").hidden = !permiso;
    try { historial = JSON.parse(await Telefono.leer(CLAVE)) || []; } catch { historial = []; }
    listar();
  })();
})();
