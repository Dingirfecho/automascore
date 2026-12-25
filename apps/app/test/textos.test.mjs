// Revisa que los 6 idiomas tengan todos los textos y que el Worker acepte a las apps.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const leer = r => readFileSync(new URL(r, import.meta.url), 'utf8');
const web = leer('../../../site/app.js');
const ctx = vm.createContext({ window: {} });
vm.runInContext(leer('../src/textos.js'), ctx);
vm.runInContext(leer('../src/config.js'), ctx);
// Solo la parte de datos de app.js: lo que sigue necesita una página.
vm.runInContext(`${web.slice(0, web.indexOf('const sapName'))}; Object.assign(globalThis, {I18N, NM, SAP_VER, SAP_MOD, DICT})`, Object.assign(ctx, { AS_CFG: ctx.window.AS_CFG }));
const { I18N, NM, SAP_VER, SAP_MOD, DICT } = ctx;
const IDIOMAS = ['es', 'en', 'pt', 'fr', 'el', 'hi'];

test('los 6 idiomas tienen las mismas claves', () => {
  assert.deepEqual(Object.keys(I18N).sort(), [...IDIOMAS].sort());
  assert.deepEqual(Object.keys(DICT).sort(), [...IDIOMAS].sort());
  const claves = Object.keys(I18N.es).sort();
  for (const l of IDIOMAS) {
    assert.deepEqual(Object.keys(I18N[l]).sort(), claves, l);
    assert.deepEqual(Object.keys(I18N[l].crit), Object.keys(I18N.es.crit), l);
    assert.equal(I18N[l].steps.length, I18N.es.steps.length, l);
    assert.match(I18N[l].note2, /\{SOL\}/, l);
  }
});

test('cada texto que pide la pantalla existe', () => {
  for (const [, k] of leer('../src/index.html').matchAll(/data-i18n(?:-ph|-aria)?="([^"]+)"/g)) assert.ok(I18N.es[k], k);
});

test('las soluciones del catálogo tienen nombre en todos los idiomas', () => {
  for (const c of JSON.parse(leer('../../../worker/catalogo.json')))
    for (const l of IDIOMAS.slice(1)) assert.equal(NM[c.id]?.[l]?.length, 2, `${c.id} ${l}`);
});

test('el Worker nombra las soluciones igual que la web y la app', () => {
  for (const [id, n] of Object.entries(JSON.parse(leer('../../../worker/nombres.json')))) {
    assert.equal(n.pag ?? null, NM[id].pag, id);
    for (const l of IDIOMAS.slice(1)) assert.deepEqual([...NM[id][l]], n[l], `${id} ${l}`);
  }
});

test('el informe anuncia la cantidad real de soluciones del catálogo', () => {
  const total = JSON.parse(leer('../../../worker/catalogo.json')).length;
  for (const l of IDIOMAS) assert.match(I18N[l].steps[1], new RegExp(`\\b${total}\\b`), l);
});

test('el dictado reconoce opciones SAP en los idiomas nuevos', () => {
  const tilda = txt => [...SAP_VER, ...SAP_MOD].filter(o => o.re?.test(txt)).map(o => o.k);
  assert.deepEqual(tilda('nous avons les achats et la qualité'), ['MM', 'QM']);
  assert.deepEqual(tilda('Δεν χρησιμοποιούμε SAP'), ['none']);
  assert.deepEqual(tilda('हम SAP इस्तेमाल नहीं करते'), ['none']);
  assert.deepEqual(tilda('tenemos ECC con finanzas'), ['ecc', 'FI']);
});
