import { chatHistoryUseCase } from '../../application/chat-history-use-case.ts';
import { jsonResponse } from './json-response.ts';
import { chatHistoryJson } from './chat-history-json.ts';

export const MESSAGES_PATH = '/admin-api/messages';

const INTEGER_PATTERN = /^-?\d+$/;

function parseInteger(value: string) {
  return INTEGER_PATTERN.test(value) ? Number(value) : NaN;
}

export async function messages(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const chatId = searchParams.get('chatId');
  const page = searchParams.get('page');

  const input = {
    chatId: chatId === null ? undefined : parseInteger(chatId),
    page: page === null ? 1 : parseInteger(page),
  };

  if (!chatHistoryUseCase.isValid(input)) {
    return jsonResponse.invalidRequest('page: целое число от 1 до 1000000; chatId: целое число, id диалога');
  }

  const history = await chatHistoryUseCase.messages(input);

  if (!history) {
    return jsonResponse.notFound('Такой страницы нет');
  }

  return jsonResponse.ok({
    items: history.rows.map(chatHistoryJson.message),
    page: input.page,
    pageSize: history.pageSize,
    totalItems: history.totalItems,
    totalPages: history.totalPages,
  });
}
