# Project Memory — Strip Snakes and Ladders

Last updated: 2026-12-26

This file is the persistent working brief for the game project. Update it as decisions are made. Do not treat unresolved items as confirmed requirements.

## Project goal

Build a browser-based, adult-only Snakes and Ladders party game for consenting adults. The game should support couples and groups, configurable Truth and Dare decks, and an admin interface for managing cards. Organize and finalize the card library before starting the main website implementation.

## Implementation decisions and progress

- Frontend stack selected: React + TypeScript + Vite.
- Online multiplayer backend selected: Supabase (Postgres, Auth anonymous sessions, and Realtime).
- First implementation milestone committed: branded responsive landing page, create/join room UI, six-character room codes, anonymous Supabase sessions, database-backed room creation/joining RPCs, and realtime room/player subscriptions.
- Group mode is open-ended (3 or more players); Couples Mode is exactly 2 players. Do not impose an arbitrary group maximum.
- Supabase setup SQL is in `supabase/online_rooms.sql`; setup steps are in `supabase/README.md`. The app uses only a browser-safe publishable/anon key; never put a service-role key in frontend env.
- The synchronized 100-square board and server-authoritative dice/turn processing are implemented, including snakes/ladders, exact-roll finish, and an extra turn on six.
- The card engine and admin manager have now been added: Truth/Dare draws, automatic non-six punishments, skip/complete actions, no-repeat-until-exhaustion deck tracking, shuffled Couples clothing orders, and Group-mode Dare punishments.
- Finished rooms can be reset by the host for another round. Existing players can reconnect to a playing/finished room using the same invite code and same anonymous Auth session.
- `src/data/cards.ts` now contains the 318 currently organized Truth and Dare prompts extracted from this file. This is not a claim that every older source batch has been fully deduplicated; that review remains pending.
- Male and Female punishment decks are still empty because their source card batches have not been supplied in the organized library. The Admin Card Manager allows the owner to add them.
- The first admin is authorized by inserting their verified Auth user ID into `private.game_admins`; instructions are in `supabase/README.md`.
- Supabase online setup requires all three SQL scripts in order: `online_rooms.sql`, `gameplay_engine.sql`, and `card_game_system.sql`. The user previously ran `online_rooms.sql`; confirm whether the gameplay and card migrations have been applied before expecting the new online features to work.
- The user asked to complete the game before doing a dedicated bug-fixing/testing pass. No build or runtime test has been run yet; do not claim the current code compiles until it has been tested locally.

## Repository

- GitHub repository: https://github.com/Psalmmwesh/strip-snakes-and-ladders
- Default branch: `main`
- Repository visibility observed at setup: public
- Repository is connected through the GitHub integration.

## Agreed gameplay

- Use the classic 100-square Snakes and Ladders board.
- Couples Mode supports exactly 2 players.
- Group Mode supports 3 or more players.
- In Group Mode, each player chooses their own category when joining.
- A roll of six resets the consecutive non-six counter.
- Every non-six roll triggers a punishment card.
- In Couples Mode, six consecutive non-six rolls trigger a clothing-removal penalty.
- Clothing-removal order is shuffled randomly at the start of each game.
- Group Mode disables clothing-removal penalties and uses dare-card punishments instead.

### Clothing categories

- Male: Shirt, Trouser, Vest, Boxer.
- Female: Blouse, Skirt, Bra, Panty.

The category labels are game configuration, not assumptions about a player's identity. The joining flow should let players select the category relevant to their game.

## Card library and decks

Truth decks:
- Flirty
- Sexy
- Funny
- Group

Dare decks:
- Flirty
- Sexy
- Funny
- Group

Additional punishment decks:
- Male
- Female

Card target categories:
- Self
- Partner
- Group
- Choice

Card behavior:
- Shuffle cards before drawing.
- Do not repeat a card until its deck is exhausted; reshuffle when exhausted.
- Every card can be skipped.
- Decks and card content persist between games.
- Admins can add, edit, delete, enable, and disable cards.

## Content collection status

