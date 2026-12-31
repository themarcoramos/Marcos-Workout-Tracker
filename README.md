# Marco's Workout Tracker

An installable, offline-capable workout logger for your phone. Log weight, reps and effort (RPE) for every set, get an automatic rest timer, and find out when you hit a personal record. It suggests your next weight, charts your progress, and comes with a 13-week push/pull/legs program, six ready-made programs, and a builder for designing your own training days.

**Live app:** https://themarcoramos.github.io/Marcos-Workout-Tracker/

## Why I built it

I used to log my workouts in my notes. Notes can store numbers, but they can't time my rest between sets or show me what I lifted last time. So I built a tracker that does both and keeps everything on my own device.

## Features

- **Ultimate PPL program:** a short guide to how it works, plus 3 phases, 13 weeks, 4 workouts a week, each with the sets, reps, target RPE, rest and form videos from the program PDF.
- **RPE picker:** tap the RPE box on any set to rate it from 1 to 10 (half points supported). The target RPE for the set is highlighted, and the box is colour-coded from cool (easy) to hot (max effort).
- **Rest timer:** starts when you tick a work set, using that exercise's rest time (-15s, +15s and skip buttons). It plays a sound when time is up, keeps counting if you open another page, and the screen stays on while a workout is open. Stretch holds have a 30s timer.
- **Reps:** type the reps you actually did next to the program's target. Ticking a set without typing accepts the grey numbers: last time's weight and the low end of the rep target.
- **Last time:** shows what you lifted last time for the same exercise and pre-fills the weight.
- **Personal records:** a set gets a PR badge when it's your heaviest ever for that exercise, or your most reps at a weight you've used before. The Records page lists your best set for every exercise, your latest records and your recent workouts.
- **Next weight:** suggests what to lift from your last reps, your RPE and the target for the day. It eases you back in after time off and goes lighter on lighter weeks. Tap Use to fill it in, or turn it off in Settings.
- **Plates and warm-ups:** shows which plates go on each side and a warm-up ramp for any weight.
- **Your notes:** save a note on any exercise, and it shows every time you do it.
- **Progress:** weekly totals, a workout calendar, sets per muscle, and a chart for every lift (estimated one-rep max, heaviest, total lifted). You can log body weight too.
- **Scheduled programs:** programs with set weeks, like Ultimate PPL, each with its own tile, progress ring, supersets, drop sets and cardio targets. **Made for Marco** is my own: 12 weeks with an optional extra day each week and a walk-to-run plan. The Stronger By Science programs change each lift's weight by how your last set went.
- **Home page:** the program you're on, with a barbell that gains a plate for each workout you finish that week, and your next workout one tap away.
- **Build a program:** answer a few questions and get weeks of workouts made for your goal, days, equipment and time, or mix days from any of the programs. Everything can be changed.
- **Exercise library:** 414 exercises, each with a form video, filtered by muscle or equipment.
- **Muscles:** a body map shaded by the sets you did this week. Tap a muscle for what it does, its parts, how to train it, its exercises, and how your programs compare.
- **Ready-made programs:** Full Body Basics, Upper / Lower, Barbell Strength, Dumbbells Only, No Equipment and 30-Minute Express. Adding one copies its days into Your workouts, where you can change anything.
- **Nutrition:** daily calorie, protein, carb, fat and water targets from your own numbers, a food log with USDA figures, and what to eat around a workout. Days you train the muscles your guide focuses on can get extra food. Estimates for healthy adults, not medical advice.
- **Barcode scanning and meal plans:** scan a package to log it, plan a week of meals that fit your targets, and get a grocery list. Barcodes are read on the phone. Only the number goes to [Open Food Facts](https://world.openfoodfacts.org) (open data, ODbL).
- **Workout summary:** tap Finish workout to see the total weight you lifted and something that weighs about the same.
- **Restart and clear:** restart the whole program (records and history stay) or clear a single workout. Both ask first and can be undone for a week from Backup and restore.
- **Program progress:** a live set counter on every workout, and the day, week, phase and program rings fill up and turn green as you finish sets.
- **Continue button** on the home page that jumps back to your last workout.
- **Design your own program:** under Your workouts on the home page. Build your own training days from the exercise library, start from a Push/Pull/Legs/Upper/Lower/Full body template or a blank day, set sets, reps, target RPE and rest for each exercise, add swap options, and add exercises of your own. Each day is logged with the same set rows, RPE picker, rest timer and "Last time" hints as the PPL program. Finishing a workout saves it to a short history and starts a fresh run next time.
- **Backup and restore:** save everything you've logged to one file and load it back on any device. You see what's in a backup before restoring it, a restore can be undone for a week, and the home page reminds you when your last backup is more than two weeks old.
- **Spreadsheet export:** download every set you've logged as a .csv file.
- **Private by design:** everything you log is saved in your browser (localStorage), separately for every week. There are no accounts and no backend, and the app sends your workout data nowhere.

## Install as an app

The site is a PWA: it can be added to a phone's home screen and works offline. YouTube form videos load from YouTube, so those need a connection.

- iPhone/iPad: open the site in Safari, tap Share, then Add to Home Screen.
- Android: open in Chrome, then menu, Install app.
- Heads up: the installed app keeps its own saved data, separate from the browser tab, so workouts logged in the browser won't appear in it. To move them over, back up in the browser and restore the file in the app.

## How it's built

- Plain HTML, CSS and JavaScript. No framework, no build step, no backend.
- Each week and day of the program is its own static page. `app.js` holds the shared behaviour (set logging, RPE picker, rest timer, progress, "last time" hints), and `custom.js` powers the day builder.
- A service worker caches every page so the whole program works offline.
- Built with AI-assisted development.

## Program credit

The 13-week program in this app follows Jeff Nippard's [The Ultimate Push Pull Legs System](https://www.jeffnippard.com/products/the-ultimate-push-pull-legs-system). This is an unofficial personal tracker and is not affiliated with or endorsed by him. If you want the full program, get it from him.

The Stronger By Science programs follow Greg Nuckols' spreadsheets from [Stronger By Science](https://www.strongerbyscience.com/). This app isn't affiliated with or endorsed by him.

## Form videos

Videos open on YouTube and belong to the people who made them, including Jeff Nippard, Scott Herman Fitness and MuscleWiki. This app isn't affiliated with them.

## Files

- `app.css` and `app.js`: shared styles and behaviour for every page.
- `program.js`: generated list of every workout day, used for the progress tiles.
- `custom.html`, `custom-edit.html`, `custom-day.html` and `custom.js`: the Design your own program pages (your days, the day editor with the exercise picker, and the workout page). Your program is saved in the browser under `custom:*` keys, so it stays on that device.
- `data.js`: everything about saved data, loaded by every page: workout history, records, totals, resets and undo. It lists which saved keys belong to the app (`isOurs`); if you start saving a new kind of key, add it there or it won't be backed up.
- `lift.js`: the training math (next weight, warm-ups, plates, estimated max, weekly totals). No page code.
- `gym.js`: the tools on every workout page that use it, plus notes, keeping the screen on, adding and skipping sets, folding finished lifts and stuck-lift alerts.
- `muscles.html` and `anatomy.js`: the Muscles page. Its text and the list of which exercises work which muscle are in `muscles.js`. A new library exercise needs a line there too.
- `body.js`: the body drawing, from react-native-body-highlighter by ELABBASSI Hicham, under the MIT License (kept at the top of the file).
- `progress.html` and `progress.js`, `library.html` and `library.js`, `settings.html` and `settings.js`: those pages.
- `programs.js`: the ready-made programs.
- `meals.html` and `meals.js`: the Meal plan page and grocery list. `planner.js` picks the foods and works out the amounts.
- `nutri-core.js`: the food picker, portions, saved meals and Open Food Facts lookups, shared by both food pages. `scan.js`: the barcode scanner, using zxing-wasm (MIT) in `vendor/zxing/`.
- `nutrition.html` and `nutrition.js`: the Nutrition page. `fuel.js` has the math, including what you really burn once you have about 2 weeks of food and weigh-ins, `foods.js` the foods (USDA Standard Reference, release 28) and `diets.js` the guides. Add a guide there and it becomes a choice.
- `plans.js`: programs with a week-by-week schedule. Add one there and it gets its own pages.
- `upper-lower.js`: the two Upper Lower programs, written more compactly because every week differs.
- `dan-green.js`: Dan Green's 10-week strength program, written as percentages.
- `index.html`: the home page, with your current program. `programs.html`: the list of every program.
- `build.html` and `build.js`: the Build a program page. `builder.js` chooses the exercises, sets and reps. `my-plans.js` turns saved programs into ones `plan.js` can run. `ppl.js`: the Ultimate PPL days as data, generated from its pages.
- `powerbuilding.js`: Jeff Nippard's 10-week Powerbuilding 3.0, 5 days a week, with a choice of tests at the end.
- `essentials.js`: Jeff Nippard's 12-week Essentials Program, 3 days a week.
- `fundamentals.js`: Jeff Nippard's 8-week Fundamentals Hypertrophy Program, for 3, 4 or 5 days a week.
- `pure-bodybuilding.js`: Jeff Nippard's 10-week Pure Bodybuilding Program, Phase 2, 5 days a week.
- `transformation.js`: Jeff Nippard's 12-week Bodybuilding Transformation System, 5 days a week, for beginners or for intermediate to advanced lifters.
- `muscle-ladder.js`: 13 of the 20 programs in Jeff Nippard's book, The Muscle Ladder, for 2 to 6 days a week.
- `at-home.js`: At Home, No Equipment. 8 weeks of floor-only workouts that change when you pick what you have.
- `comeback.js`: Jeff Nippard's 4-week Comeback Program, for 4 or 6 days a week.
- `made-for-marco.js`: my own 12-week program for glutes, arms, strength and cardio, built from ideas in the others.
- `favorites.js`: Jeff's Favorites, 8 weeks built from Jeff Nippard's first choice and backup exercise for each muscle.
- `fit-model.js`: the Fit Model Program, 12 weeks of off-season upper/lower training with extra lat and glute work, and cardio that builds to a 5K.
- `muscle-up.js`: 16 weeks to a first strict muscle-up. The last 8 follow a free guide by THYMOS.
- `card.html` and `cards.js`: the C.A.R.D. Workout, dealt from a shuffled deck.
- `sbs.js`: the six Stronger By Science programs for 3 to 6 days a week, and the rules that move each lift's weight.
- `plan.js`, `plan.html` and `plan-day.html`: show the programs in `plans.js`, `upper-lower.js`, `dan-green.js`, `powerbuilding.js`, `comeback.js`, `essentials.js`, `fundamentals.js`, `pure-bodybuilding.js`, `transformation.js`, `muscle-ladder.js`, `at-home.js`, `made-for-marco.js`, `favorites.js`, `fit-model.js`, `muscle-up.js` and `sbs.js`.
- `records.html` and `records.js`: the Records page.
- `history.js`: looking back at a finished workout and correcting it, for Progress and Records.
- `backup.html` and `backup.js`: backup and restore.
- `exercises.js`: the exercise library the picker uses (name, muscle group, form video, starting sets/reps/RPE/rest). Add or edit entries to change what people can pick from.
- `manifest.webmanifest`, `sw.js`, `icons/`: what makes it installable and offline-capable. `sw.js` caches every page; if you add a new page, add it to the `PRECACHE` list (it also gets cached the first time it's visited).
- `fonts/`: Barlow by Jeremy Tribby, under the SIL Open Font License (`fonts/LICENSE`).
