// Calculadora de costos de agentes SAP (Joule vs. híbrida vs. n8n + Gemini).
// Datos del taller de partners "Autonomous Enterprise y Supply Chain con IA de SAP" (dic-2026).
(function () {
  const root = document.getElementById("calc");
  if (!root) return;
  const LOC = {es: "es-AR", en: "en-US", pt: "pt-BR"};
  const TX = {
    es: {
      title: "Costo de un agente de IA", opt: "Referencia al 01/12/2026",
      hint: "¿Cuánto cuesta ejecutar un agente sobre SAP? Compará tres caminos con las cifras que salieron del taller para partners. Cambiá los supuestos y mirá cómo se mueve el costo mensual.",
      g_vol: "Volumen", g_joule: "Agente en Joule (AIU)", g_gem: "Gemini (tokens)", g_n8n: "n8n y arquitectura híbrida",
      orders_day: "Órdenes por día", days: "Días por mes", simple: "Acciones simples por orden", complex: "Acciones complejas por orden",
      aiu: "Precio por AIU (US$)", aiu_h: "Simple 0,02 AIU · compleja 0,05 AIU. El taller usó ~9 US$ por AIU (no confirmado por SAP): validalo antes de cotizar.",
      design: "Diseño del agente", dA: "A · workflow fijo (14.000 / 3.000 tokens)", dB: "B · agente libre (60.000 / 4.000 tokens)", dC: "Personalizado",
      tin: "Tokens de entrada por orden", tout: "Tokens de salida por orden", pin: "US$ por millón (entrada)", pout: "US$ por millón (salida)",
      promo: "Precio promo de Gemini (mitad, hasta el 31/12/2026)",
      lic: "Licencia de n8n", lc: "Community · 50 US$/mes (servidor propio)", lb: "Business · 800 US$/mes (SSO, entornos, Git)",
      share: "Acciones que siguen pasando por AIU en la híbrida (%)", share_h: "El taller no detalla este supuesto: está ajustado para coincidir con los 2.322 US$ del taller.",
      reset: "Volver al caso del taller",
      r_title: "Costo mensual de ejecución (US$)",
      joule: "Todo en Joule Studio", jouleD: "Precio por acción en AIU.",
      hyb: "Arquitectura híbrida", hybD: "n8n + Gemini, pasando por el Agent Hub; suma las acciones en AIU.",
      gn: "Gemini + n8n", gnD: "Sin pasar por el Agent Hub.",
      per_month: "US$ por mes", cheaper: "más barato que Joule", base: "base de comparación",
      exec: "Ejecuciones de n8n por mes", bizwarn: "Superan las 40.000 incluidas en n8n Business: revisá el plan.", cloudwarn: "n8n Cloud Pro (10.000 por mes) no alcanza.", ok: "n8n Business incluye 40.000 por mes.",
      caveat: "Solo costo de ejecución: no incluye desarrollo, soporte ni gobierno. Porcentajes de rechazo, búsqueda remota y fallas son estimaciones propias. Cifras de un taller para partners, no confirmadas por SAP: validá precios y descuentos antes de usarlas con un cliente.",
      d_sum: "Datos del taller",
      facts: [
        "Visión: las personas dirigen, los asistentes (Joule) orquestan y los agentes ejecutan.",
        "Modelo comercial: de usuarios por mes a acciones consumidas en AI Units (AIU). 0,02 AIU por acción estándar y 0,05 por acción avanzada; el diseño en Joule Studio es gratis hasta ciertos límites.",
        "Una acción es consultar una factura, registrar un movimiento de mercancías o postear un documento. El runtime de agentes custom se cobra con créditos BTP / capacity units.",
        "Ejemplo del taller: 66.000 acciones × 0,05 AIU × ~9 US$ por AIU ≈ 30.000 US$ (no confirmado por SAP).",
        "Caso CAB (26.400 órdenes por mes): Joule ≈ 11.022 AIU por mes (≈ 99.000 US$ a ~9 US$ por AIU) · híbrida ≈ 2.322 US$ · Gemini + n8n ≈ 624 US$ por mes.",
        "Apertura: A2A (agent-to-agent) y MCP permiten sumar agentes de terceros dentro del gobierno de SAP (AI Agent Hub, Agent Gateway).",
        "Gemini 3.8 Flash: 1,5 US$ por millón de tokens de entrada y 7,5 de salida (estándar 2027); la mitad hasta el 31/12/2026."
      ]
    },
    en: {
      title: "What an AI agent costs", opt: "Reference as of 12/01/2026",
      hint: "How much does it cost to run an agent on SAP? Compare three paths using the figures from the partner workshop. Change the assumptions and watch the monthly cost move.",
      g_vol: "Volume", g_joule: "Joule agent (AIU)", g_gem: "Gemini (tokens)", g_n8n: "n8n and hybrid architecture",
      orders_day: "Orders per day", days: "Days per month", simple: "Simple actions per order", complex: "Complex actions per order",
      aiu: "Price per AIU (US$)", aiu_h: "Simple 0.02 AIU · complex 0.05 AIU. The workshop used ~US$9 per AIU (not confirmed by SAP): validate before quoting.",
      design: "Agent design", dA: "A · fixed workflow (14,000 / 3,000 tokens)", dB: "B · free agent (60,000 / 4,000 tokens)", dC: "Custom",
      tin: "Input tokens per order", tout: "Output tokens per order", pin: "US$ per million (input)", pout: "US$ per million (output)",
      promo: "Gemini promo price (half, until 12/31/2026)",
      lic: "n8n license", lc: "Community · US$50/month (own server)", lb: "Business · US$800/month (SSO, environments, Git)",
      share: "Actions still going through AIU in the hybrid (%)", share_h: "The workshop doesn't detail this assumption: it is tuned to match the workshop's US$2,322.",
      reset: "Back to the workshop case",
      r_title: "Monthly running cost (US$)",
      joule: "Everything in Joule Studio", jouleD: "Priced per action in AIU.",
      hyb: "Hybrid architecture", hybD: "n8n + Gemini through the Agent Hub; adds the actions in AIU.",
      gn: "Gemini + n8n", gnD: "Without going through the Agent Hub.",
      per_month: "US$ per month", cheaper: "cheaper than Joule", base: "comparison baseline",
      exec: "n8n executions per month", bizwarn: "Above the 40,000 included in n8n Business: review the plan.", cloudwarn: "n8n Cloud Pro (10,000 per month) is not enough.", ok: "n8n Business includes 40,000 per month.",
      caveat: "Running cost only: it does not include development, support or governance. Rejection, remote lookup and failure rates are our own estimates. Figures from a partner workshop, not confirmed by SAP: validate prices and discounts before using them with a client.",
      d_sum: "Workshop data",
      facts: [
        "Vision: people direct, assistants (Joule) orchestrate and agents execute.",
        "Commercial model: from users per month to actions consumed in AI Units (AIU). 0.02 AIU per standard action and 0.05 per advanced action; design in Joule Studio is free up to certain limits.",
        "An action is looking up an invoice, posting a goods movement or posting a document. Custom agent runtime is billed with BTP credits / capacity units.",
        "Workshop example: 66,000 actions × 0.05 AIU × ~US$9 per AIU ≈ US$30,000 (not confirmed by SAP).",
        "CAB case (26,400 orders per month): Joule ≈ 11,022 AIU per month (≈ US$99,000 at ~US$9 per AIU) · hybrid ≈ US$2,322 · Gemini + n8n ≈ US$624 per month.",
        "Openness: A2A (agent-to-agent) and MCP let third-party agents run inside SAP's governance (AI Agent Hub, Agent Gateway).",
        "Gemini 3.8 Flash: US$1.5 per million input tokens and 7.5 output (2027 standard); half price until 12/31/2026."
      ]
    },
    pt: {
      title: "Quanto custa um agente de IA", opt: "Referência em 01/12/2026",
      hint: "Quanto custa executar um agente sobre o SAP? Compare três caminhos com os números que saíram do workshop para parceiros. Mude os pressupostos e veja o custo mensal se mexer.",
      g_vol: "Volume", g_joule: "Agente no Joule (AIU)", g_gem: "Gemini (tokens)", g_n8n: "n8n e arquitetura híbrida",
      orders_day: "Pedidos por dia", days: "Dias por mês", simple: "Ações simples por pedido", complex: "Ações complexas por pedido",
      aiu: "Preço por AIU (US$)", aiu_h: "Simples 0,02 AIU · complexa 0,05 AIU. O workshop usou ~US$ 9 por AIU (não confirmado pela SAP): valide antes de cotar.",
      design: "Desenho do agente", dA: "A · workflow fixo (14.000 / 3.000 tokens)", dB: "B · agente livre (60.000 / 4.000 tokens)", dC: "Personalizado",
      tin: "Tokens de entrada por pedido", tout: "Tokens de saída por pedido", pin: "US$ por milhão (entrada)", pout: "US$ por milhão (saída)",
      promo: "Preço promo do Gemini (metade, até 31/12/2026)",
      lic: "Licença do n8n", lc: "Community · US$ 50/mês (servidor próprio)", lb: "Business · US$ 800/mês (SSO, ambientes, Git)",
      share: "Ações que seguem passando por AIU na híbrida (%)", share_h: "O workshop não detalha este pressuposto: está ajustado para coincidir com os US$ 2.322 do workshop.",
      reset: "Voltar ao caso do workshop",
      r_title: "Custo mensal de execução (US$)",
      joule: "Tudo no Joule Studio", jouleD: "Preço por ação em AIU.",
      hyb: "Arquitetura híbrida", hybD: "n8n + Gemini, passando pelo Agent Hub; soma as ações em AIU.",
      gn: "Gemini + n8n", gnD: "Sem passar pelo Agent Hub.",
      per_month: "US$ por mês", cheaper: "mais barato que o Joule", base: "base de comparação",
      exec: "Execuções do n8n por mês", bizwarn: "Acima das 40.000 incluídas no n8n Business: revise o plano.", cloudwarn: "O n8n Cloud Pro (10.000 por mês) não basta.", ok: "O n8n Business inclui 40.000 por mês.",
      caveat: "Apenas custo de execução: não inclui desenvolvimento, suporte nem governança. Percentuais de rejeição, busca remota e falhas são estimativas próprias. Números de um workshop para parceiros, não confirmados pela SAP: valide preços e descontos antes de usá-los com um cliente.",
      d_sum: "Dados do workshop",
      facts: [
        "Visão: as pessoas dirigem, os assistentes (Joule) orquestram e os agentes executam.",
        "Modelo comercial: de usuários por mês para ações consumidas em AI Units (AIU). 0,02 AIU por ação padrão e 0,05 por ação avançada; o desenho no Joule Studio é grátis até certos limites.",
        "Uma ação é consultar uma fatura, lançar uma movimentação de mercadorias ou postar um documento. O runtime de agentes custom é cobrado com créditos BTP / capacity units.",
        "Exemplo do workshop: 66.000 ações × 0,05 AIU × ~US$ 9 por AIU ≈ US$ 30.000 (não confirmado pela SAP).",
        "Caso CAB (26.400 pedidos por mês): Joule ≈ 11.022 AIU por mês (≈ US$ 99.000 a ~US$ 9 por AIU) · híbrida ≈ US$ 2.322 · Gemini + n8n ≈ US$ 624 por mês.",
        "Abertura: A2A (agent-to-agent) e MCP permitem trazer agentes de terceiros para dentro da governança da SAP (AI Agent Hub, Agent Gateway).",
        "Gemini 3.8 Flash: US$ 1,5 por milhão de tokens de entrada e 7,5 de saída (padrão 2027); metade do preço até 31/12/2026."
      ]
    }
  };
  // Valores por defecto = caso CAB del taller con 9 US$ por AIU: Joule 11.022 AIU ≈ 99.198 US$; Gemini + n8n 624; híbrida ≈ 2.32x
  const DEF = {opd: 1200, days: 22, simple: 8.25, complex: 5.05, aiu: 9, design: "A", tin: 14000, tout: 3000, pin: 1.5, pout: 7.5, promo: true, lic: 50, share: 1.71};
  const DES = {A: [14000, 3000], B: [60000, 4000]};
  const st = Object.assign({}, DEF);
  let L = "es";
  const $ = id => document.getElementById(id);
  const fmt = (n, d = 0) => n.toLocaleString(LOC[L], {minimumFractionDigits: d, maximumFractionDigits: d});
  const num = (id) => { const v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? v : 0; };
  const f = (id, label, step, extra) => `<label class="cfield"><span>${label}</span><input class="input" id="${id}" type="number" min="0" step="${step}" inputmode="decimal"${extra || ""}></label>`;

  function build() {
    const T = TX[L];
    root.querySelector(".panel-body").innerHTML = `
      <p class="sap-hint">${T.hint}</p>
      <p class="sap-label">${T.g_vol}</p>
      <div class="cgrid">${f("k_opd", T.orders_day, 1)}${f("k_days", T.days, 1)}${f("k_simple", T.simple, 0.01)}${f("k_complex", T.complex, 0.01)}</div>
      <p class="sap-label mt">${T.g_joule}</p>
      <div class="cgrid">${f("k_aiu", T.aiu, 0.01)}</div><p class="chint">${T.aiu_h}</p>
      <p class="sap-label mt">${T.g_gem}</p>
      <div class="cgrid">
        <label class="cfield"><span>${T.design}</span><select class="select" id="k_design"><option value="A">${T.dA}</option><option value="B">${T.dB}</option><option value="C">${T.dC}</option></select></label>
        ${f("k_tin", T.tin, 1000)}${f("k_tout", T.tout, 500)}${f("k_pin", T.pin, 0.05)}${f("k_pout", T.pout, 0.05)}
      </div>
      <label class="ccheck"><input type="checkbox" id="k_promo"> <span>${T.promo}</span></label>
      <p class="sap-label mt">${T.g_n8n}</p>
      <div class="cgrid">
        <label class="cfield"><span>${T.lic}</span><select class="select" id="k_lic"><option value="50">${T.lc}</option><option value="800">${T.lb}</option></select></label>
        ${f("k_share", T.share, 0.01)}
      </div><p class="chint">${T.share_h}</p>
      <div class="crow"><button type="button" class="btn" id="k_reset">${T.reset}</button></div>
      <p class="sap-label mt">${T.r_title}</p>
      <div id="k_res"></div>
      <p class="chint" id="k_exec"></p>
      <p class="note" style="margin-top:14px">${T.caveat}</p>
      <details class="cdet"><summary>${T.d_sum}</summary><ul>${T.facts.map(x => `<li>${x}</li>`).join("")}</ul></details>`;
    root.querySelector(".panel-header span:last-child").textContent = T.opt;
    root.querySelector(".panel-header span:first-child").innerHTML = `<span class="accent">04</span> / ${T.title}`;
    put();
    root.querySelectorAll("input,select").forEach(el => el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", read));
    $("k_reset").onclick = () => { Object.assign(st, DEF); put(); calc(); };
  }
  function put() {
    $("k_opd").value = st.opd; $("k_days").value = st.days; $("k_simple").value = st.simple; $("k_complex").value = st.complex; $("k_aiu").value = st.aiu;
    $("k_design").value = st.design; $("k_tin").value = st.tin; $("k_tout").value = st.tout; $("k_pin").value = st.pin; $("k_pout").value = st.pout;
    $("k_promo").checked = st.promo; $("k_lic").value = String(st.lic); $("k_share").value = st.share;
    lock(); calc();
  }
  function lock() { const c = st.design === "C"; $("k_tin").disabled = $("k_tout").disabled = !c; }
  function read() {
    st.opd = num("k_opd"); st.days = num("k_days"); st.simple = num("k_simple"); st.complex = num("k_complex"); st.aiu = num("k_aiu");
    const d = $("k_design").value;
    if (d !== st.design) { st.design = d; if (DES[d]) { st.tin = DES[d][0]; st.tout = DES[d][1]; $("k_tin").value = st.tin; $("k_tout").value = st.tout; } }
    else { st.tin = num("k_tin"); st.tout = num("k_tout"); }
    st.pin = num("k_pin"); st.pout = num("k_pout"); st.promo = $("k_promo").checked; st.lic = +$("k_lic").value; st.share = Math.min(100, num("k_share"));
    lock(); calc();
  }
  function calc() {
    const T = TX[L];
    const orders = st.opd * st.days;
    const joule = orders * (st.simple * 0.02 + st.complex * 0.05) * st.aiu;
    const gem = orders * (st.tin * st.pin + st.tout * st.pout) / 1e6 * (st.promo ? 0.5 : 1);
    const gn = gem + st.lic;
    const hyb = gn + joule * st.share / 100;
    const mx = Math.max(joule, hyb, gn, 1);
    const card = (cls, name, desc, v) => `<div class="rcard ${cls}"><div class="rname">${name}</div><div class="rval">${fmt(v)}<small> ${T.per_month}</small></div><div class="rbar"><i style="width:${Math.max(2, v / mx * 100)}%"></i></div><div class="rdesc">${desc}</div><div class="rmul">${v === joule ? T.base : (v > 0 ? "<b>" + fmt(joule / v, 1) + "x</b> " + T.cheaper : "")}</div></div>`;
    $("k_res").innerHTML = `<div class="rgrid">${card("", T.joule, T.jouleD, joule)}${card("", T.hyb, T.hybD, hyb)}${card("", T.gn, T.gnD, gn)}</div>`;
    const inc = st.lic === 800 ? 40000 : 0;
    let msg = `${T.exec}: ${fmt(orders)}`;
    if (st.lic === 800) msg += ` / 40.000 — ` + (orders > 40000 ? T.bizwarn : T.ok).replace("40.000", fmt(40000));
    else if (orders > 10000) msg += ` — ${T.cloudwarn}`;
    $("k_exec").textContent = msg;
  }
  function lang() { const l = (document.documentElement.lang || "es").slice(0, 2); const n = TX[l] ? l : "es"; if (n !== L || !$("k_res")) { L = n; build(); } }
  new MutationObserver(lang).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  lang();
})();
