process.loadEnvFile(new URL('.env', import.meta.url));

const API_URL = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;
const POLL_INTERVAL_MS = 10_000;

let offset = 0;

setInterval(async () => {
  const response = await fetch(`${API_URL}/getUpdates?offset=${offset}`);
  const data = await response.json();

  console.log(JSON.stringify(data, null, 2));

  for (const { message } of data.result ?? []) {
    if (!message?.text) continue;

    await fetch(`${API_URL}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: message.chat.id,
        text: `Я повторяю за тобой ха-ха-ха: ${message.text}`,
      }),
    });
  }

  const lastUpdate = data.result?.at(-1);
  if (lastUpdate) {
    offset = lastUpdate.update_id + 1;
  }
}, POLL_INTERVAL_MS);
