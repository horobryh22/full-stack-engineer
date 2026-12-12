import { dogApi } from '../adapters/dog-api.js';
import { telegram } from '../adapters/telegram.js';
import { dogPresenter } from '../presentation/presenters/dog-presenter.js';

export const dogUseCase = {
  async random({ chatId }) {
    let imageUrl;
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
