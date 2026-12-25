// El Worker con la API de Anthropic simulada: acepta a las apps y responde en su idioma.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({ entryPoints: [fileURLToPath(new URL('../../../worker/worker.js', import.meta.url))], bundle: true, format: 'esm', write: false });
const worker = (await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))).default;
const RESP = { suficiente_info: true, criterios: { repetitividad: 5, reglas_claras: 4, datos: 4, integracion: 4, impacto: 4, riesgo_bajo: 3 }, resumen: 'ok', matches: [{ id: 'bancos', tipo: 'directo', por_que: 'x' }], como_se_automatizaria: 'x', puntos_a_validar: [] };
const puntos = [];
const env = { ANTHROPIC_API_KEY: 'x', STATS: { writeDataPoint: p => puntos.push(p) } };
const pedir = (origin, body, method = 'POST') => worker.fetch(new Request('https://api.automascore.com', { method, headers: { Origin: origin, 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify(body) : undefined }), env);
globalThis.fetch = async () => new Response(JSON.stringify({ content: [{ text: JSON.stringify(RESP) }] }));

for (const origin of ['capacitor://localhost', 'https://localhost', 'https://automascore.com']) {
  test(`acepta ${origin}`, async () => {
    const pre = await pedir(origin, null, 'OPTIONS');
    assert.equal(pre.headers.get('access-control-allow-origin'), origin);
    const r = await pedir(origin, { texto: 'Cada mes paso los resúmenes del banco a Excel a mano.', lang: 'es', brand: 'app' });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), origin);
    assert.equal((await r.json()).puntaje, 75);
    assert.equal(puntos.at(-1).blobs[6], 'app');
  });
}

test('sigue rechazando otros orígenes', async () => assert.equal((await pedir('https://otro.com', {})).status, 403));

test('los errores salen en francés, griego e hindi', async () => {
  for (const [lang, re] of [['fr', /détails/], ['el', /Πείτε/], ['hi', /बताइए/]])
    assert.match((await (await pedir('https://localhost', { texto: 'x', lang })).json()).error, re);
});

test('las soluciones nuevas salen en el idioma del visitante aunque la app sea anterior', async () => {
  const antes = RESP.matches;
  RESP.matches = [{ id: 'cobranza', tipo: 'directo', por_que: 'x' }, { id: 'inventada', tipo: 'directo', por_que: 'x' }];
  const ver = async lang => (await (await pedir('capacitor://localhost', { texto: 'Cada semana reclamo a mano las facturas vencidas.', lang })).json()).matches;
  const [en, ...resto] = await ver('en');
  assert.equal(resto.length, 0);
  assert.equal(en.nombre, 'Overdue Invoice Collections');
  assert.equal(en.url, 'https://ai-q.fit/cobranza-en.html');
  assert.equal((await ver('es'))[0].nombre, 'Cobranza de Facturas Vencidas');
  RESP.matches = antes;
});
