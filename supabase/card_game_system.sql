-- After Hours: card decks, admin access, card draws and clothing penalties
-- Run AFTER online_rooms.sql and gameplay_engine.sql in the After Hours Supabase project.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists private.game_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.game_admins enable row level security;
revoke all on private.game_admins from public, anon, authenticated;

create or replace function private.is_game_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.game_admins
    where user_id = (select auth.uid())
  );
$$;
revoke all on function private.is_game_admin() from public;
grant execute on function private.is_game_admin() to authenticated;

create or replace function public.is_game_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.is_game_admin(); $$;
revoke all on function public.is_game_admin() from public;
grant execute on function public.is_game_admin() to authenticated;

-- Players begin off the board. A six is required to enter at square 1.
alter table public.game_players alter column position set default 0;
alter table public.game_players drop constraint if exists game_players_position_check;
update public.game_players set position = 0 where position = 1;
alter table public.game_players add constraint game_players_position_check check (position between 0 and 100);

create table if not exists public.game_cards (
  id text primary key default gen_random_uuid()::text,
  card_type text not null check (card_type in ('truth','dare','punishment')),
  category text not null check (category in ('flirty','sexy','funny','group','male','female')),
  prompt text not null check (char_length(trim(prompt)) between 5 and 1000),
  target_category text not null default 'choice' check (target_category in ('self','partner','group','choice')),
  player_category text check (player_category in ('male','female')),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (card_type = 'punishment' and category in ('male','female'))
    or (card_type in ('truth','dare') and category in ('flirty','sexy','funny','group'))
  )
);
create index if not exists game_cards_deck_idx on public.game_cards(card_type, category, enabled);
alter table public.game_cards enable row level security;
revoke all on public.game_cards from anon, authenticated;
grant select, insert, update, delete on public.game_cards to authenticated;

drop policy if exists "players read enabled cards" on public.game_cards;
drop policy if exists "admins read cards" on public.game_cards;
create policy "admins read cards" on public.game_cards
for select to authenticated
using ((select private.is_game_admin()));

drop policy if exists "admins insert cards" on public.game_cards;
create policy "admins insert cards" on public.game_cards
for insert to authenticated
with check ((select private.is_game_admin()));

drop policy if exists "admins update cards" on public.game_cards;
create policy "admins update cards" on public.game_cards
for update to authenticated
using ((select private.is_game_admin()))
with check ((select private.is_game_admin()));

drop policy if exists "admins delete cards" on public.game_cards;
create policy "admins delete cards" on public.game_cards
for delete to authenticated
using ((select private.is_game_admin()));

