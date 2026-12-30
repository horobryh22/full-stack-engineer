import { corsHeaders } from '@supabase/supabase-js/cors';

function error(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status, headers: corsHeaders });
}

export const jsonResponse = {
  ok(body: unknown) {
    return Response.json(body, { headers: corsHeaders });
  },

  preflight() {
    return new Response(null, { status: 204, headers: corsHeaders });
  },

  invalidRequest(message: string) {
    return error(400, 'invalid_request', message);
  },

  notFound(message: string) {
    return error(404, 'not_found', message);
  },

  methodNotAllowed() {
    const response = error(405, 'method_not_allowed', 'Поддерживается только GET');
    response.headers.set('Allow', 'GET, OPTIONS');
    return response;
  },

  internalError() {
    return error(500, 'internal_error', 'Не удалось получить данные');
  },
};
