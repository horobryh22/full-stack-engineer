import { jokeApi } from '../adapters/joke-api.ts';
import { telegram } from '../adapters/telegram.ts';
import { jokePresenter } from '../presentation/bot/presenters/joke-presenter.ts';

export const jokeUseCase = {
  isValid({ words }: { words: string[] }) {
    return words.length <= 1;
  },

  async random({ chatId, words }: { chatId: number; words: string[] }) {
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
