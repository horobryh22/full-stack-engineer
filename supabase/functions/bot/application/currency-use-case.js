import { frankfurter } from '../adapters/frankfurter.js';
import { telegram } from '../adapters/telegram.js';
import { currencyPresenter } from '../presentation/presenters/currency-presenter.js';

export const currencyUseCase = {
  isValid({ amount, from, to }) {
    return (
      /^\d+(?:[.,]\d+)?$/.test(amount) &&
      Number(amount.replace(',', '.')) > 0 &&
      /^[a-z]+$/i.test(from) &&
      /^[a-z]+$/i.test(to)
    );
  },

  async convert({ chatId, amount, from, to }) {
    if (!currencyUseCase.isValid({ amount, from, to })) {
      await telegram.sendMessage(chatId, currencyPresenter.invalid());
      return;
    }

    const value = Number(amount.replace(',', '.'));
    const base = from.toUpperCase();
    const quote = to.toUpperCase();

    try {
      const result = await frankfurter.getRate(base, quote);
      if (result.unknownCurrency) {
        await telegram.sendMessage(chatId, currencyPresenter.unknownCurrency(result.unknownCurrency));
        return;
      }

      await telegram.sendMessage(
        chatId,
        currencyPresenter.converted({
          amount: value,
          base,
          quote,
          converted: value * result.rate,
          rate: result.rate,
          date: result.date,
        }),
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, currencyPresenter.unavailable());
    }
  },
};