Card content has been submitted in earlier conversations in several batches:
- 109 original adult dares.
- 20 Group Truths, 20 Flirty Dares, 20 Sexy Dares, 20 Funny Dares, and 20 Group Dares.
- 20 Flirty Truths, 20 Sexy Truths, 20 Funny Truths, and 20 Group Truths (the Group Truth batch duplicates the earlier 20 and should only be retained once).
- Two additional Sexy Truth batches containing 67 and 68 questions.
- Four newly resent organized truth batches containing 43, 25, 67, and 80 entries have been reviewed and incorporated below, with close duplicates merged and prompts sorted into their supplied categories.
- The four resent truth batches contain 215 submissions total; the number of unique cards retained from them is lower after deduplication.
- A further organized batch repeated the existing 20 Group Truths and supplied 20 Flirty Dares, 20 Sexy Dares, 20 Funny Dares, and 20 Group Dares. The repeated Group Truths were not duplicated. The 80 dare submissions are now organized below, with privacy/consent-sensitive actions adapted.

Important content-handling notes:
- Submission counts are not verified unique-card totals.
- The additional older Sexy Truth batches contain overlapping ideas and must be deduplicated when their full wording is available.
- The exact full wording of all older batches is not available in this repository brief. Do not invent or reconstruct missing card wording and do not claim the master deck is complete. Ask the user to resend any missing batches before producing a definitive deduplicated export.
- Exclude or safely rewrite prompts involving non-consenting outsiders, unsolicited sexual messages, public exposure, sharing intimate content without consent, or invasive/unsafe activities.
- Keep the game restricted to consenting adults. Make consent explicit, allow anyone to pass without pressure, and avoid graphic sexual instructions.
- The latest truth batch was compared against the existing cards. The repeated age-gap question was not added again. The supplied Sexy Truths are retained in that deck; dating-focused entries are grouped there as submitted. The Funny and Group sections now include the newly supplied prompts.
- The latest Group Truth batch was an exact repeat of the existing 20 Group Truth prompts and was intentionally not duplicated.
- Dares that would contact uninvolved outsiders, expose private messages/photos, or access another player's phone have been adjusted to keep the activity within the consenting players and protect privacy.
- The latest 66-card couple-dare batch was reviewed against the current Flirty and Sexy decks. Seven distinct cards were added to Flirty and 44 adapted cards to Sexy; remaining submissions were duplicates, too similar to existing prompts, or unsuitable to retain as written.
- The latest 28-card couple-dare batch was compared against the existing Sexy deck. Three distinct, consent-forward cards were added (now 67 Sexy Dares); the remaining submissions were duplicates, too explicit, coercive, privacy-invasive, or unsuitable for a group setting as written. Promotional links were removed.
- The latest 15-card dare batch was compared against the existing decks. Eight adapted, consent-forward cards were added to Sexy (now 75 Sexy Dares); the other submissions were duplicates or excluded because they exposed private browsing/content, involved unwanted or risky contact, or were too explicit as written. Promotional links were removed.
- Further deduplication against older, not-yet-resent source batches remains pending.

## Organized card library

### Truths

#### Flirty

1. Who is the person you have been most attracted to in your entire life?
2. If you could choose only two things for me to wear, what would they be?
3. Would you rather see me in hot pants or a short skirt?
4. When was the last time you kissed someone?
5. What turns you on most about someone you are attracted to?
6. If you could hook up with any celebrity, who would you choose?
7. What is your favorite part of your partner's body?
8. How do you like to be kissed?
9. What is one of your go-to flirting moves?
10. What love language do you most like to receive?
11. What love language do you most like to give?
12. Do you prefer to make the first move?
13. What was your first crush, and do you still remember why?
14. What is your flirting style when you genuinely like someone?
15. What is the biggest green flag you look for early in a relationship?
16. What is your ideal first-date atmosphere?
17. What romantic gesture always works on you?
18. What is the fastest way someone has ever won you over?
19. Have you ever caught feelings because of good banter alone?
20. What texting habit makes you feel closer to someone?
21. What small thing can make a first date feel promising?
22. What dating red flag have you learned to spot early?
23. Do you believe in instant chemistry, or does attraction grow for you?
24. What is your favorite way for someone to show romantic interest?
25. What compliment do you secretly love hearing?
26. What is your biggest dating pet peeve?
27. What is the most attractive personality trait someone can have?
28. Have you ever had a crush that surprised you?
29. What can someone do that gives you instant butterflies?
30. What is something that feels more intimate than people expect?
31. What is the smoothest thing you have ever said while flirting?

#### Sexy

