import { adapter } from '../adapters/telegram.js';

const REPLY_DELAY_MS = 5_000;

export const application = {
  echoMessage({ chatId, text }) {
    setTimeout(() => {
      void adapter.sendMessage(chatId, `Я повторяю за тобой ха-ха-ха: ${text}`);
    }, REPLY_DELAY_MS);
  },
};
