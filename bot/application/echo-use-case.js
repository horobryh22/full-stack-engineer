import { telegram } from '../adapters/telegram.js';

const REPLY_DELAY_MS = 5_000;

export const echoUseCase = {
  reply({ chatId, text }) {
    setTimeout(() => {
      void telegram.sendMessage(chatId, `Я повторяю за тобой ха-ха-ха: ${text}`);
    }, REPLY_DELAY_MS);
  },
};
