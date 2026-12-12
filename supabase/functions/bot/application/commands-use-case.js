import { telegram } from '../adapters/telegram.js';
import { commandsPresenter } from '../presentation/presenters/commands-presenter.js';

export const commandsUseCase = {
  register() {
    return telegram.setMyCommands(commandsPresenter.catalogue);
  },

  start({ chatId, firstName }) {
    return telegram.sendMessage(chatId, commandsPresenter.start({ firstName }));
  },

  unknown({ chatId }) {
    return telegram.sendMessage(chatId, commandsPresenter.unknown());
  },
};
