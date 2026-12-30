create view public.chats_with_last_message with (security_invoker = true) as
select distinct on (chats.id)
  chats.*,
  messages.id as last_message_id,
  messages.role as last_message_role,
  left(messages.text, 100) as last_message_preview,
  messages.sent_at as last_message_sent_at
from public.chats
join public.messages on messages.chat_id = chats.id
order by chats.id, messages.sent_at desc, messages.id desc;

revoke all on public.chats_with_last_message from anon, authenticated;
grant select on public.chats_with_last_message to service_role;