-- Current organized library from MEMORY.md. Earlier source batches still need review.
insert into public.game_cards (id, card_type, category, prompt, target_category, player_category, enabled)
values
  ('truth-flirty-001','truth','flirty','Who is the person you have been most attracted to in your entire life?','choice',null,true),
  ('truth-flirty-002','truth','flirty','If you could choose only two things for me to wear, what would they be?','choice',null,true),
  ('truth-flirty-003','truth','flirty','Would you rather see me in hot pants or a short skirt?','choice',null,true),
  ('truth-flirty-004','truth','flirty','When was the last time you kissed someone?','choice',null,true),
  ('truth-flirty-005','truth','flirty','What turns you on most about someone you are attracted to?','choice',null,true),
  ('truth-flirty-006','truth','flirty','If you could hook up with any celebrity, who would you choose?','choice',null,true),
  ('truth-flirty-007','truth','flirty','What is your favorite part of your partner''s body?','choice',null,true),
  ('truth-flirty-008','truth','flirty','How do you like to be kissed?','choice',null,true),
  ('truth-flirty-009','truth','flirty','What is one of your go-to flirting moves?','choice',null,true),
  ('truth-flirty-010','truth','flirty','What love language do you most like to receive?','choice',null,true),
  ('truth-flirty-011','truth','flirty','What love language do you most like to give?','choice',null,true),
  ('truth-flirty-012','truth','flirty','Do you prefer to make the first move?','choice',null,true),
  ('truth-flirty-013','truth','flirty','What was your first crush, and do you still remember why?','choice',null,true),
  ('truth-flirty-014','truth','flirty','What is your flirting style when you genuinely like someone?','choice',null,true),
  ('truth-flirty-015','truth','flirty','What is the biggest green flag you look for early in a relationship?','choice',null,true),
  ('truth-flirty-016','truth','flirty','What is your ideal first-date atmosphere?','choice',null,true),
  ('truth-flirty-017','truth','flirty','What romantic gesture always works on you?','choice',null,true),
  ('truth-flirty-018','truth','flirty','What is the fastest way someone has ever won you over?','choice',null,true),
  ('truth-flirty-019','truth','flirty','Have you ever caught feelings because of good banter alone?','choice',null,true),
  ('truth-flirty-020','truth','flirty','What texting habit makes you feel closer to someone?','choice',null,true),
  ('truth-flirty-021','truth','flirty','What small thing can make a first date feel promising?','choice',null,true),
  ('truth-flirty-022','truth','flirty','What dating red flag have you learned to spot early?','choice',null,true),
  ('truth-flirty-023','truth','flirty','Do you believe in instant chemistry, or does attraction grow for you?','choice',null,true),
  ('truth-flirty-024','truth','flirty','What is your favorite way for someone to show romantic interest?','choice',null,true),
  ('truth-flirty-025','truth','flirty','What compliment do you secretly love hearing?','choice',null,true),
  ('truth-flirty-026','truth','flirty','What is your biggest dating pet peeve?','choice',null,true),
  ('truth-flirty-027','truth','flirty','What is the most attractive personality trait someone can have?','choice',null,true),
  ('truth-flirty-028','truth','flirty','Have you ever had a crush that surprised you?','choice',null,true),
  ('truth-flirty-029','truth','flirty','What can someone do that gives you instant butterflies?','choice',null,true),
  ('truth-flirty-030','truth','flirty','What is something that feels more intimate than people expect?','choice',null,true),
  ('truth-flirty-031','truth','flirty','What is the smoothest thing you have ever said while flirting?','choice',null,true),
  ('truth-sexy-001','truth','sexy','Have you ever been submissive for someone in the bedroom?','choice',null,true),
  ('truth-sexy-002','truth','sexy','Do you own any sex toys?','choice',null,true),
  ('truth-sexy-003','truth','sexy','Have you ever had sex in public? Would you want to try it?','choice',null,true),
  ('truth-sexy-004','truth','sexy','Tell me about a really embarrassing sexual experience involving you.','choice',null,true),
  ('truth-sexy-005','truth','sexy','Have you ever worn clothing traditionally associated with another gender?','choice',null,true),
  ('truth-sexy-006','truth','sexy','How old were you when you first masturbated?','choice',null,true),
  ('truth-sexy-007','truth','sexy','Have you ever refused to perform oral sex on a partner? Why?','choice',null,true),
  ('truth-sexy-008','truth','sexy','Would you ever consider making an adult film?','choice',null,true),
  ('truth-sexy-009','truth','sexy','Have you ever tried anal sex?','choice',null,true),
  ('truth-sexy-010','truth','sexy','Have you ever paid someone for sex?','choice',null,true),
  ('truth-sexy-011','truth','sexy','What would you do if you found out your partner used to do sex work?','choice',null,true),
  ('truth-sexy-012','truth','sexy','Men: Have you ever wished you had a larger penis? Women: Have you ever wished you had larger breasts?','choice',null,true),
  ('truth-sexy-013','truth','sexy','If you had to choose between a partner with visibly enhanced breasts and a partner with small natural breasts, which would you choose, and why?','choice',null,true),
  ('truth-sexy-014','truth','sexy','What kinds of sexual role-play have you tried before?','choice',null,true),
  ('truth-sexy-015','truth','sexy','Men: If women were willing to pay you for sex, would you consider becoming a sex worker?','choice',null,true),
  ('truth-sexy-016','truth','sexy','What is the most orgasms you have ever had in a single day?','choice',null,true),
  ('truth-sexy-017','truth','sexy','If someone you considered your ideal partner said they would only have sex with you if you both tried a sexual practice you were uncomfortable with, how would you respond?','choice',null,true),
  ('truth-sexy-018','truth','sexy','What is the longest period you have gone without masturbating?','choice',null,true),
  ('truth-sexy-019','truth','sexy','Has a partner ever laughed at you during sex?','choice',null,true),
  ('truth-sexy-020','truth','sexy','If you had to choose, would you prefer a partner with an attractive face and a body you did not find attractive, or a partner with a less attractive face and a body you found attractive?','choice',null,true),
  ('truth-sexy-021','truth','sexy','Men: If a woman said she would consider trying a sexual activity with you only if you first tried it with a strap-on, how would you respond?','choice',null,true),
  ('truth-sexy-022','truth','sexy','Have you ever been completely rejected by someone you were interested in?','choice',null,true),
  ('truth-sexy-023','truth','sexy','What kind of adult content do you enjoy or dislike, and why?','choice',null,true),
  ('truth-sexy-024','truth','sexy','Is there someone most people find unattractive whom you find attractive?','choice',null,true),
  ('truth-sexy-025','truth','sexy','Is there someone most people find attractive whom you do not find attractive?','choice',null,true),
  ('truth-sexy-026','truth','sexy','What is the biggest age difference between you and someone you have kissed, dated, or slept with?','choice',null,true),
  ('truth-sexy-027','truth','sexy','What was the quickest you have ever reached orgasm?','choice',null,true),
  ('truth-sexy-028','truth','sexy','Have you ever said no to a partner''s sexual idea? What was it?','choice',null,true),
  ('truth-sexy-029','truth','sexy','If you knew you had only a short time left to live, would you tell your crush that you loved them?','choice',null,true),
  ('truth-sexy-030','truth','sexy','What is the largest penis you have ever seen in real life?','choice',null,true),
  ('truth-sexy-031','truth','sexy','What is the most satisfying orgasm you have ever experienced?','choice',null,true),
  ('truth-sexy-032','truth','sexy','Men: If you had to choose between dating a woman 24 inches shorter than you or a woman 12 inches taller than you, which would you choose?','choice',null,true),
  ('truth-sexy-033','truth','sexy','Women: If you had to choose between dating a man 4 inches shorter than you or a man 18 inches taller than you, which would you choose?','choice',null,true),
  ('truth-sexy-034','truth','sexy','Describe the last piece of erotic fiction you read.','choice',null,true),
  ('truth-sexy-035','truth','sexy','Have you ever considered exploring consensual swinging?','choice',null,true),
  ('truth-sexy-036','truth','sexy','What do you think is the most attractive part of a man''s or woman''s body?','choice',null,true),
  ('truth-sexy-037','truth','sexy','What is the boldest or most adventurous thing you have ever done sexually?','choice',null,true),
  ('truth-sexy-038','truth','sexy','When have you felt the strongest sexual attraction or desire?','choice',null,true),
  ('truth-sexy-039','truth','sexy','What is the most unexpected thing that turns you on?','choice',null,true),
  ('truth-sexy-040','truth','sexy','Tell everyone about the best sexual experience you have ever had.','choice',null,true),
  ('truth-sexy-041','truth','sexy','If you could have a consensual threesome, would you prefer two men and one woman or two women and one man? Why?','choice',null,true),
  ('truth-sexy-042','truth','sexy','Have you ever kissed more than one person from the same family?','choice',null,true),
  ('truth-sexy-043','truth','sexy','Have you ever regretted having sex with someone immediately afterward?','choice',null,true),
  ('truth-sexy-044','truth','sexy','Have you ever had sex with someone before you had even kissed them?','choice',null,true),
  ('truth-sexy-045','truth','sexy','Have you ever wanted to have sex with someone you would never want to date?','choice',null,true),
  ('truth-sexy-046','truth','sexy','When was the last time you cheated on someone?','choice',null,true),
  ('truth-sexy-047','truth','sexy','When was the last time you watched porn or other adult content?','choice',null,true),
  ('truth-sexy-048','truth','sexy','Tell me a true sexual experience you have never shared with anyone before.','choice',null,true),
  ('truth-sexy-049','truth','sexy','When was the last time you masturbated?','choice',null,true),
  ('truth-sexy-050','truth','sexy','Have you ever swallowed a partner''s ejaculate?','choice',null,true),
  ('truth-sexy-051','truth','sexy','If you could change genders for one day, what is the first thing you would do?','choice',null,true),
  ('truth-sexy-052','truth','sexy','What is the furthest you have ever gone with someone the first time you met?','choice',null,true),
  ('truth-sexy-053','truth','sexy','When was the last time you went skinny-dipping?','choice',null,true),
  ('truth-sexy-054','truth','sexy','What is the dirtiest dream you have ever had?','choice',null,true),
  ('truth-sexy-055','truth','sexy','Have you ever had a same-sex experience?','choice',null,true),
  ('truth-sexy-056','truth','sexy','If you could add four inches to either your height or your penis, which would you choose?','choice',null,true),
  ('truth-sexy-057','truth','sexy','Who do you think about during sex other than your current partner, if anyone?','choice',null,true),
  ('truth-sexy-058','truth','sexy','When was the last time you had an erection?','choice',null,true),
  ('truth-sexy-059','truth','sexy','Have you ever dominated someone in an intimate situation?','choice',null,true),
  ('truth-sexy-060','truth','sexy','Would you rather have sex that is usually average every day or amazing sex once a month?','choice',null,true),
  ('truth-sexy-061','truth','sexy','Would you prefer a partner with little sexual experience or a partner with extensive experience?','choice',null,true),
  ('truth-sexy-062','truth','sexy','How often do you masturbate?','choice',null,true),
  ('truth-sexy-063','truth','sexy','What do you fantasize about when you masturbate?','choice',null,true),
  ('truth-sexy-064','truth','sexy','Would you be interested in watching adult content with your partner?','choice',null,true),
  ('truth-sexy-065','truth','sexy','What was your hottest sexual experience before your current relationship?','choice',null,true),
  ('truth-sexy-066','truth','sexy','Do you enjoy the idea of being tied up or tying up a consenting partner?','choice',null,true),
  ('truth-sexy-067','truth','sexy','What is the hottest memory you have of your current partner?','choice',null,true),
  ('truth-sexy-068','truth','sexy','What is one thing you have been wanting your partner to try with you in bed?','choice',null,true),
  ('truth-sexy-069','truth','sexy','How did you first discover masturbation?','choice',null,true),
  ('truth-sexy-070','truth','sexy','What is your favorite way to be touched?','choice',null,true),
  ('truth-sexy-071','truth','sexy','What is one sexual experience or activity on your bucket list?','choice',null,true),
  ('truth-sexy-072','truth','sexy','What does sexual chemistry mean to you?','choice',null,true),
  ('truth-sexy-073','truth','sexy','What is the kinkiest thing you have ever tried in bed?','choice',null,true),
  ('truth-sexy-074','truth','sexy','Do you consider yourself a particularly sexual person?','choice',null,true),
  ('truth-sexy-075','truth','sexy','Do you prefer breasts or buttocks?','choice',null,true),
  ('truth-sexy-076','truth','sexy','What is your favorite position for intimacy?','choice',null,true),
  ('truth-sexy-077','truth','sexy','What is your favorite kind of foreplay?','choice',null,true),
  ('truth-sexy-078','truth','sexy','What are your thoughts on BDSM?','choice',null,true),
  ('truth-sexy-079','truth','sexy','What are your thoughts on using sex toys with a partner?','choice',null,true),
  ('truth-sexy-080','truth','sexy','If you could choose only one position for the rest of your life, which would it be?','choice',null,true),
  ('truth-sexy-081','truth','sexy','What is the most inconvenient situation in which you have felt turned on?','choice',null,true),
  ('truth-sexy-082','truth','sexy','If you could make three wishes for your intimate life, what would they be?','choice',null,true),
  ('truth-sexy-083','truth','sexy','What is the naughtiest thing you have ever done?','choice',null,true),
  ('truth-sexy-084','truth','sexy','What is the most outrageous sexual dream you have ever had?','choice',null,true),
  ('truth-sexy-085','truth','sexy','How would you rate your sex drive on a scale from one to ten?','choice',null,true),
  ('truth-sexy-086','truth','sexy','If you could invent a sex toy, what would it do?','choice',null,true),
  ('truth-sexy-087','truth','sexy','Have you ever kissed more than one person in the same day?','choice',null,true),
  ('truth-sexy-088','truth','sexy','Have you ever had a crush on someone you felt you should not pursue?','choice',null,true),
  ('truth-sexy-089','truth','sexy','Have you ever had feelings for two people at once?','choice',null,true),
  ('truth-sexy-090','truth','sexy','Have you ever lied about being single or being in a relationship?','choice',null,true),
  ('truth-sexy-091','truth','sexy','If you opened up your relationship by mutual agreement, who would be the first person you would want to date?','choice',null,true),
  ('truth-sexy-092','truth','sexy','Have you ever caught feelings for someone you initially considered casual?','choice',null,true),
  ('truth-sexy-093','truth','sexy','What is the messiest romantic situation you have willingly walked into?','choice',null,true),
  ('truth-sexy-094','truth','sexy','Have you ever gone on a date while already interested in someone else?','choice',null,true),
  ('truth-sexy-095','truth','sexy','Have you ever kept talking to someone even though you knew it would not end well?','choice',null,true),
  ('truth-sexy-096','truth','sexy','What is the most inconvenient crush you have had as an adult?','choice',null,true),
  ('truth-sexy-097','truth','sexy','Have you ever flirted your way into or out of a situation?','choice',null,true),
  ('truth-sexy-098','truth','sexy','What is a relationship rule you have broken, and would you do it again?','choice',null,true),
  ('truth-sexy-099','truth','sexy','Have you ever wanted someone more because they were unavailable?','choice',null,true),
  ('truth-sexy-100','truth','sexy','What is the boldest dating decision you have ever made?','choice',null,true),
  ('truth-sexy-101','truth','sexy','Have you ever gone back to someone you swore you were done with?','choice',null,true),
  ('truth-sexy-102','truth','sexy','What is the fastest you have ever caught feelings?','choice',null,true),
  ('truth-sexy-103','truth','sexy','Who is your biggest dating what-if?','choice',null,true),
  ('truth-sexy-104','truth','sexy','What dating choice would you defend even if everyone judged you?','choice',null,true),
  ('truth-sexy-105','truth','sexy','Have you ever ignored red flags because the chemistry was too good?','choice',null,true),
  ('truth-funny-001','truth','funny','What is the most embarrassing thing you have done on a date that still haunts you?','choice',null,true),
  ('truth-funny-002','truth','funny','What dating habit do you swear you will stop but keep repeating?','choice',null,true),
  ('truth-funny-003','truth','funny','What is the worst excuse you have used to cancel plans?','choice',null,true),
  ('truth-funny-004','truth','funny','Have you ever investigated someone''s online profile so thoroughly that you surprised yourself?','choice',null,true),
  ('truth-funny-005','truth','funny','What is the cringiest thing you have said while trying to flirt?','choice',null,true),
  ('truth-funny-006','truth','funny','What is the most unhinged thing you have done after one good date?','choice',null,true),
  ('truth-funny-007','truth','funny','Have you ever pretended to like something just to impress someone?','choice',null,true),
  ('truth-funny-008','truth','funny','What dating dealbreaker do you claim to have but never enforce?','choice',null,true),
  ('truth-funny-009','truth','funny','What is the pettiest reason you have lost interest in someone?','choice',null,true),
  ('truth-funny-010','truth','funny','Have you ever overanalyzed a text that clearly meant nothing?','choice',null,true),
  ('truth-funny-011','truth','funny','What is the worst place you have run into someone you were dating?','choice',null,true),
  ('truth-funny-012','truth','funny','What is the fastest you have ever gotten the ick?','choice',null,true),
  ('truth-funny-013','truth','funny','Have you ever searched for someone online and immediately wished you had not?','choice',null,true),
  ('truth-funny-014','truth','funny','What is a date you knew was a bad idea but agreed to anyway?','choice',null,true),
  ('truth-funny-015','truth','funny','What dating-app bio line makes you immediately swipe left?','choice',null,true),
  ('truth-funny-016','truth','funny','Have you ever stayed on a date just to be polite?','choice',null,true),
  ('truth-funny-017','truth','funny','What is the funniest misunderstanding you have had while dating?','choice',null,true),
  ('truth-funny-018','truth','funny','What is something you pretended was casual that absolutely was not?','choice',null,true),
  ('truth-funny-019','truth','funny','What dating opinion of yours would start an argument in the group chat?','choice',null,true),
  ('truth-group-001','truth','group','Tell the group two lies and one truth, and see if they can figure out which statement is true.','choice',null,true),
  ('truth-group-002','truth','group','Who in this room would you never let set you up with someone?','choice',null,true),
  ('truth-group-003','truth','group','Who here do you think has the most stories they have not told?','choice',null,true),
  ('truth-group-004','truth','group','Who in this room would survive longest on a reality dating show?','choice',null,true),
  ('truth-group-005','truth','group','Who here would you trust the least with a secret?','choice',null,true),
  ('truth-group-006','truth','group','Who in this room do you think is the biggest flirt?','choice',null,true),
  ('truth-group-007','truth','group','Who here would you call first if you needed to stir a little drama?','choice',null,true),
  ('truth-group-008','truth','group','Who in this room do you think has the boldest dating taste?','choice',null,true),
  ('truth-group-009','truth','group','Who here would absolutely fall in love on vacation?','choice',null,true),
  ('truth-group-010','truth','group','Who in this room would screenshot your text immediately?','choice',null,true),
  ('truth-group-011','truth','group','Who here do you think gets away with the most?','choice',null,true),
  ('truth-group-012','truth','group','Who in this room do you think has the most unread texts?','choice',null,true),
  ('truth-group-013','truth','group','Who here would you least want giving you dating advice?','choice',null,true),
  ('truth-group-014','truth','group','Who in this room secretly loves chaos?','choice',null,true),
  ('truth-group-015','truth','group','Who here would thrive most in a group-chat argument?','choice',null,true),
  ('truth-group-016','truth','group','Who in this room would you trust to tell you the harsh truth?','choice',null,true),
  ('truth-group-017','truth','group','Who here do you think is the hardest to read?','choice',null,true),
  ('truth-group-018','truth','group','Who in this room would accidentally spill a secret?','choice',null,true),
  ('truth-group-019','truth','group','Who here would you want on your side in a messy situation?','choice',null,true),
  ('truth-group-020','truth','group','Who in this room do you think has the best poker face?','choice',null,true),
  ('truth-group-021','truth','group','Who here is most likely to win an argument even when they are wrong?','choice',null,true),
  ('dare-flirty-001','dare','flirty','Hit on your partner as though you are meeting for the first time.','choice',null,true),
  ('dare-flirty-002','dare','flirty','Show your partner what you want to say using only emojis.','choice',null,true),
  ('dare-flirty-003','dare','flirty','Send your partner a flirty voice note from the other room.','choice',null,true),
  ('dare-flirty-004','dare','flirty','Try your best pickup line on your partner.','choice',null,true),
  ('dare-flirty-005','dare','flirty','Give your partner a passionate kiss, if you both want one.','choice',null,true),
  ('dare-flirty-006','dare','flirty','Sing your partner a sexy ballad.','choice',null,true),
  ('dare-flirty-007','dare','flirty','Read a short, playful romantic passage aloud to your partner.','choice',null,true),
  ('dare-flirty-008','dare','flirty','Give someone in the room a genuine compliment without overthinking it.','choice',null,true),
  ('dare-flirty-009','dare','flirty','Make eye contact with the person to your left for 15 seconds without laughing.','choice',null,true),
  ('dare-flirty-010','dare','flirty','Send a random emoji to a consenting player in the room.','choice',null,true),
  ('dare-flirty-011','dare','flirty','Act out what your ideal first date looks like—no explaining.','choice',null,true),
  ('dare-flirty-012','dare','flirty','Pick a song you would put on to set a flirty mood.','choice',null,true),
  ('dare-flirty-013','dare','flirty','Describe your perfect romantic movie moment in one sentence.','choice',null,true),
  ('dare-flirty-014','dare','flirty','Give your best confident walk across the room.','choice',null,true),
  ('dare-flirty-015','dare','flirty','Tell someone in the room one thing you admire about their vibe.','choice',null,true),
  ('dare-flirty-016','dare','flirty','Pretend you are introducing yourself on a first date—confidence only.','choice',null,true),
  ('dare-flirty-017','dare','flirty','Send a flirty emoji to a consenting player in the room.','choice',null,true),
  ('dare-flirty-018','dare','flirty','Repeat the hottest compliment you have ever received like you are bragging.','choice',null,true),
  ('dare-flirty-019','dare','flirty','Choose someone and say what makes them instantly likable.','choice',null,true),
  ('dare-flirty-020','dare','flirty','Recreate your go-to “I’m interested” body-language move.','choice',null,true),
  ('dare-flirty-021','dare','flirty','Pick a word you think is underratedly romantic and explain why.','choice',null,true),
  ('dare-flirty-022','dare','flirty','Make up a flirty—but harmless—nickname for yourself.','choice',null,true),
  ('dare-flirty-023','dare','flirty','Tell the group what kind of date would immediately win you over.','choice',null,true),
  ('dare-flirty-024','dare','flirty','Give a dramatic reading of a totally normal sentence.','choice',null,true),
  ('dare-flirty-025','dare','flirty','Choose someone and guess what their ideal date vibe is.','choice',null,true),
  ('dare-flirty-026','dare','flirty','If everyone involved is comfortable, hold hands with the person next to you for the rest of the round.','choice',null,true),
  ('dare-flirty-027','dare','flirty','Give your best subtle smile—the kind that says “I know something you don’t.”','choice',null,true),
  ('dare-sexy-001','dare','sexy','Give your partner a playful striptease, keeping whatever boundaries you both agree on.','choice',null,true),
  ('dare-sexy-002','dare','sexy','Do a belly dance for your partner.','choice',null,true),
  ('dare-sexy-003','dare','sexy','Give your partner a lap dance, if they are comfortable with it.','choice',null,true),
  ('dare-sexy-004','dare','sexy','Make your partner a drink while wearing an outfit they choose for you.','choice',null,true),
  ('dare-sexy-005','dare','sexy','Let your partner place a little chocolate syrup on your hand; taste it together.','choice',null,true),
  ('dare-sexy-006','dare','sexy','Read a romantic or sensual passage aloud to your partner.','choice',null,true),
  ('dare-sexy-007','dare','sexy','If you both want to, go skinny-dipping in a private, safe, permitted place.','choice',null,true),
  ('dare-sexy-008','dare','sexy','With clear agreement, let your partner tie a loose, easy-to-remove scarf around your wrists; keep hands free enough to signal and stop immediately.','choice',null,true),
  ('dare-sexy-009','dare','sexy','Let your partner tie a loose, easy-to-remove scarf around your wrists, if you are comfortable; agree on a stop signal first.','choice',null,true),
  ('dare-sexy-010','dare','sexy','Give your partner a relaxing massage.','choice',null,true),
  ('dare-sexy-011','dare','sexy','Let your partner choose a playful outfit for you to wear for the next round.','choice',null,true),
  ('dare-sexy-012','dare','sexy','Put on an outfit or lingerie that makes you feel confident, if you are comfortable.','choice',null,true),
  ('dare-sexy-013','dare','sexy','Have a playful pillow fight while wearing comfortable clothes.','choice',null,true),
  ('dare-sexy-014','dare','sexy','Find a coin hidden in an agreed pocket or folded piece of clothing—no unwanted touching.','choice',null,true),
  ('dare-sexy-015','dare','sexy','Act out a deliberately over-the-top fake orgasm for 20 seconds.','choice',null,true),
  ('dare-sexy-016','dare','sexy','Pretend to give a banana a dramatic, silly movie-star kiss—keep it comedic.','choice',null,true),
  ('dare-sexy-017','dare','sexy','Give a pillow your most dramatic romantic movie kiss.','choice',null,true),
  ('dare-sexy-018','dare','sexy','Act out a romantic movie embrace with sound effects, without imitating explicit sexual activity.','choice',null,true),
  ('dare-sexy-019','dare','sexy','With your partner''s permission, take turns offering a small, non-alcoholic body-shot-style treat from a safe, easy-to-clean spot such as a hand or forearm.','choice',null,true),
  ('dare-sexy-020','dare','sexy','Give your partner a relaxing massage using skin-safe massage oil, avoiding sensitive areas unless specifically agreed.','choice',null,true),
  ('dare-sexy-021','dare','sexy','Twerk for 15 seconds.','choice',null,true),
  ('dare-sexy-022','dare','sexy','Give your partner a foot massage.','choice',null,true),
  ('dare-sexy-023','dare','sexy','Let your partner guide you around a clear, obstacle-free room while you wear a comfortable blindfold; agree on a stop signal.','choice',null,true),
  ('dare-sexy-024','dare','sexy','Guide your blindfolded partner slowly around a clear, obstacle-free room, checking in as you go.','choice',null,true),
  ('dare-sexy-025','dare','sexy','Do a playful pretend phone-flirtation scene with your partner—do not call an actual service.','choice',null,true),
  ('dare-sexy-026','dare','sexy','Film a pretend creator-style clip together that stays fully clothed and is not uploaded or shared.','choice',null,true),
  ('dare-sexy-027','dare','sexy','Make your best exaggerated romantic face for 20 seconds.','choice',null,true),
  ('dare-sexy-028','dare','sexy','Demonstrate how to put on a condom using a model or prop, if available.','choice',null,true),
  ('dare-sexy-029','dare','sexy','Choose a small, safe ice-cube challenge on your hand or forearm for 10 seconds; stop if uncomfortable.','choice',null,true),
  ('dare-sexy-030','dare','sexy','Use washable finger paint to decorate your own hand or forearm, or your partner''s only with permission.','choice',null,true),
  ('dare-sexy-031','dare','sexy','Whisper the cheekiest line you can think of to your partner.','choice',null,true),
  ('dare-sexy-032','dare','sexy','Give your partner a passionate kiss, if you both consent.','choice',null,true),
  ('dare-sexy-033','dare','sexy','Act out an iconic romantic scene from a movie.','choice',null,true),
  ('dare-sexy-034','dare','sexy','Tell your partner a memorable or funny intimate story you are comfortable sharing.','choice',null,true),
  ('dare-sexy-035','dare','sexy','Let your partner place a little whipped cream on your hand or forearm for you to taste.','choice',null,true),
  ('dare-sexy-036','dare','sexy','Give your partner a warm, relaxing massage using a comfortably warm towel—never hot wax.','choice',null,true),
  ('dare-sexy-037','dare','sexy','Choose a playful accessory or outfit together that makes you feel confident.','choice',null,true),
  ('dare-sexy-038','dare','sexy','Eat a piece of fruit as dramatically and theatrically as you can.','choice',null,true),
  ('dare-sexy-039','dare','sexy','Demonstrate a silly, exaggerated version of a foot massage.','choice',null,true),
  ('dare-sexy-040','dare','sexy','Show how you would playfully spank a pillow, or discuss a boundary you would want respected before trying anything with a partner.','choice',null,true),
  ('dare-sexy-041','dare','sexy','Choose a massage tool or other intimate accessory you would be curious to explore together, and explain why; no one has to use it.','choice',null,true),
  ('dare-sexy-042','dare','sexy','Choose a soft, comfortable accessory and explain what would make an intimate activity feel safe and enjoyable.','choice',null,true),
  ('dare-sexy-043','dare','sexy','Try a short, consensual role-play scene with your partner, using a scenario you both agree on.','choice',null,true),
  ('dare-sexy-044','dare','sexy','Choose a romantic or intimate item you might enjoy trying together and explain your choice; no purchase is required.','choice',null,true),
  ('dare-sexy-045','dare','sexy','Lean in and say one word you would only use when flirting.','choice',null,true),
  ('dare-sexy-046','dare','sexy','Send a 😏 emoji to a consenting player in the game.','choice',null,true),
  ('dare-sexy-047','dare','sexy','Say one flirty sentence you would feel confident texting someone.','choice',null,true),
  ('dare-sexy-048','dare','sexy','Pick a song you would put on to set a mood and play 10 seconds of it.','choice',null,true),
  ('dare-sexy-049','dare','sexy','Give someone a compliment that is not about their appearance.','choice',null,true),
  ('dare-sexy-050','dare','sexy','Say someone''s name in your flirtiest tone.','choice',null,true),
  ('dare-sexy-051','dare','sexy','Show a picture of an outfit you have worn that made you feel attractive (only if you are comfortable sharing it).','choice',null,true),
  ('dare-sexy-052','dare','sexy','Read a song lyric you think is secretly sexy.','choice',null,true),
  ('dare-sexy-053','dare','sexy','Strike a pose you would do if someone said, “Okay, work it.”','choice',null,true),
  ('dare-sexy-054','dare','sexy','Send a single “hey” to a consenting player in the game.','choice',null,true),
  ('dare-sexy-055','dare','sexy','Change one small thing about your appearance like you are getting ready to be noticed.','choice',null,true),
  ('dare-sexy-056','dare','sexy','Give your best “I know I look good” smile.','choice',null,true),
  ('dare-sexy-057','dare','sexy','Pick a celebrity and say why they are attractive—in one sentence.','choice',null,true),
  ('dare-sexy-058','dare','sexy','Let someone else rewrite your dating-app bio; you can keep it as a joke for the rest of the game, without posting it.','choice',null,true),
  ('dare-sexy-059','dare','sexy','Say one thing that instantly boosts your confidence.','choice',null,true),
  ('dare-sexy-060','dare','sexy','Choose a word you think sounds sexy and say it out loud.','choice',null,true),
  ('dare-sexy-061','dare','sexy','Describe your vibe like you are the mysterious love interest in a rom-com.','choice',null,true),
  ('dare-sexy-062','dare','sexy','Give someone a playful nickname.','choice',null,true),
  ('dare-sexy-063','dare','sexy','Say “your turn” in your flirtiest voice.','choice',null,true),
  ('dare-sexy-064','dare','sexy','Pick one item you are wearing and explain why it makes you feel good.','choice',null,true),
  ('dare-sexy-065','dare','sexy','Pass a candy or grape to your partner using only your lips, if you both want to try.','choice',null,true),
  ('dare-sexy-066','dare','sexy','Try to turn your partner on with words, expressions, or dancing without touching them; keep it playful and respect their response.','choice',null,true),
  ('dare-sexy-067','dare','sexy','Offer to help your partner wash their hair or shoulders during a private shower, if you both feel comfortable; keep the floor safe and stop if either person wants to.','choice',null,true),
  ('dare-sexy-068','dare','sexy','Give your partner a hickey only if they explicitly agree, choosing a spot they are comfortable with.','choice',null,true),
  ('dare-sexy-069','dare','sexy','Describe or demonstrate a favorite intimate position using a pillow or neutral pose, without getting explicit; your partner can pass.','choice',null,true),
  ('dare-sexy-070','dare','sexy','Teach your partner about a playful kink or intimate idea you are curious about, including the boundaries and safety you would want.','choice',null,true),
  ('dare-sexy-071','dare','sexy','Recreate your own exaggerated, silly version of the sounds you make when kissing or being romantic.','choice',null,true),
  ('dare-sexy-072','dare','sexy','Give your partner a slow trail of gentle kisses from their feet toward their head, checking that each area is welcome.','choice',null,true),
  ('dare-sexy-073','dare','sexy','Ask your partner whether they would enjoy a gentle, playful spanking; if yes, agree on limits and a stop signal first. Otherwise, demonstrate on a pillow.','choice',null,true),
  ('dare-sexy-074','dare','sexy','Swap one item of clothing or an accessory with your partner for the next round, if you are both comfortable.','choice',null,true),
  ('dare-sexy-075','dare','sexy','Kiss your partner while holding a small candy in your mouth, only if you both want to; do not pass it mouth-to-mouth if either person is uncomfortable.','choice',null,true),
  ('dare-funny-001','dare','funny','Send the last emoji you used to the group chat, with no context.','choice',null,true),
  ('dare-funny-002','dare','funny','Do your best impression of someone trying way too hard on a first date.','choice',null,true),
  ('dare-funny-003','dare','funny','Read a harmless recent text aloud like you are auditioning for a soap opera—or make one up.','choice',null,true),
  ('dare-funny-004','dare','funny','Choose and show the least flattering photo of yourself that you are comfortable sharing.','choice',null,true),
  ('dare-funny-005','dare','funny','Say “I’m fine” in five dramatically different tones.','choice',null,true),
  ('dare-funny-006','dare','funny','Pretend you are explaining what a situationship is to your grandma.','choice',null,true),
  ('dare-funny-007','dare','funny','Let the group choose a word you have to casually work into your next answer.','choice',null,true),
  ('dare-funny-008','dare','funny','Act out the moment you realized a date was going terribly—no words.','choice',null,true),
  ('dare-funny-009','dare','funny','Say your dating red flag like it is a personal confession.','choice',null,true),
  ('dare-funny-010','dare','funny','Read a harmless thing you have screenshotted and explain why, or invent a fake screenshot.','choice',null,true),
  ('dare-funny-011','dare','funny','Do your best impression of yourself when you are pretending not to care.','choice',null,true),
  ('dare-funny-012','dare','funny','Narrate your love life like it is a nature documentary.','choice',null,true),
  ('dare-funny-013','dare','funny','Let someone pick three emojis and use them in a sentence.','choice',null,true),
  ('dare-funny-014','dare','funny','Pretend you are rejecting someone—but make it aggressively polite.','choice',null,true),
  ('dare-funny-015','dare','funny','Say your most-used dating phrase and immediately roast yourself for it.','choice',null,true),
  ('dare-funny-016','dare','funny','Act like you just ran into someone you ghosted.','choice',null,true),
  ('dare-funny-017','dare','funny','Reenact your worst date in 10 seconds or less.','choice',null,true),
  ('dare-funny-018','dare','funny','Do your best “this is my villain origin story” monologue about dating.','choice',null,true),
  ('dare-funny-019','dare','funny','Let the group assign you a ridiculous dating nickname.','choice',null,true),
  ('dare-funny-020','dare','funny','Take a bow like you just survived something deeply humbling.','choice',null,true),
  ('dare-group-001','dare','group','Let the group choose your seat for the next two rounds.','choice',null,true),
  ('dare-group-002','dare','group','Swap phones with the person to your right only if both agree; otherwise, each person chooses an emoji and sends it to themselves.','choice',null,true),
  ('dare-group-003','dare','group','Let the group pick a song—you have to dramatically lip-sync the chorus.','choice',null,true),
  ('dare-group-004','dare','group','Change your posture and walk like you are entering a party late.','choice',null,true),
  ('dare-group-005','dare','group','Let the group assign you a new nickname for the rest of the game.','choice',null,true),
  ('dare-group-006','dare','group','Pick someone and hype them up for 15 uninterrupted seconds.','choice',null,true),
  ('dare-group-007','dare','group','Let the group choose a filter and take a selfie with it, if you are comfortable.','choice',null,true),
  ('dare-group-008','dare','group','Act out your “dating-app profile photo” pose.','choice',null,true),
  ('dare-group-009','dare','group','Let the group pick a word you must casually say three times in the next round.','choice',null,true),
  ('dare-group-010','dare','group','Stand up and give a dramatic toast—to literally anything the group chooses.','choice',null,true),
  ('dare-group-011','dare','group','Let the group decide your “dating era” and act it out for 10 seconds.','choice',null,true),
  ('dare-group-012','dare','group','Switch accessories with someone in the group, with their permission.','choice',null,true),
  ('dare-group-013','dare','group','Let the group choose a celebrity—you must react like you just saw them walk in.','choice',null,true),
  ('dare-group-014','dare','group','Let the group pick a consenting player you have to flirt with for the next full round—no touching, just words.','choice',null,true),
  ('dare-group-015','dare','group','Let the group pick a pose and hold it until your next turn.','choice',null,true),
  ('dare-group-016','dare','group','Act like you just saw your ex walk in.','choice',null,true),
  ('dare-group-017','dare','group','Let the group choose one person—you must sit next to them for the next round, if both agree.','choice',null,true),
  ('dare-group-018','dare','group','Pretend you are being interviewed on a red carpet for 15 seconds.','choice',null,true),
  ('dare-group-019','dare','group','Let the group assign you a dramatic entrance sound effect—you must recreate it.','choice',null,true),
  ('dare-group-020','dare','group','Give your best reality-TV confessional after a dramatic betrayal.','choice',null,true)
