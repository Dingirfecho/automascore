// Puente con el teléfono. Se compila con esbuild a www/nativo.js y se carga antes que app.js.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { SpeechRecognition as Voz } from '@capgo/capacitor-speech-recognition';

window.Telefono = {
  leer: async k => (await Preferences.get({ key: k })).value,
  guardar: (k, v) => Preferences.set({ key: k, value: v }),
  borrar: k => Preferences.remove({ key: k }),
  compartir: async text => {
    try { await Share.share({ text }); } catch { /* la persona cerró el menú */ }
  }
};

// Las webviews no traen dictado: se ofrece el del sistema con la misma interfaz
// que usa la web (Web Speech API), así app.js no cambia.
if (Capacitor.isNativePlatform()) {
  // iOS informa qué idiomas reconoce; Android 13+ devuelve la lista vacía.
  let idiomas = null;
  const elegir = async pedido => {
    idiomas ??= (await Voz.getSupportedLanguages().catch(() => ({ languages: [] }))).languages.map(l => l.replace('_', '-'));
    if (!idiomas.length || idiomas.includes(pedido)) return pedido;
    const base = pedido.slice(0, 2);
    const cercano = { es: ['es-419', 'es-MX', 'es-US', 'es-ES'] }[base] || [];
    return cercano.find(l => idiomas.includes(l)) || idiomas.find(l => l.startsWith(base)) || pedido;
  };

  window.SpeechRecognition = class {
    #oyentes = [];
    #activo = false;

    start() {
      this.#activo = true;
      this.#abrir().catch(() => this.#cerrar('audio-capture'));
    }

    stop() {
      Voz.stop().catch(() => this.#cerrar());
    }

    async #abrir() {
      const { speechRecognition } = await Voz.requestPermissions();
      if (speechRecognition !== 'granted') return this.#cerrar('not-allowed');
      if (!(await Voz.available()).available) return this.#cerrar('service-not-allowed');

      this.#oyentes = await Promise.all([
        Voz.addListener('partialResults', e => {
          const texto = e.accumulatedText || [e.accumulated, e.matches?.[0]].filter(Boolean).join(' ');
          if (texto) this.onresult?.({ results: [Object.assign([{ transcript: texto }], { isFinal: true })] });
        }),
        Voz.addListener('listeningState', e => { if (e.state === 'stopped' || e.status === 'stopped') this.#cerrar(); })
      ]);
      await Voz.start({
        language: await elegir(this.lang),
        partialResults: true,
        addPunctuation: true,
        keepListeningMs: 300000          // Android: seguir escuchando durante las pausas
      });
    }

    #cerrar(error) {
      if (!this.#activo) return;
      this.#activo = false;
      this.#oyentes.forEach(o => o.remove());
      this.#oyentes = [];
      if (error) this.onerror?.({ error });
      this.onend?.();
    }
  };
}
