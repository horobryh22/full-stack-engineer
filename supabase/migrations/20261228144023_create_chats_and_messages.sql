-- Message log (docs/specs/05-message-log.md), schema: docs/c4/er-diagram.puml

create table public.chats (
  id bigint primary key, -- Telegram chat id
  first_name text not null,
  last_name text,
  username text
);

create type public.message_role as enum ('user', 'assistant');

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id bigint not null references public.chats (id),
  telegram_message_id bigint not null,
  role public.message_role not null,
  text text not null,
  sent_at timestamptz not null,
  -- Telegram may deliver the same message twice; its message ids are unique only within a chat
  unique (chat_id, telegram_message_id)
);

-- Newest messages first: within one chat and across all chats
create index messages_chat_id_sent_at_id_idx on public.messages (chat_id, sent_at desc, id desc);
create index messages_sent_at_id_idx on public.messages (sent_at desc, id desc);

-- Server-side access only: RLS without policies, no privileges for client roles
alter table public.chats enable row level security;
alter table public.messages enable row level security;

revoke all on public.chats, public.messages from anon, authenticated;
grant select, insert, update, delete on public.chats, public.messages to service_role;
