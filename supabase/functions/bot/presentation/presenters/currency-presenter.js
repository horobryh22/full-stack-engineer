const HINT = 'Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR';

const format = (value, digits = 4) => value.toLocaleString('en-US', { maximumFractionDigits: digits });

export const currencyPresenter = {
  invalid: () => `🤔 Не понял запрос.\n${HINT}`,

  unknownCurrency: (code) => `❌ Не знаю такую валюту (${code}).\n${HINT}`,

  unavailable: () => '⚠️ Сервис курсов сейчас недоступен, попробуй позже.',

  converted: ({ amount, base, quote, converted, rate, date }) =>
    `💱 ${format(amount)} ${base} = ${format(converted)} ${quote}\n` +
    `Курс на ${date}: 1 ${base} = ${format(rate, 8)} ${quote}`,
};
