## Datos comunes

- **Nombre:** AutomaScore (en las dos tiendas y bajo el ícono)
- **Identificador:** com.automascore.app (no se puede cambiar después de la primera subida)
- **Idioma principal:** English. Los otros cinco se agregan como traducciones.
- **Categoría:** Apple: Business (secundaria: Productivity) · Google: Business
- **Precio:** gratis, sin compras dentro de la app, sin publicidad
- **Política de privacidad:** https://automascore.com/privacy/ (se publica al unir la rama `app-movil`)
- **Sitio / soporte:** https://ai-q.fit
- **Cifrado de exportación (Apple):** ya declarado en el proyecto que no usa cifrado propio

## Respuestas propuestas para los formularios

Son declaraciones de quien publica la app: están basadas en lo que hace el código y las confirma Federico antes de enviarlas.

**App Store, privacidad de la app**
- Recoge datos: sí. Seguimiento (tracking): no. Nada vinculado a la identidad.
- User Content, "Other User Content": el texto del proceso se envía a Anthropic, que puede conservarlo hasta 30 días. Uso: App Functionality.
- Usage Data, "Product Interaction": conteo anónimo de evaluaciones. Uso: Analytics.
- Location, "Coarse Location": solo el país, en ese conteo. Uso: Analytics.

**Google Play, seguridad de los datos**
- Recoge datos: sí. Cifrados en tránsito: sí. No comparte datos con terceros (Anthropic y Cloudflare actúan como proveedores del servicio).
- "Other user-generated content": opcional no, funcionamiento de la app.
- "App interactions" y "Approximate location" (país): análisis.
- Pedido de borrado: AutomaScore no guarda el texto y no hay cuentas; el historial se borra dentro de la app.

**Edad y contenido**
- Apple y Google: sin violencia, sexo, drogas, apuestas ni compras. Sin interacción entre usuarios. Público de Google: 18 o más (es una herramienta de trabajo).
- Si preguntan por IA generativa o asistentes: sí, el resultado lo escribe Claude, de Anthropic. La app lo avisa, pide permiso antes del primer envío y cada resultado tiene "Informar un problema", que abre un mail.
- Acceso a la app: todo está disponible sin cuenta.

**Notas para la revisión de Apple (en inglés)**

> No account is needed. Open the app, tap one of the sample chips (for example "Bank statements") and then "Score it". The first time, the app asks for permission to send the text to Anthropic's Claude API through our own server; tap to agree and the score appears in a few seconds. Permission can be withdrawn in the About tab. The microphone is used only when the user taps "Dictate". "Send result on WhatsApp" opens WhatsApp with a prefilled message; the user decides whether to send it. "Book a call" and "Request a quote" are optional contact links for consulting services provided outside the app; nothing is sold in the app.
