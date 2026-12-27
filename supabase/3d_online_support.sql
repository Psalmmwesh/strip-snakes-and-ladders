-- After Hours: correct off-board entry turns for online gameplay.
-- Apply after online_rooms.sql, gameplay_engine.sql and card_game_system.sql.
-- A player at square 0 must roll a six to enter. A non-six ends their turn
-- without drawing a punishment card. On-board non-sixes still trigger the
-- configured Couples punishment / Group Dare flow.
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
  v_streak integer;
  v_category text;
  v_order jsonb;
  v_removed integer;
  v_clothing text := null;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'This game is not currently playing'; end if;

  v_state := v_room.game_state;
  if coalesce((v_state->>'pending_penalty')::boolean,false) or v_state->'active_card' is not null and v_state->'active_card' <> 'null'::jsonb then
    raise exception 'Resolve the current card before rolling again';
  end if;

  select array_agg(id order by joined_at, id) into v_players
  from public.game_players where room_id = p_room_id;
  v_count := coalesce(array_length(v_players, 1), 0);
  if v_count < 2 then raise exception 'Not enough players'; end if;

  v_turn := coalesce((v_state->>'turn_index')::integer, 0);
  v_player_id := v_players[(v_turn % v_count) + 1];
  if not exists (select 1 from public.game_players where id = v_player_id and room_id = p_room_id and user_id = (select auth.uid())) then raise exception 'It is not your turn'; end if;

  select position, consecutive_non_six, clothing_category
  into v_from, v_streak, v_category
  from public.game_players where id = v_player_id and room_id = p_room_id;

  v_roll := floor(random() * 6)::integer + 1;
  v_target := v_from + v_roll;
  v_to := v_from;

  -- A player at position 0 is still waiting to enter. Only a six places them on square 1.
  if v_from = 0 then
    if v_roll = 6 then
      v_to := 1;
      v_event := 'rolled a six and entered the board at square 1';
    else
      v_event := 'needs a six to enter the board';
    end if;
  elsif v_target > 100 then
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

  if v_to = 100 then
    v_winner := v_player_id;
    v_event := 'won the game';
  end if;

  if v_roll = 6 then
    v_streak := 0;
    v_extra := v_winner is null;
  else
    v_streak := coalesce(v_streak,0) + 1;
    if v_room.mode = 'couples' and v_winner is null and v_streak >= 6 then
      v_order := coalesce(v_state->'clothing_order'->v_player_id::text, '[]'::jsonb);
      v_removed := coalesce((v_state->'clothing_removed'->>v_player_id::text)::integer,0);
      if jsonb_array_length(v_order) > v_removed then
        v_clothing := v_order->>v_removed;
        v_state := jsonb_set(v_state, array['clothing_removed',v_player_id::text], to_jsonb(v_removed + 1), true);
        v_event := v_event || '; clothing penalty: ' || v_clothing;
      end if;
      v_streak := 0;
    end if;
  end if;

  if v_winner is not null then v_extra := false; end if;

  update public.game_players
  set position = v_to, consecutive_non_six = v_streak
  where id = v_player_id and room_id = p_room_id;

  v_state := v_state || jsonb_build_object(
    'turn_index',case when v_roll = 6 or v_winner is not null or v_from > 0 then v_turn else (v_turn + 1) % v_count end,
    'last_roll',v_roll,'last_player_id',v_player_id,'winner_id',v_winner,
    'last_move',jsonb_build_object('from',v_from,'to',v_to,'roll',v_roll,'event',v_event),
    'active_card',null,
    'pending_penalty',(v_roll <> 6 and v_winner is null and v_from > 0),
    'pending_clothing',v_clothing
  );

  update public.game_rooms
  set game_state = v_state,
      status = case when v_winner is null then 'playing' else 'finished' end,
      updated_at = now()
  where id = p_room_id;

  return jsonb_build_object(
    'roll',v_roll,'from_position',v_from,'to_position',v_to,
    'event',v_event,'extra_turn',v_extra,'winner_id',v_winner,
    'requires_card',(v_roll <> 6 and v_winner is null and v_from > 0),
    'clothing_penalty',v_clothing
  );
end;
$$;
