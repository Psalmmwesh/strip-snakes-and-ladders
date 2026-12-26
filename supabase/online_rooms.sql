-- After Hours: online room foundation
-- Run this in the Supabase SQL Editor after enabling Anonymous Sign-Ins.
create extension if not exists pgcrypto;

create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('couples', 'group')),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 20),
  clothing_category text check (clothing_category in ('male', 'female')),
  deck_category text check (deck_category in ('flirty', 'sexy', 'funny', 'group')),
  position integer not null default 1 check (position between 1 and 100),
  consecutive_non_six integer not null default 0 check (consecutive_non_six >= 0),
  is_host boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create index if not exists game_players_room_id_idx on public.game_players(room_id);
create index if not exists game_rooms_code_status_idx on public.game_rooms(code, status);

create or replace function public.is_game_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.game_players gp
    where gp.room_id = p_room_id and gp.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_game_room_member(uuid) from public;
grant execute on function public.is_game_room_member(uuid) to authenticated;

alter table public.game_rooms enable row level security;
alter table public.game_players enable row level security;

drop policy if exists "waiting rooms can be found by code" on public.game_rooms;
create policy "waiting rooms can be found by code"
on public.game_rooms for select to authenticated
using (status = 'waiting' or host_id = (select auth.uid()) or public.is_game_room_member(id));

drop policy if exists "members can view room players" on public.game_players;
create policy "members can view room players"
on public.game_players for select to authenticated
using (user_id = (select auth.uid()) or public.is_game_room_member(room_id));

drop policy if exists "players can update own preferences" on public.game_players;
create policy "players can update own preferences"
on public.game_players for update to authenticated
using (user_id = (select auth.uid()) and public.is_game_room_member(room_id))
with check (user_id = (select auth.uid()) and public.is_game_room_member(room_id));

create or replace function public.create_game_room(
  p_code text,
  p_mode text,
  p_display_name text,
  p_clothing_category text default null,
  p_deck_category text default 'flirty'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_room_id uuid;
begin
  if v_user_id is null then raise exception 'Sign in is required'; end if;
  if p_code !~ '^[A-Z0-9]{6}$' then raise exception 'Invalid room code'; end if;
  if p_mode not in ('couples', 'group') then raise exception 'Invalid game mode'; end if;
  if char_length(trim(p_display_name)) not between 2 and 20 then raise exception 'Display name must be 2–20 characters'; end if;
  if p_mode = 'group' and p_clothing_category not in ('male', 'female') then raise exception 'Choose a group category'; end if;
  if p_deck_category not in ('flirty', 'sexy', 'funny', 'group') then raise exception 'Invalid deck category'; end if;

  insert into public.game_rooms(code, host_id, mode)
  values (p_code, v_user_id, p_mode)
  returning id into v_room_id;

  insert into public.game_players(room_id, user_id, display_name, clothing_category, deck_category, is_host)
  values (v_room_id, v_user_id, trim(p_display_name), p_clothing_category, p_deck_category, true);

  return v_room_id;
end;
$$;

create or replace function public.join_game_room(
  p_code text,
  p_display_name text,
  p_clothing_category text default null,
  p_deck_category text default 'flirty'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_room public.game_rooms%rowtype;
  v_count integer;
  v_limit integer;
begin
  if v_user_id is null then raise exception 'Sign in is required'; end if;
  if char_length(trim(p_display_name)) not between 2 and 20 then raise exception 'Display name must be 2–20 characters'; end if;
  if p_deck_category not in ('flirty', 'sexy', 'funny', 'group') then raise exception 'Invalid deck category'; end if;

  select * into v_room from public.game_rooms
  where code = upper(trim(p_code)) and status = 'waiting'
  for update;

  if not found then raise exception 'Room not found or game already started'; end if;
  if exists (select 1 from public.game_players where room_id = v_room.id and user_id = v_user_id) then
    return v_room.id;
  end if;

  select count(*) into v_count from public.game_players where room_id = v_room.id;
  v_limit := case when v_room.mode = 'couples' then 2 else 6 end;
  if v_count >= v_limit then raise exception 'This room is full'; end if;
  if v_room.mode = 'group' and p_clothing_category not in ('male', 'female') then
    raise exception 'Choose your group category';
  end if;

  insert into public.game_players(room_id, user_id, display_name, clothing_category, deck_category)
  values (v_room.id, v_user_id, trim(p_display_name), p_clothing_category, p_deck_category);

  return v_room.id;
end;
$$;

revoke all on function public.create_game_room(text, text, text, text, text) from public;
revoke all on function public.join_game_room(text, text, text, text) from public;
grant execute on function public.create_game_room(text, text, text, text, text) to authenticated;
grant execute on function public.join_game_room(text, text, text, text) to authenticated;

-- Only the host can move a room from waiting to playing or finished.
drop policy if exists "host controls room status" on public.game_rooms;
create policy "host controls room status"
on public.game_rooms for update to authenticated
using (host_id = (select auth.uid()))
with check (host_id = (select auth.uid()));

-- Realtime subscriptions for room/player changes.
do $$
begin
  alter publication supabase_realtime add table public.game_rooms;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.game_players;
exception when duplicate_object then null;
end $$;

grant select on public.game_rooms, public.game_players to authenticated;
grant update (status, updated_at) on public.game_rooms to authenticated;
grant update (deck_category, clothing_category) on public.game_players to authenticated;
