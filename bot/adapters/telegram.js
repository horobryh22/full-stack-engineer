process.loadEnvFile(new URL('../.env', import.meta.url));

const API_URL = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

export const adapter = {
  async getUpdates(offset) {
    const response = await fetch(`${API_URL}/getUpdates?offset=${offset}`);
    return response.json();
  },

  async sendMessage(chatId, text) {
    await fetch(`${API_URL}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  },
};