on conflict (id) do nothing;

create or replace function public.start_game(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms%rowtype;
  v_count integer;
  v_player record;
  v_order text[];
  v_orders jsonb := '{}'::jsonb;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  if v_room.host_id <> (select auth.uid()) then raise exception 'Only the host can start the game'; end if;
  if v_room.status <> 'waiting' then raise exception 'This game has already started'; end if;

  select count(*) into v_count from public.game_players where room_id = p_room_id;
  if (v_room.mode = 'couples' and v_count <> 2) or (v_room.mode = 'group' and v_count < 3) then
    raise exception 'Not enough players to start this game';
  end if;
  if exists (
    select 1 from public.game_players
    where room_id = p_room_id and (clothing_category is null or clothing_category not in ('male','female'))
  ) then
    raise exception 'Every player must choose a player category before the game starts';
  end if;

  update public.game_players set position = 0, consecutive_non_six = 0 where room_id = p_room_id;

  if v_room.mode = 'couples' then
    for v_player in
      select id, clothing_category from public.game_players where room_id = p_room_id
    loop
      if v_player.clothing_category = 'female' then
        select array_agg(x order by random()) into v_order
        from unnest(array['Blouse','Skirt','Bra','Panty']::text[]) x;
      else
        select array_agg(x order by random()) into v_order
        from unnest(array['Shirt','Trouser','Vest','Boxer']::text[]) x;
      end if;
      v_orders := v_orders || jsonb_build_object(v_player.id::text, to_jsonb(v_order));
    end loop;
  end if;

  update public.game_rooms
  set status = 'playing',
      game_state = jsonb_build_object(
        'turn_index',0,'last_roll',null,'last_player_id',null,'winner_id',null,
        'last_move',null,'used_cards','{}'::jsonb,'active_card',null,
        'pending_penalty',false,'pending_clothing',null,
        'clothing_order',v_orders,'clothing_removed','{}'::jsonb
      ),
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
    'turn_index',case when v_roll = 6 or v_winner is not null then v_turn else v_turn end,
    'last_roll',v_roll,'last_player_id',v_player_id,'winner_id',v_winner,
    'last_move',jsonb_build_object('from',v_from,'to',v_to,'roll',v_roll,'event',v_event),
    'active_card',null,
    'pending_penalty',(v_roll <> 6 and v_winner is null),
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
    'requires_card',(v_roll <> 6 and v_winner is null),
    'clothing_penalty',v_clothing
  );
