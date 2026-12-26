# Project Memory — Strip Snakes and Ladders

Last updated: 2026-12-26

This file is the persistent working brief for the game project. Update it as decisions are made. Do not treat unresolved items as confirmed requirements.

## Project goal

Build a browser-based, adult-only Snakes and Ladders party game for consenting adults. The game should support couples and groups, configurable Truth and Dare decks, and an admin interface for managing cards. Organize and finalize the card library before starting the main website implementation.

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
- The four resent batches contain 215 submissions total; the number of unique cards retained from them is lower after deduplication.

Important content-handling notes:
- Submission counts are not verified unique-card totals.
- The additional older Sexy Truth batches contain overlapping ideas and must be deduplicated when their full wording is available.
- The exact full wording of all older batches is not available in this repository brief. Do not invent or reconstruct missing card wording and do not claim the master deck is complete. Ask the user to resend any missing batches before producing a definitive deduplicated export.
- Exclude or safely rewrite prompts involving non-consenting outsiders, unsolicited sexual messages, public exposure, sharing intimate content without consent, or invasive/unsafe activities.
- Keep the game restricted to consenting adults. Make consent explicit, allow anyone to pass without pressure, and avoid graphic sexual instructions.
- The latest organized batch was compared against the existing cards. The repeated age-gap question was not added again. The supplied Sexy Truths are retained in that deck; dating-focused entries are grouped there as submitted. The Funny and Group sections now include the newly supplied prompts. Further deduplication against the older, not-yet-resent source batches remains pending.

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

*No newly resent cards in this section yet.*

#### Sexy

*No newly resent cards in this section yet.*

#### Funny

*No newly resent cards in this section yet.*

#### Group

*No newly resent cards in this section yet.*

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

## Decisions still open

Confirm these before implementation:
- Frontend framework, styling approach, and hosting/deployment target.
- Whether games are online multiplayer across devices or local/pass-and-play.
- How players create/join a room and whether a room code is needed.
- Whether reaching square 100 requires an exact roll.
- Detailed snake/ladder movement and turn-order behavior when a six is rolled.
- Whether the clothing-removal penalty is triggered once per six-roll streak or has any further escalation.
- Exact schema/fields for cards and player categories.
- Admin authentication and authorization approach.

Do not silently decide these items in code; ask the user or propose a clearly labeled default first.

## Build order

1. Collect/resend all card batches needed for a complete source of truth.
2. Categorize, deduplicate, review for consent/safety, and finalize the card library.
3. Confirm the remaining gameplay and technical decisions.
4. Design the data model and application structure.
5. Implement the game and admin card manager.
6. Test both modes, deck exhaustion/reshuffling, skip behavior, player categories, and game-state edge cases.

## Collaboration preferences

- Work in stages; do not rush into implementation before card organization is complete.
- The user has used Claude for coding on other projects, so prompts for Claude may be useful if requested, but do not assume Claude is the chosen implementation tool for this project.
- Do not push unrelated changes or claim tests/builds have run unless they actually have.
