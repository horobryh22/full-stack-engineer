import { dogApi } from '../adapters/dog-api.ts';
import { telegram } from '../adapters/telegram.ts';
import { dogPresenter } from '../presentation/bot/presenters/dog-presenter.ts';

export const dogUseCase = {
  async random({ chatId }: { chatId: number }) {
    let imageUrl: string;
    try {
      imageUrl = await dogApi.getRandomImage();
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, dogPresenter.unavailable());
      return;
    }

    try {
      await telegram.sendPhoto(chatId, imageUrl);
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, dogPresenter.photoNotSent());
    }
  },
};