end;
$$;

create or replace function public.draw_game_card(p_room_id uuid, p_card_type text)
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
  v_deck_type text := p_card_type;
  v_category text;
  v_deck_key text;
  v_used jsonb;
  v_used_cards jsonb;
  v_card public.game_cards%rowtype;
  v_total integer;
  v_advances boolean := false;
  v_pending_clothing text;
  v_player_category text;
begin
  if p_card_type not in ('truth','dare','punishment') then raise exception 'Invalid card type'; end if;
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'This game is not currently playing'; end if;

  v_used_cards := coalesce(v_room.game_state->'used_cards','{}'::jsonb);
  if v_room.game_state->'active_card' is not null and v_room.game_state->'active_card' <> 'null'::jsonb then
    raise exception 'Resolve the active card first';
  end if;

  select array_agg(id order by joined_at, id) into v_players
  from public.game_players where room_id = p_room_id;
  v_count := coalesce(array_length(v_players,1),0);
  v_turn := coalesce((v_room.game_state->>'turn_index')::integer,0);
  v_player_id := v_players[(v_turn % v_count)+1];
  if not exists (select 1 from public.game_players where id = v_player_id and room_id = p_room_id and user_id = (select auth.uid())) then raise exception 'It is not your turn'; end if;

  select deck_category, clothing_category into v_category, v_player_category
  from public.game_players where id = v_player_id;

  if coalesce((v_room.game_state->>'pending_penalty')::boolean,false) and p_card_type <> 'punishment' then
    raise exception 'Draw the pending punishment before any optional card';
  end if;

  if p_card_type = 'punishment' then
    v_advances := true;
    if v_room.mode = 'couples' then
      v_deck_type := 'punishment';
      select clothing_category into v_category from public.game_players where id = v_player_id;
    else
      v_deck_type := 'dare';
      select deck_category into v_category from public.game_players where id = v_player_id;
    end if;
    if not coalesce((v_room.game_state->>'pending_penalty')::boolean,false) then
      raise exception 'No punishment is pending';
    end if;
  else
    select deck_category into v_category from public.game_players where id = v_player_id;
  end if;

  if v_category is null then
    if v_advances then
      update public.game_rooms set game_state = game_state || jsonb_build_object(
        'turn_index',(v_turn+1)%v_count,'pending_penalty',false,'pending_clothing',null
      ) where id = p_room_id;
    end if;
    return jsonb_build_object('empty',true,'clothing_penalty',v_room.game_state->'pending_clothing');
  end if;

  v_deck_key := v_deck_type || ':' || v_category || ':' || coalesce(v_player_category,'any');
  v_used := coalesce(v_used_cards->v_deck_key,'[]'::jsonb);
  select count(*) into v_total from public.game_cards
  where card_type = v_deck_type and category = v_category and enabled = true
    and (player_category is null or player_category = v_player_category);

  if v_total > 0 then
    select * into v_card from public.game_cards
    where card_type = v_deck_type and category = v_category and enabled = true
      and (player_category is null or player_category = v_player_category)
      and not (id = any(array(select jsonb_array_elements_text(v_used))))
    order by random() limit 1;

    if not found then
      v_used := '[]'::jsonb;
      select * into v_card from public.game_cards
      where card_type = v_deck_type and category = v_category and enabled = true
        and (player_category is null or player_category = v_player_category)
      order by random() limit 1;
    end if;
  end if;

  if v_total = 0 or v_card.id is null then
    if v_advances then
      update public.game_rooms set game_state = game_state || jsonb_build_object(
        'turn_index',(v_turn+1)%v_count,'pending_penalty',false,'pending_clothing',null
      ) where id = p_room_id;
    end if;
    return jsonb_build_object('empty',true,'clothing_penalty',v_room.game_state->'pending_clothing',
      'message','This deck is empty. An admin can add cards in the card manager.');
  end if;

  v_used := v_used || to_jsonb(v_card.id);
  v_used_cards := jsonb_set(v_used_cards,array[v_deck_key],v_used,true);
  v_pending_clothing := v_room.game_state->>'pending_clothing';

  update public.game_rooms
  set game_state = game_state || jsonb_build_object(
    'used_cards',v_used_cards,
    'active_card',jsonb_build_object(
      'id',v_card.id,'type',v_card.card_type,'category',v_card.category,
      'prompt',v_card.prompt,'target_category',v_card.target_category,
      'player_category',v_card.player_category,'advances_turn',v_advances,
      'clothing_penalty',v_pending_clothing
    )
  )
  where id = p_room_id;

  return jsonb_build_object(
    'id',v_card.id,'type',v_card.card_type,'category',v_card.category,
    'prompt',v_card.prompt,'target_category',v_card.target_category,
    'player_category',v_card.player_category,'advances_turn',v_advances,
    'clothing_penalty',v_pending_clothing
  );