1. Have you ever been submissive for someone in the bedroom?
2. Do you own any sex toys?
3. Have you ever had sex in public? Would you want to try it?
4. Tell me about a really embarrassing sexual experience involving you.
5. Have you ever worn clothing traditionally associated with another gender?
6. How old were you when you first masturbated?
7. Have you ever refused to perform oral sex on a partner? Why?
8. Would you ever consider making an adult film?
9. Have you ever tried anal sex?
10. Have you ever paid someone for sex?
11. What would you do if you found out your partner used to do sex work?
12. Men: Have you ever wished you had a larger penis? Women: Have you ever wished you had larger breasts?
13. If you had to choose between a partner with visibly enhanced breasts and a partner with small natural breasts, which would you choose, and why?
14. What kinds of sexual role-play have you tried before?
15. Men: If women were willing to pay you for sex, would you consider becoming a sex worker?
16. What is the most orgasms you have ever had in a single day?
17. If someone you considered your ideal partner said they would only have sex with you if you both tried a sexual practice you were uncomfortable with, how would you respond?
18. What is the longest period you have gone without masturbating?
19. Has a partner ever laughed at you during sex?
20. If you had to choose, would you prefer a partner with an attractive face and a body you did not find attractive, or a partner with a less attractive face and a body you found attractive?
21. Men: If a woman said she would consider trying a sexual activity with you only if you first tried it with a strap-on, how would you respond?
22. Have you ever been completely rejected by someone you were interested in?
23. What kind of adult content do you enjoy or dislike, and why?
24. Is there someone most people find unattractive whom you find attractive?
25. Is there someone most people find attractive whom you do not find attractive?
26. What is the biggest age difference between you and someone you have kissed, dated, or slept with?
27. What was the quickest you have ever reached orgasm?
28. Have you ever said no to a partner's sexual idea? What was it?
29. If you knew you had only a short time left to live, would you tell your crush that you loved them?
30. What is the largest penis you have ever seen in real life?
31. What is the most satisfying orgasm you have ever experienced?
32. Men: If you had to choose between dating a woman 24 inches shorter than you or a woman 12 inches taller than you, which would you choose?
33. Women: If you had to choose between dating a man 4 inches shorter than you or a man 18 inches taller than you, which would you choose?
34. Describe the last piece of erotic fiction you read.
35. Have you ever considered exploring consensual swinging?
36. What do you think is the most attractive part of a man's or woman's body?
37. What is the boldest or most adventurous thing you have ever done sexually?
38. When have you felt the strongest sexual attraction or desire?
39. What is the most unexpected thing that turns you on?
40. Tell everyone about the best sexual experience you have ever had.
41. If you could have a consensual threesome, would you prefer two men and one woman or two women and one man? Why?
42. Have you ever kissed more than one person from the same family?
43. Have you ever regretted having sex with someone immediately afterward?
44. Have you ever had sex with someone before you had even kissed them?
45. Have you ever wanted to have sex with someone you would never want to date?
46. When was the last time you cheated on someone?
47. When was the last time you watched porn or other adult content?
48. Tell me a true sexual experience you have never shared with anyone before.
49. When was the last time you masturbated?
50. Have you ever swallowed a partner's ejaculate?
51. If you could change genders for one day, what is the first thing you would do?
52. What is the furthest you have ever gone with someone the first time you met?
53. When was the last time you went skinny-dipping?
54. What is the dirtiest dream you have ever had?
55. Have you ever had a same-sex experience?
56. If you could add four inches to either your height or your penis, which would you choose?
57. Who do you think about during sex other than your current partner, if anyone?
58. When was the last time you had an erection?
59. Have you ever dominated someone in an intimate situation?
60. Would you rather have sex that is usually average every day or amazing sex once a month?
61. Would you prefer a partner with little sexual experience or a partner with extensive experience?
62. How often do you masturbate?
63. What do you fantasize about when you masturbate?
64. Would you be interested in watching adult content with your partner?
65. What was your hottest sexual experience before your current relationship?
66. Do you enjoy the idea of being tied up or tying up a consenting partner?
67. What is the hottest memory you have of your current partner?
68. What is one thing you have been wanting your partner to try with you in bed?
69. How did you first discover masturbation?
70. What is your favorite way to be touched?
71. What is one sexual experience or activity on your bucket list?
72. What does sexual chemistry mean to you?
73. What is the kinkiest thing you have ever tried in bed?
74. Do you consider yourself a particularly sexual person?
75. Do you prefer breasts or buttocks?
76. What is your favorite position for intimacy?
77. What is your favorite kind of foreplay?
78. What are your thoughts on BDSM?
79. What are your thoughts on using sex toys with a partner?
80. If you could choose only one position for the rest of your life, which would it be?
81. What is the most inconvenient situation in which you have felt turned on?
82. If you could make three wishes for your intimate life, what would they be?
83. What is the naughtiest thing you have ever done?
84. What is the most outrageous sexual dream you have ever had?
85. How would you rate your sex drive on a scale from one to ten?
86. If you could invent a sex toy, what would it do?
87. Have you ever kissed more than one person in the same day?
88. Have you ever had a crush on someone you felt you should not pursue?
89. Have you ever had feelings for two people at once?
90. Have you ever lied about being single or being in a relationship?
91. If you opened up your relationship by mutual agreement, who would be the first person you would want to date?
92. Have you ever caught feelings for someone you initially considered casual?
93. What is the messiest romantic situation you have willingly walked into?
94. Have you ever gone on a date while already interested in someone else?
95. Have you ever kept talking to someone even though you knew it would not end well?
96. What is the most inconvenient crush you have had as an adult?
97. Have you ever flirted your way into or out of a situation?
98. What is a relationship rule you have broken, and would you do it again?
99. Have you ever wanted someone more because they were unavailable?
100. What is the boldest dating decision you have ever made?
101. Have you ever gone back to someone you swore you were done with?
102. What is the fastest you have ever caught feelings?
103. Who is your biggest dating what-if?
104. What dating choice would you defend even if everyone judged you?
105. Have you ever ignored red flags because the chemistry was too good?

