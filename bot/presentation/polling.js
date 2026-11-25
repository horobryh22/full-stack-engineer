import { adapter } from '../adapters/telegram.js';
import { application } from '../application/echo.js';

const POLL_INTERVAL_MS = 10_000;

export const presentation = {
  offset: 0,

  start() {
    setInterval(() => this.poll(), POLL_INTERVAL_MS);
  },

  async poll() {
    const data = await adapter.getUpdates(this.offset);

    console.log(JSON.stringify(data, null, 2));

    for (const { message } of data.result ?? []) {
      if (!message?.text) continue;

      await application.echoMessage({ chatId: message.chat.id, text: message.text });
    }

    const lastUpdate = data.result?.at(-1);
    if (lastUpdate) {
      this.offset = lastUpdate.update_id + 1;
    }
  },
};