end;
$$;

create or replace function public.resolve_game_card(p_room_id uuid, p_skip boolean default false)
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
  v_card jsonb;
  v_advance boolean;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'playing' then raise exception 'This game is not currently playing'; end if;
  v_card := v_room.game_state->'active_card';
  if v_card is null or v_card = 'null'::jsonb then raise exception 'There is no active card'; end if;

  select array_agg(id order by joined_at,id) into v_players
  from public.game_players where room_id = p_room_id;
  v_count := array_length(v_players,1);
  v_turn := coalesce((v_room.game_state->>'turn_index')::integer,0);
  v_player_id := v_players[(v_turn % v_count)+1];
  if not exists (select 1 from public.game_players where id = v_player_id and room_id = p_room_id and user_id = (select auth.uid())) then raise exception 'Only the active player can resolve this card'; end if;

  v_advance := coalesce((v_card->>'advances_turn')::boolean,false);
  update public.game_rooms
  set game_state = game_state || jsonb_build_object(
    'active_card',null,
    'pending_penalty',false,
    'pending_clothing',null,
    'turn_index',case when v_advance then (v_turn+1)%v_count else v_turn end,
    'last_card_skipped',p_skip
  ),
  updated_at = now()
  where id = p_room_id;

  return jsonb_build_object('resolved',true,'skipped',p_skip,'turn_advanced',v_advance);
