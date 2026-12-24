# Apps de iPhone y Android

Usan [Capacitor](https://capacitorjs.com) y comparten el código de la web: `site/app.js`, `site/blueprint.css` y los estilos de `site/sap/index.html` se copian al compilar. Lo propio de la app está en `src/`:

- `textos.js`: textos de las pantallas nuevas y la interfaz en francés, griego e hindi.
- `pantallas.js`: pestañas, permiso antes del primer envío a la IA (lo exige Apple, regla 5.1.2(i)), historial en el teléfono y compartir.
- `nativo.js`: dictado, almacenamiento y menú de compartir del teléfono.

Id: `com.automascore.app`. **No se puede cambiar después de publicar.**

## Antes de usarla

El Worker tiene que aceptar a las apps: `cd worker && wrangler deploy --config wrangler.toml`. Sin eso, toda evaluación falla.

## Comandos (Node 24 o superior)

```bash
cd apps/app
npm install
npm test           # textos completos en los 6 idiomas y Worker con la IA simulada
npm run ios        # abre Xcode
npm run android    # abre Android Studio
```

Íconos: fuentes en `assets/`, se regeneran con `npx @capacitor/assets generate` (con enlaces temporales `ios` y `android` a `../ios` y `../android`).

## GitHub Actions

- **Compilar apps**: corre con cada cambio. Deja un `.apk` de prueba y una captura del simulador de iPhone. No publica nada.
- **Subir Worker**: sube la API y prueba tres evaluaciones reales. Necesita `CLOUDFLARE_API_TOKEN` (plantilla *Edit Cloudflare Workers*).
- **Crear clave de Android**: una sola vez, si no se usó `scripts/crear-clave-android.sh`. Necesita `ANDROID_KEYSTORE_PASSWORD`; el resultado se carga como `ANDROID_KEYSTORE`.
- **Publicar apps**: se lanza a mano, firma y sube a TestFlight y Google Play. Para firmar el iPhone, la clave de Apple tiene que ser de rol Admin. El primer `.aab` de Android hay que subirlo a mano en Play Console.
- **Cargar ficha de Apple** y **Cargar ficha de Google Play**: cargan textos, capturas y contacto desde `store/`. No envían nada a revisión. La de Apple, si la app todavía no existe, solo registra el identificador.

Los secrets que usa cada uno figuran al comienzo de su archivo en `.github/workflows/`. Se cargan en *Settings → Secrets and variables → Actions* o con los scripts de `scripts/`.

Política de privacidad para las fichas de las tiendas: `https://automascore.com/privacy/`.
