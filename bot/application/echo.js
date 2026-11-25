import { adapter } from '../adapters/telegram.js';

export const application = {
  async echoMessage({ chatId, text }) {
    await adapter.sendMessage(chatId, `Я повторяю за тобой ха-ха-ха: ${text}`);
  },
};
