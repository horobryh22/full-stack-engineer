import { telegram } from '../adapters/telegram.js';

const COMMANDS = [
  { name: 'start', description: 'Начать диалог и показать список команд' },
  { name: 'weather', description: 'Погода в городе сейчас: /weather Минск' },
  { name: 'convert', description: 'Перевести сумму в доллары: /convert 100 EUR' },
];

export const commandsUseCase = {
  register() {
    return telegram.setMyCommands(COMMANDS);
  },

  start({ chatId, firstName }) {
    const list = COMMANDS.map(({ name, description }) => `/${name} — ${description}`).join('\n');
    void telegram.sendMessage(
      chatId,
      `Привет, ${firstName}! Я повторяю всё, что ты мне напишешь.\n\nКоманды:\n${list}`,
    );
  },
};
