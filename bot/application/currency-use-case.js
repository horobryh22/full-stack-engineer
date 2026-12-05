import { frankfurter } from '../adapters/frankfurter.js';
import { telegram } from '../adapters/telegram.js';

const HINT = 'Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR';

const format = (value, digits = 4) => value.toLocaleString('en-US', { maximumFractionDigits: digits });

export const currencyUseCase = {
  async convert({ chatId, amount, from, to }) {
    const value = Number(amount.replace(',', '.'));
    if (!/^\d+(?:[.,]\d+)?$/.test(amount) || !(value > 0) || !/^[a-z]+$/i.test(from) || !/^[a-z]+$/i.test(to)) {
      await telegram.sendMessage(chatId, `🤔 Не понял запрос.\n${HINT}`);
      return;
    }

    const base = from.toUpperCase();
    const quote = to.toUpperCase();

    try {
      const result = await frankfurter.getRate(base, quote);
      if (result.unknownCurrency) {
        await telegram.sendMessage(chatId, `❌ Не знаю такую валюту (${result.unknownCurrency}).\n${HINT}`);
        return;
      }

      await telegram.sendMessage(
        chatId,
        `💱 ${format(value)} ${base} = ${format(value * result.rate)} ${quote}\n` +
          `Курс на ${result.date}: 1 ${base} = ${format(result.rate, 8)} ${quote}`,
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, '⚠️ Сервис курсов сейчас недоступен, попробуй позже.');
    }
  },
};
