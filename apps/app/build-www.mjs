// Arma www/: el código compartido con la web (site/) más lo propio de la app (src/).
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const aqui = dirname(fileURLToPath(import.meta.url));
const site = join(aqui, '..', '..', 'site');
const src = join(aqui, 'src');
const www = join(aqui, 'www');
const { version } = JSON.parse(readFileSync(join(aqui, 'package.json'), 'utf8'));

rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, 'fuentes'), { recursive: true });

for (const f of ['app.js', 'blueprint.css']) copyFileSync(join(site, f), join(www, f));
for (const f of ['index.html', 'app.css', 'textos.js', 'pantallas.js']) copyFileSync(join(src, f), join(www, f));
writeFileSync(join(www, 'config.js'), readFileSync(join(src, 'config.js'), 'utf8') + `AS_CFG.version = ${JSON.stringify(version)};\n`);

// Los estilos de resultado, dictado y panel SAP viven dentro de la página /sap de la web.
const estilos = readFileSync(join(site, 'sap/index.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/);
if (!estilos) throw new Error('site/sap/index.html ya no tiene su bloque <style>');
writeFileSync(join(www, 'web.css'), estilos[1]);

// Tipografías dentro de la app, para no depender de la red. El hindi usa la del teléfono.
const rangos = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212',
  greek: 'U+0370-03FF'
};
let css = '';
for (const [paquete, familia, conjuntos] of [['jetbrains-mono', 'JetBrains Mono', ['latin', 'greek']], ['space-grotesk', 'Space Grotesk', ['latin']]]) {
  for (const c of conjuntos) for (const peso of [400, 500, 600, 700]) {
    const f = `${paquete}-${c}-${peso}-normal.woff2`;
    copyFileSync(join(aqui, 'node_modules/@fontsource', paquete, 'files', f), join(www, 'fuentes', f));
    css += `@font-face{font-family:'${familia}';font-weight:${peso};src:url(fuentes/${f}) format('woff2');unicode-range:${rangos[c]}}\n`;
  }
}
writeFileSync(join(www, 'fuentes.css'), css);

await build({ entryPoints: [join(src, 'nativo.js')], outfile: join(www, 'nativo.js'), bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome111'] });
console.log('www listo:', www);