#### Funny

1. What is the most embarrassing thing you have done on a date that still haunts you?
2. What dating habit do you swear you will stop but keep repeating?
3. What is the worst excuse you have used to cancel plans?
4. Have you ever investigated someone's online profile so thoroughly that you surprised yourself?
5. What is the cringiest thing you have said while trying to flirt?
6. What is the most unhinged thing you have done after one good date?
7. Have you ever pretended to like something just to impress someone?
8. What dating dealbreaker do you claim to have but never enforce?
9. What is the pettiest reason you have lost interest in someone?
10. Have you ever overanalyzed a text that clearly meant nothing?
11. What is the worst place you have run into someone you were dating?
12. What is the fastest you have ever gotten the ick?
13. Have you ever searched for someone online and immediately wished you had not?
14. What is a date you knew was a bad idea but agreed to anyway?
15. What dating-app bio line makes you immediately swipe left?
16. Have you ever stayed on a date just to be polite?
17. What is the funniest misunderstanding you have had while dating?
18. What is something you pretended was casual that absolutely was not?
19. What dating opinion of yours would start an argument in the group chat?

#### Group

1. Tell the group two lies and one truth, and see if they can figure out which statement is true.
2. Who in this room would you never let set you up with someone?
3. Who here do you think has the most stories they have not told?
4. Who in this room would survive longest on a reality dating show?
5. Who here would you trust the least with a secret?
6. Who in this room do you think is the biggest flirt?
7. Who here would you call first if you needed to stir a little drama?
8. Who in this room do you think has the boldest dating taste?
9. Who here would absolutely fall in love on vacation?
10. Who in this room would screenshot your text immediately?
11. Who here do you think gets away with the most?
12. Who in this room do you think has the most unread texts?
13. Who here would you least want giving you dating advice?
14. Who in this room secretly loves chaos?
15. Who here would thrive most in a group-chat argument?
16. Who in this room would you trust to tell you the harsh truth?
17. Who here do you think is the hardest to read?
18. Who in this room would accidentally spill a secret?
19. Who here would you want on your side in a messy situation?
20. Who in this room do you think has the best poker face?
21. Who here is most likely to win an argument even when they are wrong?

### Dares

#### Flirty

1. Hit on your partner as though you are meeting for the first time.
2. Show your partner what you want to say using only emojis.
3. Send your partner a flirty voice note from the other room.
4. Try your best pickup line on your partner.
5. Give your partner a passionate kiss, if you both want one.
6. Sing your partner a sexy ballad.
7. Read a short, playful romantic passage aloud to your partner.

8. Give someone in the room a genuine compliment without overthinking it.
9. Make eye contact with the person to your left for 15 seconds without laughing.
10. Send a random emoji to a consenting player in the room.
11. Act out what your ideal first date looks like—no explaining.
12. Pick a song you would put on to set a flirty mood.
13. Describe your perfect romantic movie moment in one sentence.
14. Give your best confident walk across the room.
15. Tell someone in the room one thing you admire about their vibe.
16. Pretend you are introducing yourself on a first date—confidence only.
17. Send a flirty emoji to a consenting player in the room.
18. Repeat the hottest compliment you have ever received like you are bragging.
19. Choose someone and say what makes them instantly likable.
20. Recreate your go-to “I’m interested” body-language move.
21. Pick a word you think is underratedly romantic and explain why.
22. Make up a flirty—but harmless—nickname for yourself.
23. Tell the group what kind of date would immediately win you over.
24. Give a dramatic reading of a totally normal sentence.
25. Choose someone and guess what their ideal date vibe is.
26. If everyone involved is comfortable, hold hands with the person next to you for the rest of the round.
27. Give your best subtle smile—the kind that says “I know something you don’t.”

