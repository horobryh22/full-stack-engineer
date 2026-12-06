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

export const commandsPresenter = {
  catalogue: COMMANDS,

  start: ({ firstName }) =>
    `👋 Привет${firstName ? `, ${firstName}` : ''}! Я умею конвертировать валюты и показывать погоду.\n` +
    'Попробуй, например:\n/convert 100 USD EUR\n/weather Минск',

  unknown: () => {
    const usages = COMMANDS.filter(({ usage }) => usage).map(({ usage }) => usage);
    return `Рад буду помочь, выбери команду:\n${usages.join('\n')}`;
  },
};
