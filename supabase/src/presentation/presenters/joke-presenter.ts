const HINT = 'Формат: /joke или /joke <категория>\nНапример: /joke programming';

export const jokePresenter = {
  invalid: () => `🤔 Не понял запрос.\n${HINT}`,

  categoryNotFound: (category: string) => `❌ Не нашёл шуток в категории «${category}».\n${HINT}`,

  unavailable: () => '⚠️ Сервис шуток сейчас недоступен, попробуй позже.',

  joke: ({ text, setup, delivery }: { text?: string; setup?: string; delivery?: string }) => `😄 ${text ?? `${setup}\n\n${delivery}`}`,
};