#### Sexy

1. Give your partner a playful striptease, keeping whatever boundaries you both agree on.
2. Do a belly dance for your partner.
3. Give your partner a lap dance, if they are comfortable with it.
4. Make your partner a drink while wearing an outfit they choose for you.
5. Let your partner place a little chocolate syrup on your hand; taste it together.
6. Read a romantic or sensual passage aloud to your partner.
7. If you both want to, go skinny-dipping in a private, safe, permitted place.
8. With clear agreement, let your partner tie a loose, easy-to-remove scarf around your wrists; keep hands free enough to signal and stop immediately.
9. Let your partner tie a loose, easy-to-remove scarf around your wrists, if you are comfortable; agree on a stop signal first.
10. Give your partner a relaxing massage.
11. Let your partner choose a playful outfit for you to wear for the next round.
12. Put on an outfit or lingerie that makes you feel confident, if you are comfortable.
13. Have a playful pillow fight while wearing comfortable clothes.
14. Find a coin hidden in an agreed pocket or folded piece of clothing—no unwanted touching.
15. Act out a deliberately over-the-top fake orgasm for 20 seconds.
16. Pretend to give a banana a dramatic, silly movie-star kiss—keep it comedic.
17. Give a pillow your most dramatic romantic movie kiss.
18. Act out a romantic movie embrace with sound effects, without imitating explicit sexual activity.
19. With your partner's permission, take turns offering a small, non-alcoholic body-shot-style treat from a safe, easy-to-clean spot such as a hand or forearm.
20. Give your partner a relaxing massage using skin-safe massage oil, avoiding sensitive areas unless specifically agreed.
21. Twerk for 15 seconds.
22. Give your partner a foot massage.
23. Let your partner guide you around a clear, obstacle-free room while you wear a comfortable blindfold; agree on a stop signal.
24. Guide your blindfolded partner slowly around a clear, obstacle-free room, checking in as you go.
25. Do a playful pretend phone-flirtation scene with your partner—do not call an actual service.
26. Film a pretend creator-style clip together that stays fully clothed and is not uploaded or shared.
27. Make your best exaggerated romantic face for 20 seconds.
28. Demonstrate how to put on a condom using a model or prop, if available.
29. Choose a small, safe ice-cube challenge on your hand or forearm for 10 seconds; stop if uncomfortable.
30. Use washable finger paint to decorate your own hand or forearm, or your partner's only with permission.
31. Whisper the cheekiest line you can think of to your partner.
32. Give your partner a passionate kiss, if you both consent.
33. Act out an iconic romantic scene from a movie.
34. Tell your partner a memorable or funny intimate story you are comfortable sharing.
35. Let your partner place a little whipped cream on your hand or forearm for you to taste.
36. Give your partner a warm, relaxing massage using a comfortably warm towel—never hot wax.
37. Choose a playful accessory or outfit together that makes you feel confident.
38. Eat a piece of fruit as dramatically and theatrically as you can.
39. Demonstrate a silly, exaggerated version of a foot massage.
40. Show how you would playfully spank a pillow, or discuss a boundary you would want respected before trying anything with a partner.
41. Choose a massage tool or other intimate accessory you would be curious to explore together, and explain why; no one has to use it.
42. Choose a soft, comfortable accessory and explain what would make an intimate activity feel safe and enjoyable.
43. Try a short, consensual role-play scene with your partner, using a scenario you both agree on.
44. Choose a romantic or intimate item you might enjoy trying together and explain your choice; no purchase is required.

