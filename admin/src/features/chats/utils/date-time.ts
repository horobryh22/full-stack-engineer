const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
const dayAndMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });

function formatDay(date: Date, now: Date) {
  const day = dayAndMonth.format(date);
  return date.getFullYear() === now.getFullYear() ? day : `${day} ${date.getFullYear()}`;
}

export function formatChatTime(sentAt: string) {
  const date = new Date(sentAt);
  const now = new Date();
  return date.toDateString() === now.toDateString() ? time.format(date) : formatDay(date, now);
}

export function formatMessageTime(sentAt: string) {
  const date = new Date(sentAt);
  const now = new Date();
  const clock = time.format(date);
  return date.toDateString() === now.toDateString() ? clock : `${formatDay(date, now)}, ${clock}`;
}
