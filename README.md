# WhatsApp forward scheduler (demo técnico)

> ⚠️ Este proyecto usa `whatsapp-web.js` (automatización de WhatsApp Web, no oficial). Puede incumplir términos de uso de WhatsApp. Úsalo bajo tu propio riesgo y solo con consentimiento de los participantes.

## Qué hace

Permite definir bloques de reenvío:

- Selecciona una **ventana de tiempo** (inicio-fin).
- Elige un instante **aleatorio dentro de esa ventana**.
- Reenvía una lista de mensajes (`messageIds`) de un chat origen a un chat destino.
- Añade jitter aleatorio entre mensajes para evitar intervalos fijos.

## Instalación

```bash
npm install
```

## Uso

```bash
node src/index.js schedule.example.json
```

Escanea el QR que aparece en consola con la misma cuenta de WhatsApp.

## Formato de configuración

Ver `schedule.example.json`.

Campos por bloque:

- `name`: nombre del bloque.
- `sourceChatId`: ID del chat de origen (ejemplo `521...@c.us`).
- `targetChatId`: ID del chat de destino.
- `windowStart` / `windowEnd`: ventana ISO8601 con zona horaria.
- `messageIds`: IDs exactos de mensajes a reenviar.
- `perMessageMinDelayMs` / `perMessageMaxDelayMs` (opcionales): jitter entre mensajes.

## Limitaciones

- Necesitas mantener sesión válida en WhatsApp Web.
- Los IDs de mensajes/chat se deben obtener previamente (por ejemplo, con scripts de inspección de `whatsapp-web.js`).
- No es una integración oficial de Meta/WhatsApp.
