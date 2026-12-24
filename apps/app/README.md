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
- **Publicar apps**: se lanza a mano, firma y sube a TestFlight y Google Play. Necesita los secrets que figuran al comienzo de `.github/workflows/publicar-apps.yml`; se cargan con `scripts/cargar-claves-apple.sh` y `scripts/crear-clave-android.sh`. El primer `.aab` de Android hay que subirlo a mano en Play Console.

Política de privacidad para las fichas de las tiendas: `https://automascore.com/privacy/`.
