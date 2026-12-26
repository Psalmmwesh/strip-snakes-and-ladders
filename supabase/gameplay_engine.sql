-- After Hours gameplay engine migration
-- Run this AFTER supabase/online_rooms.sql in the After Hours Supabase project.
alter table public.game_rooms
  add column if not exists game_state jsonb not null default '{"turn_index":0,"last_roll":null,"last_player_id":null,"winner_id":null,"last_move":null}'::jsonb;

create or replace function public.start_game(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms%rowtype;
  v_count integer;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  if v_room.host_id <> (select auth.uid()) then raise exception 'Only the host can start the game'; end if;
  if v_room.status <> 'waiting' then raise exception 'This game has already started'; end if;
  select count(*) into v_count from public.game_players where room_id = p_room_id;
  if (v_room.mode = 'couples' and v_count <> 2) or (v_room.mode = 'group' and v_count < 3) then
    raise exception 'Not enough players to start this game';
  end if;
  update public.game_players set position = 1, consecutive_non_six = 0 where room_id = p_room_id;
  update public.game_rooms
    set status = 'playing',
        game_state = jsonb_build_object('turn_index',0,'last_roll',null,'last_player_id',null,'winner_id',null,'last_move',null),
        updated_at = now()
    where id = p_room_id;
  return jsonb_build_object('status','playing');
end;
$$;

create or replace function public.roll_game_turn(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms%rowtype;
  v_players uuid[];
  v_count integer;
  v_turn integer;
  v_player_id uuid;
  v_from integer;
  v_roll integer;
  v_target integer;
  v_to integer;
  v_event text := 'moved forward';
  v_winner uuid := null;
  v_extra boolean := false;
  v_jump integer;
  v_state jsonb;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'This game is not currently playing'; end if;

  select array_agg(id order by joined_at, id) into v_players
  from public.game_players where room_id = p_room_id;
  v_count := coalesce(array_length(v_players, 1), 0);
  if v_count < 2 then raise exception 'Not enough players'; end if;

  v_state := v_room.game_state;
  v_turn := coalesce((v_state->>'turn_index')::integer, 0);
  v_player_id := v_players[(v_turn % v_count) + 1];
  if not exists (select 1 from public.game_players where id = v_player_id and room_id = p_room_id and user_id = (select auth.uid())) then raise exception 'It is not your turn'; end if;

  select position into v_from from public.game_players where id = v_player_id and room_id = p_room_id;
  v_roll := floor(random() * 6)::integer + 1;
  v_target := v_from + v_roll;
  v_to := v_from;

  if v_target > 100 then
    v_event := 'needs an exact roll to reach 100';
  else
    v_to := v_target;
    select destination into v_jump from (values
      (4,14),(9,31),(20,38),(28,84),(40,59),(51,67),(63,81),(71,91),
      (17,7),(54,34),(62,19),(64,60),(87,24),(93,73),(95,75),(99,78)
    ) as jumps(origin,destination) where origin = v_to;
    if v_jump is not null then
      if v_jump > v_to then v_event := 'climbed a ladder'; else v_event := 'slid down a snake'; end if;
      v_to := v_jump;
    end if;
  end if;

  if v_to = 100 then v_winner := v_player_id; v_event := 'won the game'; end if;
  v_extra := (v_roll = 6 and v_winner is null);

  update public.game_players set position = v_to where id = v_player_id;
  v_state := jsonb_build_object(
    'turn_index', case when v_extra or v_winner is not null then v_turn else (v_turn + 1) % v_count end,
    'last_roll', v_roll,
    'last_player_id', v_player_id,
    'winner_id', v_winner,
    'last_move', jsonb_build_object('from',v_from,'to',v_to,'roll',v_roll,'event',v_event)
  );
  update public.game_rooms
    set game_state = v_state,
        status = case when v_winner is null then 'playing' else 'finished' end,
        updated_at = now()
    where id = p_room_id;

  return jsonb_build_object(
    'roll',v_roll,'from_position',v_from,'to_position',v_to,
    'event',v_event,'extra_turn',v_extra,'winner_id',v_winner
  );
end;
$$;

revoke all on function public.start_game(uuid) from public;
revoke all on function public.roll_game_turn(uuid) from public;
grant execute on function public.start_game(uuid) to authenticated;
grant execute on function public.roll_game_turn(uuid) to authenticated;
