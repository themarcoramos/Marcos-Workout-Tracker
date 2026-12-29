/* Programs with a set schedule, besides Ultimate PPL. Add one here and it gets a tile, week pages and workouts.
   Exercises, sets and reps follow the program. The form cues are written for this app, not copied from it.

   days:   the workouts. t is the usual rest in seconds, c a short cue, u swaps.
     s     the sets: [ kind, reps, label, rest seconds ]
           warm = warm-up, work = main set, back = lighter back-off set,
           drop = drop set, pause = rest-pause set, cluster = one set split up by 10-second rests,
           hold = stretch hold (seconds instead of reps)
           Rest is optional: it defaults to the exercise's, and to none right before a drop set.
     with  the exercise it's paired with. "first" means go straight to that one, "second" means rest after it.
   phases: which weeks do which days, and that stretch's cardio: [ what, sessions a week ]
   Never reuse or renumber an id, week, day or exercise position once someone has logged with it. */
window.PLANS = [
    {
        id: "cbumchest", n: "Thicc and Joocy Chest", sub: "12 weeks, one chest day a week", icon: "CB",
        by: "Chris Bumstead", about: "A chest day to use once a week, with cardio targets. Swap it in for a push or chest day in the program you're already running.",
        note: "The book doesn't list rest times or RPE targets, so the rest timer uses common ones: 2 minutes for presses, 90 seconds for flyes.",
        days: {
            one: { n: "Chest 1", ex: [
                { n: "Pec Deck", t: 90, u: ["Mid Cable Fly", "DB Flye"], c: "Handles at mid-chest height. Soft elbows, slow stretch, hard squeeze.",
                    s: [["work", "15"], ["work", "12"], ["work", "12"], ["drop"]] },
                { n: "Incline DB Press", t: 120, u: ["Incline Machine Press", "Low Incline DB Press"], c: "Shoulder blades pinned back and down. Stop just short of locking out.",
                    s: [["warm", "12"], ["warm", "12"], ["work", "10"], ["work", "10"], ["drop"], ["back", "12–15"]] },
                { n: "Decline Hammer Strength Press", t: 120, u: ["Machine Chest Press", "Dip"], c: "Stop when your elbows reach 90 degrees, to spare your shoulders.",
                    s: [["work", "12"], ["work", "12"], ["work", "10"], ["pause"], ["drop"], ["drop"]] },
                { n: "Incline DB Flye", t: 90, "with": ["first", "Hex Press"], u: ["Incline Cable Fly"], c: "Wide arc, slight bend in the elbows. Only as deep as feels good.",
                    s: [["work", "15"], ["work", "12"], ["work", "10"], ["pause"], ["drop"], ["drop"]] },
                { n: "Hex Press", t: 90, "with": ["second", "Incline DB Flye"], u: ["Close-Grip DB Incline Press"], c: "Press the dumbbells together the whole time, up and down.",
                    s: [["work", "15"], ["work", "12"], ["work", "10"], ["pause"], ["drop"], ["drop"]] },
                { n: "Dip", t: 90, "with": ["first", "High-to-Low Cable Fly"], u: ["Weighted Dip", "Decline Push-Up"], c: "Lean forward to keep it on your chest. Leave weight blank for bodyweight.",
                    s: [["work", "To failure"], ["work", "To failure"], ["work", "To failure"]] },
                { n: "High-to-Low Cable Fly", t: 90, "with": ["second", "Dip"], u: ["Pec Deck"], c: "Hands meet low in front of you. Pause and squeeze.",
                    s: [["work", "15"], ["work", "12"], ["work", "12"], ["drop"], ["drop"]] }
            ] },
            two: { n: "Chest 2", ex: [
                { n: "High-to-Low Cable Fly", t: 90, "with": ["first", "Low-to-High Cable Fly"], u: ["Pec Deck"], c: "Light and controlled. This is here to wake your chest up.",
                    s: [["work", "15"], ["work", "12"], ["work", "12"]] },
                { n: "Low-to-High Cable Fly", t: 90, "with": ["second", "High-to-Low Cable Fly"], u: ["Incline DB Flye"], c: "Scoop up to eye level. Keep your shoulders down.",
                    s: [["work", "15"], ["work", "12"], ["work", "12"]] },
                { n: "Incline Smith Machine Press", t: 120, u: ["Incline DB Press", "Incline Barbell Bench Press"], c: "Bar to upper chest. Keep the tension on by not locking out.",
                    s: [["warm", "12"], ["warm", "12"], ["work", "10"], ["work", "10"], ["pause"], ["drop"], ["drop"]] },
                { n: "Incline Hammer Strength Press", t: 120, u: ["Incline Machine Press"], c: "Chest up. On the last set, rest 10 seconds between each group of 6.",
                    s: [["work", "12"], ["work", "12"], ["cluster", "6+6+6"]] },
                { n: "DB Pullover", t: 90, "with": ["first", "Incline Push-Up"], u: ["Cable Lat Pullover"], c: "Breathe out as it goes back. Stop where the stretch is comfortable.",
                    s: [["work", "15"], ["work", "12"], ["work", "10"]] },
                { n: "Incline Push-Up", t: 90, "with": ["second", "DB Pullover"], u: ["Push-Up"], c: "Hands on a bench. Body in one straight line.",
                    s: [["work", "To failure"], ["work", "To failure"], ["work", "To failure"]] },
                { n: "Pec Deck", t: 90, u: ["Mid Cable Fly", "DB Flye"], c: "After the last set, sit in the stretch. Ease off if your shoulders pinch.",
                    s: [["work", "15"], ["work", "15"], ["work", "10", "", 0], ["hold", "60–90s hold", "In the stretch", 60]] }
            ] },
            three: { n: "Chest 3", ex: [
                { n: "Barbell Floor Press", t: 150, u: ["Close-Grip Bench Press", "Hex Press"], c: "Use a spotter for this one. Pause when your upper arms touch the floor.",
                    s: [["work", "12"], ["work", "12"], ["work", "6–8"], ["pause"]] },
                { n: "Incline Barbell Bench Press", t: 120, u: ["Incline DB Press", "Incline Smith Machine Press"], c: "Bar to upper chest, elbows a little tucked. Have a spotter or safeties set.",
                    s: [["warm", "12"], ["warm", "12"], ["work", "10"], ["work", "10"], ["drop"], ["drop"], ["back", "12"]] },
                { n: "Landmine Chest Press", t: 90, u: ["Close-Grip Machine Press"], c: "Try it kneeling. Press your palms together and squeeze at the top.",
                    s: [["work", "12"], ["work", "12"], ["work", "10"], ["drop"]] },
                { n: "Incline Cable Fly", t: 90, u: ["Incline DB Flye", "Low-to-High Cable Fly"], c: "Bench set between the pulleys. Finish by holding the stretch.",
                    s: [["work", "15"], ["work", "12"], ["work", "10"], ["drop", "", "", 0], ["hold", "30–60s hold", "In the stretch", 30]] },
                { n: "Machine Chest Press", t: 90, "with": ["first", "Push-Up"], u: ["Close-Grip Machine Press"], c: "Handles at mid-chest. On the last set, rest 10 seconds between each group of 8.",
                    s: [["work", "12"], ["work", "12"], ["cluster", "8+8+8"]] },
                { n: "Push-Up", t: 90, "with": ["second", "Machine Chest Press"], u: ["Incline Push-Up"], c: "The book pairs these without giving reps, so go until your form slips.",
                    s: [["work", "To failure"], ["work", "To failure"], ["work", "To failure"]] }
            ] }
        },
        phases: [
            { n: "Weeks 1 to 4", from: 1, to: 4, days: ["one"], cardio: [["30 min steady cardio", 3]] },
            { n: "Weeks 5 to 8", from: 5, to: 8, days: ["two"], cardio: [["30 min steady cardio", 2], ["20 min: 10 easy, 10 intervals", 2]] },
            { n: "Weeks 9 to 12", from: 9, to: 12, days: ["three"], cardio: [["30 min steady cardio", 2], ["30 min: 20 easy, 10 intervals", 3]] }
        ]
    }
];
