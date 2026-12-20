// Liveness check: answers without secrets or calls to other services, so it works even when the bot's secrets are missing.
export default {
  fetch() {
    return Response.json({ status: 'ok' });
  },
};