45. Lean in and say one word you would only use when flirting.
46. Send a 😏 emoji to a consenting player in the game.
47. Say one flirty sentence you would feel confident texting someone.
48. Pick a song you would put on to set a mood and play 10 seconds of it.
49. Give someone a compliment that is not about their appearance.
50. Say someone's name in your flirtiest tone.
51. Show a picture of an outfit you have worn that made you feel attractive (only if you are comfortable sharing it).
52. Read a song lyric you think is secretly sexy.
53. Strike a pose you would do if someone said, “Okay, work it.”
54. Send a single “hey” to a consenting player in the game.
55. Change one small thing about your appearance like you are getting ready to be noticed.
56. Give your best “I know I look good” smile.
57. Pick a celebrity and say why they are attractive—in one sentence.
58. Let someone else rewrite your dating-app bio; you can keep it as a joke for the rest of the game, without posting it.
59. Say one thing that instantly boosts your confidence.
60. Choose a word you think sounds sexy and say it out loud.
61. Describe your vibe like you are the mysterious love interest in a rom-com.
62. Give someone a playful nickname.
63. Say “your turn” in your flirtiest voice.
64. Pick one item you are wearing and explain why it makes you feel good.


65. Pass a candy or grape to your partner using only your lips, if you both want to try.
66. Try to turn your partner on with words, expressions, or dancing without touching them; keep it playful and respect their response.
67. Offer to help your partner wash their hair or shoulders during a private shower, if you both feel comfortable; keep the floor safe and stop if either person wants to.


68. Give your partner a hickey only if they explicitly agree, choosing a spot they are comfortable with.
69. Describe or demonstrate a favorite intimate position using a pillow or neutral pose, without getting explicit; your partner can pass.
70. Teach your partner about a playful kink or intimate idea you are curious about, including the boundaries and safety you would want.
71. Recreate your own exaggerated, silly version of the sounds you make when kissing or being romantic.
72. Give your partner a slow trail of gentle kisses from their feet toward their head, checking that each area is welcome.
73. Ask your partner whether they would enjoy a gentle, playful spanking; if yes, agree on limits and a stop signal first. Otherwise, demonstrate on a pillow.
74. Swap one item of clothing or an accessory with your partner for the next round, if you are both comfortable.
75. Kiss your partner while holding a small candy in your mouth, only if you both want to; do not pass it mouth-to-mouth if either person is uncomfortable.

#### Funny

1. Send the last emoji you used to the group chat, with no context.
2. Do your best impression of someone trying way too hard on a first date.
3. Read a harmless recent text aloud like you are auditioning for a soap opera—or make one up.
4. Choose and show the least flattering photo of yourself that you are comfortable sharing.
5. Say “I’m fine” in five dramatically different tones.
6. Pretend you are explaining what a situationship is to your grandma.
7. Let the group choose a word you have to casually work into your next answer.
8. Act out the moment you realized a date was going terribly—no words.
9. Say your dating red flag like it is a personal confession.
10. Read a harmless thing you have screenshotted and explain why, or invent a fake screenshot.
11. Do your best impression of yourself when you are pretending not to care.
12. Narrate your love life like it is a nature documentary.
13. Let someone pick three emojis and use them in a sentence.
14. Pretend you are rejecting someone—but make it aggressively polite.
15. Say your most-used dating phrase and immediately roast yourself for it.
16. Act like you just ran into someone you ghosted.
17. Reenact your worst date in 10 seconds or less.
18. Do your best “this is my villain origin story” monologue about dating.
19. Let the group assign you a ridiculous dating nickname.
20. Take a bow like you just survived something deeply humbling.

#### Group

1. Let the group choose your seat for the next two rounds.
2. Swap phones with the person to your right only if both agree; otherwise, each person chooses an emoji and sends it to themselves.
3. Let the group pick a song—you have to dramatically lip-sync the chorus.
4. Change your posture and walk like you are entering a party late.
5. Let the group assign you a new nickname for the rest of the game.
6. Pick someone and hype them up for 15 uninterrupted seconds.
7. Let the group choose a filter and take a selfie with it, if you are comfortable.
8. Act out your “dating-app profile photo” pose.
9. Let the group pick a word you must casually say three times in the next round.
10. Stand up and give a dramatic toast—to literally anything the group chooses.
11. Let the group decide your “dating era” and act it out for 10 seconds.
12. Switch accessories with someone in the group, with their permission.
13. Let the group choose a celebrity—you must react like you just saw them walk in.
14. Let the group pick a consenting player you have to flirt with for the next full round—no touching, just words.
15. Let the group pick a pose and hold it until your next turn.
16. Act like you just saw your ex walk in.
17. Let the group choose one person—you must sit next to them for the next round, if both agree.
18. Pretend you are being interviewed on a red carpet for 15 seconds.
19. Let the group assign you a dramatic entrance sound effect—you must recreate it.
20. Give your best reality-TV confessional after a dramatic betrayal.

### Punishments

#### Male

*No newly resent cards in this section yet.*

#### Female

*No newly resent cards in this section yet.*

