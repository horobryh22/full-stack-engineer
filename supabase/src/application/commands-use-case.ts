import { telegram } from '../adapters/telegram.ts';
import { commandsPresenter } from '../presentation/bot/presenters/commands-presenter.ts';

export const commandsUseCase = {
  register() {
    return telegram.setMyCommands(commandsPresenter.catalogue);
  },

  start({ chatId, firstName }: { chatId: number; firstName?: string }) {
    return telegram.sendMessage(chatId, commandsPresenter.start({ firstName }));
  },

  unknown({ chatId }: { chatId: number }) {
    return telegram.sendMessage(chatId, commandsPresenter.unknown());
  },

  withoutText({ chatId }: { chatId: number }) {
    return telegram.sendMessage(chatId, commandsPresenter.unknown(), { log: false });
  },
};
