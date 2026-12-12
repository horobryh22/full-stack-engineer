const COMMANDS: { name: string; description: string; usage?: string }[] = [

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

  {
    name: 'joke',
    description: 'Случайная шутка: /joke programming',
    usage: '/joke [категория] — шутка, например /joke programming',
  },

  {
    name: 'dog',
    description: 'Случайное фото собаки',
    usage: '/dog — случайное фото собаки',
  },

];

export const commandsPresenter = {
  catalogue: COMMANDS,

  start: ({ firstName }: { firstName?: string }) =>
    `👋 Привет${firstName ? `, ${firstName}` : ''}! Я умею конвертировать валюты, показывать погоду, шутить и присылать фото собак.\n` +
    'Попробуй, например:\n/convert 100 USD EUR\n/weather Минск\n/joke programming\n/dog',

  unknown: () => {
    const usages = COMMANDS.filter(({ usage }) => usage).map(({ usage }) => usage);
    return `Рад буду помочь, выбери команду:\n${usages.join('\n')}`;
  },
};
