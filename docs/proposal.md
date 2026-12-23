# Proposal: a better game, then a Play Store game

Written 2026-12-23. Size: S = one short job, M = one session, L = several sessions.

## In short
1. Give the game an **ending at page 20** and let the player's **own drawings hang in the corridor**. Those two do the most for the least.
2. Pack it as an Android app with **Capacitor**. The game stays one codebase and runs offline.
3. Release it **free, without payments**, and add one "unlock the rest" purchase later if people like it. A free app can never become a paid one, but it can always add an unlock.
4. The **test with 12 people for 14 days** is the longest wait, so look for testers first.

## Part 1: improve the game

**Update:** number 1 is done in the owner's version: page 20 is the goal, then the game is unlimited, with four monsters and three bosses that only live there.

What is strong today: one idea nobody else has (anything you draw is a spell), a look of its own, bosses with character. What is thin: a run has no goal except "further", nothing carries over but a score, the four papers differ only in colour, and your drawings vanish the moment they are cast.

| # | Idea | Why | Size |
|---|---|---|---|
| 1 | **An ending.** Page 20 is the fourth boss. Beat The Big Spill and the sketchbook closes: a finished book, your name on the cover, credits by the monsters. After that, "Keep going" is the endless mode of today. | A goal to talk about and come back for. Test bots say it is in reach: an average player gets to page 9, a good one to page 21. | M |
| 2 | **Your drawings stay.** The best doodle of each page is pinned to the corridor wall as you walk on. Game over leafs through them, and Share sends the whole book. | It is your game then, not ours. It also makes the picture people share. | M |
| 3 | **Every paper has its own rule.** Graph paper: lines snap straight and cut deeper. Brown paper: ink soaks in and keeps hurting for a second. Midnight paper: it is dark, and only your ink gives light. | Page 6, 11 and 16 become new, not just harder. | M |
| 4 | **Pens to unlock.** Four pens that each bend one rule: fat marker (wide, thirsty), chalk (cheap, breaks up), quill (corners throw two sparks), crayon (loops burn). Unlocked by deeds, for example "beat King Claw", never by money or waiting. | A reason for the next run, and different runs. | M |
| 5 | **More secret doodles**, from 6 to 12: a heart heals once per page, an umbrella stops thrown things, a fish calls a friend. | Finding them is the most talked-about kind of fun here. | M |
| 6 | **Feel in the fingers:** short buzzes on crits and blocks are in now. An app can do finer ones: a tick per crit, a rumble when a boss lands. | Cheap, and it helps teach the tap. | S |
| 7 | **Relaxed mode:** attacks 40% slower, no score table. | Children and tired people. The switch is one number. | S |
| 8 | **Easier for everyone:** buttons can swap sides for left hands, bigger text. (The tap ring now also says TAP!, so it no longer depends on colour.) | More people can play. | S |

**Order I would build:** 1, 2, then 6 to 8 together, then 3, 4 and 5. Numbers 1, 2 and 6 to 8 before the store release, the rest as updates.

**Leave out:** ads, energy timers, daily rewards, accounts, online tables. They cost trust and bring privacy paperwork.

## Part 2: the Play Store

### What must change in the game
| What | Why | Size |
|---|---|---|
| **Replace the music** | YuE2 performed it and its licence is non-commercial. Keep the ACE Music compositions and render them another way: ACE Music itself (free to use commercially; hiss is its known weakness) or ACE-Step 1.5 XL (MIT licence). Both are on your PC. You judge by ear. | M |
| **App shell with Capacitor** | Packs all files inside the app, so no internet and no own web address needed. | M |
| **Phone habits** | Back button pauses, upright screen only, notch and gesture bar kept free, sound stops when a call comes in. | S |
| **Share through Android** | The web way of sharing a picture probably does not work inside an app shell. Needs a small add-on. | S |
| **Saves that last** | Phones may clear a web page's storage. Move scores and the Doodlebook to the app's own storage. | S |
| **Icon and store pictures** | The game has no icon yet. Nib on a yellow page. | S |
| **Try it on a cheap phone** | Nobody has played a full run on a real phone. Aim: 60 pictures a second on a three-year-old budget phone. | S |

The new sound effects are no problem: the recordings are free for any use, and Stable Audio 3 allows sale below US$1M a year.

### Steps, in order
1. **You:** play a full run on your phone with the web version. Is the tap fair? Are the boss warnings long enough?
2. **You:** decide on a name. Check that no other game on Play is called Endless Corridor.
3. **You:** open a Google Play developer account (one-time fee of about US$25, ID check). I cannot do this for you.
4. **You:** find 12 or more testers with Android phones, better 15 to 20, because some stop.
5. **Me:** music, app shell, phone habits, icon, pictures, store text, privacy page.
6. **You:** upload to the closed test. Testers stay in for 14 days in a row.
7. **Me:** fix what they find, tune the tap and the bosses.
8. **You:** ask Google for production access, then publish.

### Rules to know
Read on Google's own pages, 23 Dec 2026, unless marked "check". Rules change: look again before uploading.
- **Closed test:** new personal accounts need at least 12 testers for 14 days in a row before a public release.
- **Android version:** new apps must target Android 16 (API 36). Capacitor 9 targets the version after that, so it is fine.
- **Privacy page and Data safety form:** both needed, even though the game collects nothing.
- **Age rating questionnaire:** needed for every app.
- **Children:** if under-13s are part of the audience, Google's Families rules apply (strict about ads and add-ons; we have none). With "13 and up" they do not, but then the store page must not look made for small children, and this art is cute.
- **Pictures:** icon 512x512, banner 1024x500, 2 to 8 phone screenshots.
- **What the public sees about you (check):** legal name, country and a contact email. Once you sell anything, your full address too. That is one more reason to start free.
- **AI-made art and music (check):** no duty to declare it was found.
- **Upload format (check):** an Android App Bundle, signed through Google.
- **Not confirmed:** Google's rule against apps that only wrap a website. The game would sit inside the app and work offline, so I expect no trouble.

### Money
Start free with nothing to buy. If it is liked, add one purchase: papers 1 and 2 stay free, the rest of the book unlocks once and for ever.

## Decisions for you
- Is page 20 the ending?
- Free first with a later unlock, or a small price from day one?
- For everyone, or 13 and up? It decides which of Google's rules for children apply.
