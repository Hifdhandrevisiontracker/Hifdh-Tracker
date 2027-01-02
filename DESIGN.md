# My Companion: design language

Read this before building or changing any screen. The look is shared with StudyHub, our other app, so the two feel like one family. The rules behind it come from The Premium App Playbook (Builder Cult).

## Genre: Quiet
People open the app to finish today's portion, so it is calm, clear and fast.
No mascot: a cartoon character does not belong next to the Qur'an.

## What we own: the Khatam star
An eight-pointed star with 30 rays. One ray = one juz, filling as it is memorised.
- Stats: the full star (`khatamStar()` in `js/icons.js`), with pages memorised in the centre.
- Today: when every task is done, the star rises as the sun over the path.
- The win: the same star lights up ray by ray. This is the moment people screenshot.

Do not use it as wallpaper or decoration. It always shows real progress.

## Colour (StudyHub's palette)
- Paper: ivory `#f6f1e7` by day, green-black `#12241e` by night. White (`data-paper="white"`) is the second day look: the user picks it in Settings → Appearance, and Auto keeps it.
- One accent (`--ac`, `--ac-btn`): emerald by default. The user can pick Sand & gold, Ocean or Lavender; only the accent and its glow change.
- Text on the accent is always `--ac-btn-tx`, never plain white: at night the accent is light and its text is dark.
- Gold (`--gold`, `--gold-bg`, `--gold-tx`) = highlights: the streak flame, the hifdh bar, goal tiles. Gold text uses `--gold-tx`.
- Amber (`--warn-*`) = weak pages. Red = delete or error.
- A faint warm glow sits behind Today, Stats, Tools and Profile. Never behind the Qur'an, a quiz or a form.

## Type
- Titles and big numbers: Fraunces, light (`--serif`, `--hw`). Everything else: Inter (`--sans`).
- Arabic uses the phone's own Arabic font, a little bolder. Qur'an scripts keep their own fonts.
- Page title 2.1rem, hero title 1.6rem, card title 1.25rem, row title 1rem/500, details .84rem.
- Both fonts live in `fonts/` (open licence), so the app needs no outside font server.

## Space and shape
- Spacing 4 / 8 / 16 / 24 / 32.
- Cards 24px, the hero 28px, icon tiles and inputs 14px, buttons fully round. Use the `--r-*` tokens.

## The shared pieces
- Hero card (`.hero`): one per screen. Serif title, one big button, three figures. Under a landscape it is `.hero.now` and overlaps the hills.
- List (`.list-card` with rows): icon tile, title, one grey line, chevron. Tasks use it too, with a circle to tick.
- Buttons: filled pill = the main action, glass pill (`.g`) = the second one.
- Switcher (`.seg`, `.seg3`, `.switch-pill`): a rounded track with the chosen option raised.
- Menu: a floating pill. It is not shown in the Mushaf: the back arrow in the top bar leaves the page.

## The Mushaf page
- It looks like the printed Madinah Mushaf (large size, blue border): pale blue page, blue border with vines, juz tab on the right, surah tab on the left, page number below. Pages 1 and 2 have the round text field and the flower border.
- Everything is our own SVG drawing in `js/frame.js`. Never paste scans or artwork from a printed Mushaf.
- The border stands between the top and bottom bars, so it is whole with or without them, and a tap never moves the page.
- The frame keeps its blue whatever accent the user picks. It has its own night colours (`FR_PAL`).
- The light of this screen is its own setting: same as the app, day or night (`rdState().mode`, read by `applyTheme()`).
- The words, marks and line breaks are exact. `mpFitDk()` only changes size, spacing and letter width: wide letters from the font first, then word gaps.
- Every 15-line page has the same letter size and row height. Never size a page from its own lines.
- Ayah numbers: the marker of the print. Filled blue = bookmarked. Gold = has similar ayahs, only when the user turns that on in Settings.
- Nothing floats over the page: no "back to page" button or other pill.
- A new quarter of a hizb: a pink diamond on the outer border beside its line, and its name in the bottom border.

## Motion
- Things settle: `--spring` with `--t-spring`. The star's rays draw in order.
- Always respect `prefers-reduced-motion`.

## The Journey (the landscape)
- One picture for the whole app, drawn by `js/scene.js`: sky, hills, a path and its stops. No image files.
- It always shows real progress. Today: each task is a stop, gold once ticked; the sky goes from dawn (nothing done) to sunrise to full day (all done, with the Khatam star as the sun). The dark theme keeps the night.
- Ascension: see below.
- Full scenes only on Today, Stats, Ascension, the welcome and the win. Every other screen gets the thin strip of hills behind its title (`scHead`, done by `setHdr`).
- Never behind the Qur'an page.
- Labels take dark or light ink from the hill they stand on (`SC_AT`): never set a label colour by hand.
- At most four stops on Today; more would crowd a small phone. The full list is below.
- In Arabic the whole picture is mirrored.

## The Ascension (`js/ascent.js`)
- One mountain, thirty steps, one juz each, in the order the user memorises: green valley, blue hills, bare rock, snow, then the Khatam star above the summit.
- Gold stairs = memorised, as far as the page you are on. The ring around the current step = its pages. A gate stands after 10 and after 20 juz and turns gold once passed.
- Opening it carries you up from the valley to your step (a touch stops it; no movement with reduced motion).
- The card at the bottom stays: your step, its pages, one button to the Mushaf.
- Completing a juz shows the small mountain (`peakPic`) with you one step higher, instead of the star.
- Steps are juz, never ranks or titles: a person's rank is with Allah. The quote stays exactly as it is.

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
- [ ] No emoji as icons, no gradient except the shared glow and the landscape
- [ ] Motion settles
- [ ] Empty, error and win states designed
- [ ] Checked in all 4 languages, light and dark, and right-to-left
