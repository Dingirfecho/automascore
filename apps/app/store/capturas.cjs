// Genera las capturas y los gráficos de las tiendas desde la app compilada (www/).
// Uso: npm run build && node store/capturas.cjs <carpeta de salida>   (necesita playwright)
// Los resultados son de ejemplo: están escritos acá, no se llama a la IA.
const {chromium} = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const APP = path.join(__dirname, ".."), W = path.join(APP, "www"), OUT = process.argv[2];
if (!OUT) throw new Error("Falta la carpeta de salida");
const TIPOS = {".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".woff2":"font/woff2", ".svg":"image/svg+xml", ".png":"image/png"};
const FICHAS = JSON.parse(fs.readFileSync(path.join(__dirname, "fichas.json")));
const T = {
  "en-US": {txt: "Every month I download the bank statements as PDFs and copy each transaction into a spreadsheet, one by one.",
    r: "It is a monthly, repetitive process with clear rules. The bank PDFs can be read automatically, so most of the manual typing disappears.", p: "It reads bank PDFs and turns them into a spreadsheet, which is the same task.", c: "The PDFs are read on arrival, each transaction is loaded into the spreadsheet, and a person reviews only the exceptions.", v: ["Which banks you use and in what format", "Who reviews the exceptions"],
    h: ["Answering the same customer questions by email", "Checking supplier invoices against purchase orders"]},
  "es": {txt: "Todos los meses bajo los extractos del banco en PDF y copio cada movimiento a una planilla, uno por uno.",
    r: "Es un proceso mensual, repetitivo y con reglas claras. Los PDF del banco se pueden leer solos, así que casi toda la carga manual desaparece.", p: "Lee los PDF del banco y los pasa a una planilla, que es la misma tarea.", c: "Los PDF se leen al llegar, cada movimiento se carga en la planilla y una persona revisa solo las excepciones.", v: ["Qué bancos usan y en qué formato", "Quién revisa las excepciones"],
    h: ["Responder por mail las mismas consultas de clientes", "Comparar facturas de proveedores con órdenes de compra"]},
  "pt-BR": {txt: "Todo mês baixo os extratos do banco em PDF e copio cada lançamento para uma planilha, um por um.",
    r: "É um processo mensal, repetitivo e com regras claras. Os PDFs do banco podem ser lidos sozinhos, e quase toda a digitação manual desaparece.", p: "Lê os PDFs do banco e os passa para uma planilha, que é a mesma tarefa.", c: "Os PDFs são lidos ao chegar, cada lançamento entra na planilha e uma pessoa revisa só as exceções.", v: ["Quais bancos vocês usam e em que formato", "Quem revisa as exceções"],
    h: ["Responder por e-mail às mesmas dúvidas de clientes", "Comparar faturas de fornecedores com pedidos de compra"]},
  "fr-FR": {txt: "Chaque mois, je télécharge les relevés bancaires en PDF et je copie chaque opération dans un tableur, une par une.",
    r: "C'est un processus mensuel, répétitif et aux règles claires. Les PDF de la banque peuvent être lus automatiquement, et presque toute la saisie manuelle disparaît.", p: "Il lit les PDF de la banque et les transforme en tableur, ce qui est la même tâche.", c: "Les PDF sont lus à leur arrivée, chaque opération est ajoutée au tableur et une personne ne vérifie que les exceptions.", v: ["Quelles banques vous utilisez et dans quel format", "Qui vérifie les exceptions"],
    h: ["Répondre par e-mail aux mêmes questions des clients", "Comparer les factures fournisseurs aux bons de commande"]},
  "el-GR": {txt: "Κάθε μήνα κατεβάζω τα αντίγραφα κίνησης της τράπεζας σε PDF και αντιγράφω κάθε κίνηση σε ένα υπολογιστικό φύλλο, μία προς μία.",
    r: "Είναι μια μηνιαία, επαναλαμβανόμενη διαδικασία με σαφείς κανόνες. Τα PDF της τράπεζας διαβάζονται αυτόματα, οπότε σχεδόν όλη η πληκτρολόγηση εξαφανίζεται.", p: "Διαβάζει τα PDF της τράπεζας και τα μετατρέπει σε υπολογιστικό φύλλο, που είναι η ίδια εργασία.", c: "Τα PDF διαβάζονται μόλις φτάσουν, κάθε κίνηση περνά στο φύλλο και ένα άτομο ελέγχει μόνο τις εξαιρέσεις.", v: ["Ποιες τράπεζες χρησιμοποιείτε και σε ποια μορφή", "Ποιος ελέγχει τις εξαιρέσεις"],
    h: ["Απαντήσεις με email στις ίδιες ερωτήσεις πελατών", "Έλεγχος τιμολογίων προμηθευτών με τις παραγγελίες"]},
  "hi": {loc: "hi-IN", txt: "हर महीने मैं बैंक स्टेटमेंट PDF में डाउनलोड करता हूँ और हर लेनदेन को एक-एक करके स्प्रेडशीट में कॉपी करता हूँ।",
    r: "यह हर महीने दोहराई जाने वाली प्रक्रिया है और इसके नियम स्पष्ट हैं। बैंक के PDF अपने आप पढ़े जा सकते हैं, इसलिए हाथ से टाइप करने का लगभग सारा काम ख़त्म हो जाता है।", p: "यह बैंक के PDF पढ़कर उन्हें स्प्रेडशीट में बदलता है, जो यही काम है।", c: "PDF आते ही पढ़े जाते हैं, हर लेनदेन स्प्रेडशीट में दर्ज होता है और कोई व्यक्ति सिर्फ़ अपवाद जाँचता है।", v: ["आप कौन से बैंक इस्तेमाल करते हैं और किस फ़ॉर्मैट में", "अपवाद कौन जाँचता है"],
    h: ["ग्राहकों के एक जैसे सवालों का ईमेल से जवाब देना", "सप्लायर के बिलों का ख़रीद ऑर्डर से मिलान"]},
};
const datos = x => ({suficiente_info: true, puntaje: 86, nivel: "alta", criterios: {repetitividad:5, reglas_claras:5, datos:4, integracion:4, impacto:4, riesgo_bajo:4}, resumen: x.r,
  matches: [{id:"bancos", tipo:"directo", nombre:"Extractos Bancarios", area:"Finanzas", url:"https://ai-q.fit/bancos.html", por_que: x.p}], como_se_automatizaria: x.c, puntos_a_validar: x.v});
const EQUIPOS = {iphone: [402, 874, 3], ipad: [1032, 1376, 2], android: [360, 640, 3]};

(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split("?")[0], f = path.join(W, u === "/" ? "index.html" : u);
    if (!f.startsWith(W) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {"content-type": TIPOS[path.extname(f)] || "application/octet-stream"}); r.end(fs.readFileSync(f));
  });
  await new Promise(ok => srv.listen(0, ok));
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  for (const [idioma, x] of Object.entries(T)) for (const [eq, [width, height, deviceScaleFactor]] of Object.entries(EQUIPOS)) {
    const dir = path.join(OUT, eq, idioma); fs.mkdirSync(dir, {recursive: true});
    const c = await b.newContext({viewport: {width, height}, deviceScaleFactor, locale: x.loc || (idioma === "es" ? "es-AR" : idioma), timezoneId: "America/Argentina/Buenos_Aires", hasTouch: true, isMobile: true});
    const p = await c.newPage();
    p.on("pageerror", e => { throw e; });
    await p.route("https://api.automascore.com/**", r => r.fulfill({json: datos(x), headers: {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}}));
    await p.goto(url); await p.waitForTimeout(300);
    const foto = async n => { await p.waitForTimeout(250); await p.screenshot({path: path.join(dir, `${n}.jpg`), type: "jpeg", quality: 92}); };
    await p.fill("#t", x.txt); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(450);
    await p.evaluate(() => scrollTo(0, 0)); await foto("1-describir");
    await p.click("#go"); await p.click("#dlg-si"); await p.waitForSelector(".score"); await p.waitForTimeout(900);
    const subir = s => p.evaluate(s => { const e = document.querySelector(s), h = document.querySelector(".site-header").offsetHeight; scrollTo({top: e.getBoundingClientRect().top + scrollY - h - 14, behavior: "instant"}); }, s);
    await subir("#out .panel"); await foto("2-puntaje");
    // En el iPad la captura anterior ya muestra el resultado completo
    if (eq !== "ipad") { await p.evaluate(() => document.querySelectorAll("#out .panel")[1].id = "p2"); await subir("#p2"); await foto("3-soluciones"); }
    // Dos resultados más, guardados igual que los guarda la app
    await p.evaluate(({h, d}) => { AS_CFG.alResultado({...d, puntaje: 64, nivel: "media"}, h[0]); AS_CFG.alResultado({...d, puntaje: 78}, h[1]); }, {h: x.h, d: datos(x)});
    await p.click('.tabs a[href="#historial"]'); await foto("4-historial");
    await c.close();
  }
  // Gráficos de Google Play: ícono de 512 y cabecera de 1024 x 500
  const g = path.join(OUT, "play"); fs.mkdirSync(g, {recursive: true});
  const ico = "data:image/png;base64," + fs.readFileSync(path.join(APP, "assets/icon-only.png")).toString("base64");
  const p = await b.newPage({viewport: {width: 512, height: 512}});
  await p.setContent(`<body style="margin:0"><img src="${ico}" style="width:512px;height:512px;display:block">`); await p.screenshot({path: path.join(g, "icono-512.png")});
  await p.setViewportSize({width: 1024, height: 500}); await p.goto(url);
  for (const [idioma, f] of Object.entries(FICHAS)) {
    await p.evaluate(({ico, f, idioma}) => {
      document.documentElement.lang = idioma.slice(0, 2);
      document.body.style.cssText = "margin:0;padding:0;overflow:hidden";
      document.body.innerHTML = `<div style="width:1024px;height:500px;box-sizing:border-box;padding:0 72px;display:flex;align-items:center;gap:52px;background:var(--aq-bg,#F2EFE7);color:var(--aq-ink)">
        <img src="${ico}" style="width:220px;height:220px;border:var(--aq-border)"><div>
        <div style="font-family:var(--aq-font-display);font-weight:500;font-size:88px;letter-spacing:-.04em;line-height:1">AutomaScore</div>
        <div style="font-size:27px;margin-top:22px;line-height:1.35">${f.subtitulo}</div></div></div>`;
    }, {ico, f, idioma});
    await p.waitForTimeout(150); await p.screenshot({path: path.join(g, `cabecera-${idioma}.jpg`), type: "jpeg", quality: 94});
  }
  await b.close(); srv.close();
})();
