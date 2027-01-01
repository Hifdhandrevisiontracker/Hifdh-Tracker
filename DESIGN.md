# My Companion: design language

Read this before building or changing any screen. Based on The Premium App Playbook (Builder Cult).

## Genre: Quiet
People open the app to finish today's portion, so it is calm, clear and fast.
No mascot: a cartoon character does not belong next to the Qur'an.

## What we own: the Khatam star
An eight-pointed star with 30 rays. One ray = one juz, filling as it is memorised.
- Stats: the full star (`khatamStar()` in `js/icons.js`), with pages memorised in the centre.
- Today: the star's outline draws itself as tasks are ticked, and fills when all are done.
- The win: the same star lights up ray by ray. This is the moment people screenshot.

Do not use it as wallpaper or decoration. It always shows real progress.

## Colour
- One tinted background, one accent (`--ac`, `--ac-btn`). The user picks the accent.
- Accent = done, strong or the main action. Amber (`--warn-*`) = weak pages. Red = delete or error.
- Flat surfaces. No decorative gradients. (Exceptions: the page fold in the reader and the Tasbih looks the user picks.)

## Type
- One interface family: the phone's own font (`--sans`). Qur'an scripts keep their own fonts.
- Hero 1.9rem/800 · star number 2.9rem/800 · title 1.06rem/750 · body 1rem · label .76rem.

## Space and shape
- Spacing 4 / 8 / 16 / 24 / 32.
- Corners: surfaces 20px, controls 12px, pills fully round. Use the `--r-*` tokens.

## Motion
- Things settle: `--spring` with `--t-spring`. The star's rays draw in order.
- Always respect `prefers-reduced-motion`.

## Icons
- One set, drawn as 1.8 outlines on a 24 grid: `gi('name')`. Never use emoji as icons.

## Voice: warm, short, specific
1. "Juz 9 is next to light up. Pages to go: 11."
2. "Weak pages: 12. Give them a visit this week."
3. "Your streak is at 6. Today's pages make it 7."
4. "No notes here yet. Start with the last thing your teacher corrected."
5. "Assalamu alaikum. Surah Al-A'raf, page 172, is waiting for you today."

Never guilt the user about missed days. Every line exists in English, Arabic, Malay and Uzbek.

## The moments
- Empty: one icon, one human sentence, one action.
- Error: say what happened and what to do next. Never blame the user.
- Win: the star, the number, one line of thanks to Allah, one button.

## Before shipping a screen
- [ ] One job and one hero element
- [ ] One accent, and every other colour means something
- [ ] No emoji as icons, no decorative gradient
- [ ] Motion settles
- [ ] Empty, error and win states designed
- [ ] Checked in all 4 languages, light and dark, and right-to-left
