import { env } from '../env.ts';

const API_URL = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

export const telegram = {
  async setWebhook(url: string, secretToken: string) {
    const response = await fetch(`${API_URL}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, secret_token: secretToken }),
    });
    const data = await response.json();
    if (!data.ok) throw new Error(`setWebhook failed: ${data.description}`);
  },

  async setMyCommands(commands: { name: string; description: string }[]) {
    const response = await fetch(`${API_URL}/setMyCommands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commands: commands.map(({ name, description }) => ({ command: name, description })),
      }),
    });
    const data = await response.json();
    if (!data.ok) throw new Error(`setMyCommands failed: ${data.description}`);
  },

  async sendPhoto(chatId: number, photoUrl: string) {
    const response = await fetch(`${API_URL}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
    });
    const data = await response.json();
    if (!data.ok) throw new Error(`sendPhoto failed: ${data.description}`);
  },

  async sendMessage(chatId: number, text: string) {
    await fetch(`${API_URL}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  },
};