## Admin and player experience

Admin card manager:
- Manage each deck separately.
- Create, edit, delete, enable, and disable cards.
- Set each card's deck, target category, and any applicable player category.
- Preserve card content between sessions.

Player flow:
- Select Couples Mode or Group Mode.
- Join/create a game and select the relevant player category.
- Draw and resolve cards according to the selected mode and rules.
- Provide a clear skip/pass option.

## Remaining decisions and launch tasks

- The Male and Female punishment decks have no source prompts in the organized library yet. The user needs to supply those cards; do not invent them.
- Older card batches still need final duplicate/content review. The 318 imported prompts are the currently organized source set, not a guarantee that every historic submission is included or deduplicated.
- Current Couples default: the six-non-six streak resets after each clothing penalty, so another penalty requires another six non-six rolls. Confirm if the user wants a different escalation rule.
- Admin setup requires the user to sign in by email magic link and add their Auth user ID to `private.game_admins`.
- The user still needs to run the SQL scripts in order on the separate After Hours Supabase project and configure the Vite environment variables.
- Hosting/deployment target has not been finalized.

## Remaining build and launch order

1. Finish source review and add the Male/Female punishment card batches.
2. Apply all three Supabase SQL scripts and bootstrap the first admin.
3. Run the dedicated build, SQL, security, and two-device multiplayer test pass after the user is ready to test.
4. Fix compile/runtime issues and gameplay edge cases discovered during that pass.
5. Prepare deployment configuration and publish when the user chooses a host.

## Collaboration preferences

- Work in stages; do not rush into implementation before card organization is complete.
- The user has used Claude for coding on other projects, so prompts for Claude may be useful if requested, but do not assume Claude is the chosen implementation tool for this project.
- Do not push unrelated changes or claim tests/builds have run unless they actually have.


## Gameplay rules and implementation milestone (2026-12-26)

Confirmed by the user:
- Reaching square 100 requires an exact roll. If a roll would pass 100, the player stays on their current square.
- Rolling a six grants the same player another turn.

Implemented on GitHub:
- `src/components/GameBoard.tsx`: responsive 10×10 board, player tokens, dice action, turn display, snake/ladder transitions, exact-roll finish, Truth/Dare draws, automatic punishments, card pass/complete, and local preview play.
- `supabase/gameplay_engine.sql`: database migration adding `game_rooms.game_state`, host-only `start_game(uuid)`, and server-authoritative `roll_game_turn(uuid)`.
- `supabase/card_game_system.sql`: seeds 318 organized Truth/Dare cards; creates private admin allowlisting and `game_cards`; adds card draw/resolve RPCs, deck exhaustion/reshuffling, automatic punishment cards, per-player shuffled clothing order, Couples clothing penalties, reconnect support, and host replay/reset.
- `src/App.tsx`: Start Game now calls the start RPC and switches the room to the board; completed games keep the board visible.
- `src/styles.css`: responsive board and game sidebar styling.
- README and Supabase setup instructions updated.

Important setup:
- Users who already ran `supabase/online_rooms.sql` must ALSO run `supabase/gameplay_engine.sql` in a new Supabase SQL Editor query before online Start Game and dice rolls will work.
- Both SQL scripts must be run in the separate After Hours Supabase project, never the SmartStudy project.
- No build or runtime test has been run. User should download the latest ZIP or pull the latest `main` before testing.
- Preview/local mode is not authoritative online multiplayer. Online game state and dice turns require both SQL scripts and configured Vite environment variables.

Still not implemented:
- Truth/Dare/Punishment card draw, skip, deck exhaustion and reshuffle.
- Clothing-removal order and Couples Mode non-six streak penalties.
- Admin card manager and importing the reviewed full card library.
- Further end-to-end testing and UI polish.


## Card engine and admin milestone (2026-12-26)

- `src/data/cards.ts` imports 318 currently organized prompts: Truths (Flirty 31, Sexy 105, Funny 19, Group 21 = 176); Dares (Flirty 27, Sexy 75, Funny 20, Group 20 = 142).
- Earlier source batches still need a final duplicate/content review; the current seed is the exact organized library presently recorded in this file, not a claim of complete historical import.
- Male and Female punishment decks are empty until the user provides those card prompts. Admin can add/edit/delete/enable/disable punishment cards.
- Admin login uses Supabase email magic links. The first admin must add their Auth user ID to `private.game_admins` using the SQL displayed by the Admin page. Admin access is enforced by Postgres RLS, not a frontend-only flag.
- Manual Truth and Dare draws do not consume the player's turn. A non-six roll pauses the turn for an automatic punishment draw; resolving or passing that card advances to the next player. In Group Mode the punishment uses that player's selected Dare category. In Couples Mode it uses the player's Male/Female punishment deck.
- Couples clothing penalties are triggered after six consecutive non-six rolls for that player. The counter resets after the penalty; the clothing order is randomized per player at game start. A six resets the counter and grants an extra turn.
- No build/runtime verification has been performed yet. The user explicitly prefers completing the feature set before a separate bug-fixing pass.


