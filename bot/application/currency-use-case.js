import { frankfurter } from '../adapters/frankfurter.js';
import { telegram } from '../adapters/telegram.js';

const TARGET = 'USD';

const round2 = (value) => Math.round(value * 100) / 100;

export const currencyUseCase = {
  async convert({ chatId, amount, currency }) {
    const value = Number(amount.replace(',', '.'));
    if (!currency || !(value > 0)) {
      await telegram.sendMessage(chatId, 'Укажи сумму и валюту: /convert 100 EUR');
      return;
    }

    const code = currency.toUpperCase();
    if (code === TARGET) {
      await telegram.sendMessage(chatId, `${value} ${TARGET} = ${value} ${TARGET}`);
      return;
    }

    try {
      const result = await frankfurter.getRate(code, TARGET);
      if (!result) {
        await telegram.sendMessage(chatId, `Не знаю валюту «${currency}»`);
        return;
      }

      const date = result.date.split('-').reverse().join('.');
      await telegram.sendMessage(
        chatId,
        `${value} ${code} = ${round2(value * result.rate)} ${TARGET} (курс ЕЦБ на ${date})`,
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, 'Не удалось получить курс, попробуй позже');
    }
  },
};
