import { telegram } from '../adapters/telegram.js';

const COMMANDS = [
  { name: 'start', description: 'Начать диалог и показать список команд' },
  { name: 'weather', description: 'Погода в городе сейчас: /weather Минск' },
  { name: 'convert', description: 'Перевести сумму в доллары: /convert 100 EUR' },
];

const commandList = () => COMMANDS.map(({ name, description }) => `/${name} — ${description}`).join('\n');

export const commandsUseCase = {
  register() {
    return telegram.setMyCommands(COMMANDS);
  },

  start({ chatId, firstName }) {
    void telegram.sendMessage(chatId, `Привет, ${firstName}!\n\nКоманды:\n${commandList()}`);
  },

  unknown({ chatId }) {
    void telegram.sendMessage(chatId, `Не знаю такую команду. Доступные команды:\n${commandList()}`);
  },
};