## Current authoritative project status (2026-12-27)

This section supersedes older status notes above wherever they conflict. Keep older history for traceability, but update this section whenever a new decision, implementation, migration, bug, or test result is confirmed.

### Latest confirmed gameplay rule: six required to enter

- Every player starts off the board at position `0`.
- A player must roll exactly `6` to enter the board at square `1`.
- If the player is still at position `0` and rolls `1` through `5`, they remain at `0`; their turn ends.
- Entering the board with a six grants that player another turn, consistent with the extra-turn-on-six rule.
- No punishment card is drawn for rolls of 1–5 while the player is waiting at position 0.
- Position 0 is an off-board state, not a visible board square. The UI should show a clear “At start · needs a 6” status and must not render a token on square 0.
- Normal movement, snakes/ladders, exact-roll finish at 100, and the normal six extra-turn rule apply after entry.

### Latest implementation commits

- `src/components/GameBoard.tsx` implements the position-0 start rule in local preview mode, hides off-board tokens, and displays the waiting-to-enter status. Commit: `46a16b3103a0f2bf938c13ea25751d1c44749e2f`.
- `supabase/card_game_system.sql` updates the online authoritative `roll_game_turn` behavior, defaults/resets players to position 0, and permits positions 0–100. Latest commit: `938c699895bd396dd788839124c6835b413882e1`.
- The latest SQL migration intentionally does NOT mass-reset existing player positions when applied; it preserves current saved positions.
- Earlier fixes remain in effect: multiplayer player-turn authorization compares the authenticated user ID to `game_players.user_id`, not the game-player row ID. Related commits: `3ee2810bcacc6e47b21481d633c9bfac0f6ce551`, `e53bebe19eceb598e388bed87bd581bbefe4844b`, and `2265d96bcc02356f736d8b803d0c199a09771cec`.
- Netlify TypeScript fixes remain in `App.tsx` and `tsconfig.app.json`: commits `109929e890661fe837731c4dfa1704b857475f96` and `eb9c047ef881b18597d35d0b530f7da5febcda09`.
- JSX fragment fix in `src/App.tsx`: commit `fab7b022cf6f53a8586c55c6a3156fa00409e75e`.

### Pending user setup / verification

- The user previously confirmed applying `online_rooms.sql` and the card-game SQL, but has NOT yet confirmed applying the latest revision of `card_game_system.sql` (commit `938c699895bd396dd788839124c6835b413882e1`). Ask them to run the current complete file in the After Hours Supabase SQL Editor before testing the new off-board entry rule online.
- Latest SQL file: https://github.com/Psalmmwesh/strip-snakes-and-ladders/blob/main/supabase/card_game_system.sql
- Supabase project is the separate After Hours project: `https://iyrjtkbbddkvnzhntyjh.supabase.co`. Never use the SmartStudy Supabase project for this game.
- User previously confirmed Netlify environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured. Do not ask them to repeat this unless a new configuration problem appears.
- The user reported the multiplayer dice error “It is not your turn”; code authorization fixes were committed, but a successful online retest has not yet been confirmed.
- No verified production build, local build, or complete end-to-end multiplayer test has been reported. Do not say the game is fully tested or that a deployment succeeded without evidence.

### Collaboration and memory-file rule

- The user wants to discuss the game design and implementation collaboratively before changes are made.
- **Whenever a meaningful game decision is agreed, a feature is implemented, a bug is found/fixed, a migration is changed/applied, or a test result is confirmed, update this repository's `MEMORY.md` with the important point.** Commit the memory-file update directly to the GitHub repository so it travels with the project.
- Do not record tentative ideas as confirmed requirements. Label them as proposed/open questions until the user agrees.
- Keep the memory concise and structured; avoid duplicating the full card library or pasting large code blocks into it.
- Continue using direct GitHub edits when implementation is requested. Work step by step and do not run a local build unless the user asks; the user prefers to run local builds themselves.
- Keep this project separate from SmartStudy.