end;
$$;

revoke all on function public.start_game(uuid) from public;
revoke all on function public.roll_game_turn(uuid) from public;
revoke all on function public.draw_game_card(uuid,text) from public;
revoke all on function public.resolve_game_card(uuid,boolean) from public;
grant execute on function public.start_game(uuid) to authenticated;
grant execute on function public.roll_game_turn(uuid) to authenticated;
grant execute on function public.draw_game_card(uuid,text) to authenticated;
grant execute on function public.resolve_game_card(uuid,boolean) to authenticated;

-- Publish card updates for realtime admin refreshes.
do $$
begin
  alter publication supabase_realtime add table public.game_cards;
exception when duplicate_object then null;
end $$;


-- Allow an existing room member to reconnect by invite code after a refresh.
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
begin
  if v_user_id is null then raise exception 'Sign in is required'; end if;
  if char_length(trim(p_display_name)) not between 2 and 20 then raise exception 'Display name must be 2–20 characters'; end if;
  if p_clothing_category is null or p_clothing_category not in ('male','female') then raise exception 'Choose your player category'; end if;
  if p_deck_category is null or p_deck_category not in ('flirty','sexy','funny','group') then raise exception 'Choose a card deck'; end if;

  select * into v_room from public.game_rooms
  where code = upper(trim(p_code))
  for update;
  if not found then raise exception 'Room not found'; end if;

  if exists (
    select 1 from public.game_players
    where room_id = v_room.id and user_id = v_user_id
  ) then
    return v_room.id;
  end if;

  if v_room.status <> 'waiting' then raise exception 'This game has already started'; end if;

  select count(*) into v_count from public.game_players where room_id = v_room.id;
  if v_room.mode = 'couples' and v_count >= 2 then raise exception 'This room is full'; end if;

  insert into public.game_players(room_id,user_id,display_name,clothing_category,deck_category)
  values (v_room.id,v_user_id,trim(p_display_name),p_clothing_category,p_deck_category);

  return v_room.id;
