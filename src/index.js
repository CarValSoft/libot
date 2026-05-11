import fs from 'node:fs';
import { randomInt } from 'node:crypto';
import { Client, LocalAuth } from 'whatsapp-web.js';

const schedulePath = process.argv[2];
if (!schedulePath) {
  console.error('Uso: node src/index.js <schedule.json>');
  process.exit(1);
}

const raw = fs.readFileSync(schedulePath, 'utf8');
const config = JSON.parse(raw);

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

client.on('qr', (qr) => {
  console.log('Escanea este QR en WhatsApp Web para vincular la sesión:');
  console.log(qr);
});

client.on('ready', () => {
  console.log('Cliente listo.');
  programarBloques(config.blocks ?? []);
});

client.on('auth_failure', (err) => {
  console.error('Error de autenticación:', err);
});

client.initialize();

function programarBloques(blocks) {
  if (!blocks.length) {
    console.warn('No hay bloques para programar.');
    return;
  }

  for (const block of blocks) {
    const runAt = seleccionarInstanteAleatorio(block.windowStart, block.windowEnd);
    const delayMs = runAt.getTime() - Date.now();

    if (delayMs <= 0) {
      console.warn(`Bloque ${block.name} omitido (ventana en el pasado).`);
      continue;
    }

    console.log(
      `Bloque "${block.name}" programado para ${runAt.toISOString()} (${Math.round(delayMs / 1000)}s)`
    );

    setTimeout(() => ejecutarBloque(block).catch((e) => console.error(e)), delayMs);
  }
}

function seleccionarInstanteAleatorio(windowStartIso, windowEndIso) {
  const start = new Date(windowStartIso);
  const end = new Date(windowEndIso);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new Error(`Ventana inválida: ${windowStartIso} - ${windowEndIso}`);
  }

  const delta = end.getTime() - start.getTime();
  const offset = randomInt(0, delta + 1);
  return new Date(start.getTime() + offset);
}

async function ejecutarBloque(block) {
  const sourceChatId = block.sourceChatId;
  const targetChatId = block.targetChatId;

  console.log(`Ejecutando bloque "${block.name}".`);

  const sourceChat = await client.getChatById(sourceChatId);
  const targetChat = await client.getChatById(targetChatId);

  for (const msgId of block.messageIds) {
    try {
      const message = await client.getMessageById(msgId);

      // Reenvía el mensaje al chat destino.
      await message.forward(targetChat);

      // Jitter para que no sea un patrón fijo entre cada mensaje.
      const pauseMs = randomInt(block.perMessageMinDelayMs ?? 1200, (block.perMessageMaxDelayMs ?? 3800) + 1);
      await dormir(pauseMs);

      console.log(`Mensaje ${msgId} reenviado a ${targetChat.name ?? targetChatId}.`);
    } catch (err) {
      console.error(`Error reenviando ${msgId}:`, err.message);
    }
  }

  console.log(`Bloque "${block.name}" terminado.`);
}

function dormir(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
