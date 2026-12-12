import { jokeApi } from '../adapters/joke-api.js';
import { telegram } from '../adapters/telegram.js';
import { jokePresenter } from '../presentation/presenters/joke-presenter.js';

export const jokeUseCase = {
  isValid({ words }) {
    return words.length <= 1;
  },

  async random({ chatId, words }) {
    if (!jokeUseCase.isValid({ words })) {
      await telegram.sendMessage(chatId, jokePresenter.invalid());
      return;
    }

    const [category = ''] = words;

    try {
      const joke = await jokeApi.getJoke(category);

      if (!joke) {
        await telegram.sendMessage(chatId, jokePresenter.categoryNotFound(category));
        return;
      }

      await telegram.sendMessage(chatId, jokePresenter.joke(joke));
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, jokePresenter.unavailable());
    }
  },
};