end;
$$;

create or replace function public.reset_game(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room public.game_rooms%rowtype;
begin
  select * into v_room from public.game_rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  if v_room.host_id <> (select auth.uid()) then raise exception 'Only the host can start another round'; end if;
  if v_room.status <> 'finished' then raise exception 'The current game is not finished'; end if;

  update public.game_players
  set position = 0, consecutive_non_six = 0
  where room_id = p_room_id;

  update public.game_rooms
  set status = 'waiting',
      game_state = '{"turn_index":0,"last_roll":null,"last_player_id":null,"winner_id":null,"last_move":null,"used_cards":{},"active_card":null,"pending_penalty":false,"pending_clothing":null,"clothing_order":{},"clothing_removed":{}}'::jsonb,
      updated_at = now()
  where id = p_room_id;

  return jsonb_build_object('status','waiting');
end;
$$;

revoke all on function public.join_game_room(text,text,text,text) from public;
revoke all on function public.reset_game(uuid) from public;
grant execute on function public.join_game_room(text,text,text,text) to authenticated;
grant execute on function public.reset_game(uuid) to authenticated;

-- Require a player category in both modes so Couples clothing and punishment rules are deterministic.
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
  if p_mode not in ('couples','group') then raise exception 'Invalid game mode'; end if;
  if char_length(trim(p_display_name)) not between 2 and 20 then raise exception 'Display name must be 2–20 characters'; end if;
  if p_clothing_category is null or p_clothing_category not in ('male','female') then raise exception 'Choose your player category'; end if;
  if p_deck_category is null or p_deck_category not in ('flirty','sexy','funny','group') then raise exception 'Choose a card deck'; end if;

  insert into public.game_rooms(code,host_id,mode)
  values (p_code,v_user_id,p_mode)
  returning id into v_room_id;

  insert into public.game_players(room_id,user_id,display_name,clothing_category,deck_category,is_host)
  values (v_room_id,v_user_id,trim(p_display_name),p_clothing_category,p_deck_category,true);

  return v_room_id;
end;
$$;

revoke all on function public.create_game_room(text,text,text,text,text) from public;
grant execute on function public.create_game_room(text,text,text,text,text) to authenticated;
