import { telegram } from '../adapters/telegram.js';

const COMMANDS = [
  { name: 'start', description: 'Приветствие и примеры команд' },
  {
    name: 'convert',
    description: 'Конвертация валют: /convert 100 USD EUR',
    usage: '/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR',
  },
  {
    name: 'weather',
    description: 'Погода в городе сейчас: /weather Минск',
    usage: '/weather <город> — погода сейчас, например /weather Минск',
  },
];

export const commandsUseCase = {
  register() {
    return telegram.setMyCommands(COMMANDS);
  },

  start({ chatId, firstName }) {
    const name = firstName ? `, ${firstName}` : '';
    return telegram.sendMessage(
      chatId,
      `👋 Привет${name}! Я умею конвертировать валюты и показывать погоду.\n` +
        'Попробуй, например:\n/convert 100 USD EUR\n/weather Минск',
    );
  },

  unknown({ chatId }) {
    const usages = COMMANDS.filter(({ usage }) => usage).map(({ usage }) => usage);
    return telegram.sendMessage(chatId, `Рад буду помочь, выбери команду:\n${usages.join('\n')}`);
  },
};
