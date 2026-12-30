/* Jeff Nippard's Comeback Program: 4 weeks back to normal training after a break, for 4 or 6 days a week.
   Sets, reps, effort and warm-up sets follow the program. The form cues are written for this app, not copied from it.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, rest in seconds, cue, the program's own video when it isn't the library's, which max its % goes by ]
    var MOVES = {
        squat: ["Squat", ["Hack Squat", "Smith Machine Squat", "Leg Press"], 180, "Practice your form. Sit back and down, and keep your knees from caving in. If you swap to leg press, add 15 back extensions.", "", "squat"],
        stepup: ["DB Step-Up", ["Walking Lunge", "Single-Leg Leg Press"], 120, "6 for each leg. Use a box just under knee height.", "https://www.youtube.com/watch?v=NcBM4Pl0ZU8"],
        legcurl: ["Lying Leg Curl", ["Seated Leg Curl", "Sliding Leg Curl"], 90, "Think about your hamstrings doing the work.", "https://www.youtube.com/watch?v=1Tq3QdYUuHs"],
        calf: ["Standing Calf Raise", ["Seated Calf Raise"], 90, "Go light, and pause at the top and bottom of every rep."],
        crunch: ["Cable Crunch", ["Crunch", "V-Up", "Bicycle Crunch"], 90, "Let your back round as you curl down.", "https://www.youtube.com/watch?v=ToJeyhydUxU"],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press", "Smith Machine Bench Press"], 180, "Practice your form. The bar touches your chest on every rep. Use a spotter or safeties.", "", "bench"],
        shoulder: ["Machine Shoulder Press", ["Seated DB Shoulder Press"], 120, "Keep the tension on the whole set. You're after a pump.", "https://www.youtube.com/watch?v=Wqq43dKW1TU"],
        cross: ["Cable Crossover", ["Pec Deck"], 90, "Feel it in your upper chest."],
        skull: ["DB Skull Crusher", ["Skull Crusher", "Barbell Floor Press", "Barbell Pin Press", "Smith Machine JM Press"], 90, "Elbows stay put. Lower the dumbbells in an arc to just behind your head."],
        egypt: ["Cable Lateral Raise", ["DB Lateral Raise", "Machine Lateral Raise"], 90, "Egyptian style: run the cable between your legs and lean away from the machine."],
        pullin: ["1-Arm Lat Pull-In", ["Lat Pulldown"], 90, "This only wakes up your lats. Go easy and get a pump. Reps are for each arm."],
        pullup: ["Pull-Up", ["Lat Pulldown"], 120, "Full range. Bodyweight is fine, and so is a band or an assist machine."],
        tbar: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Single-Arm Cable Row"], 120, "Elbows back, then pinch your shoulder blades at the top.", "https://www.youtube.com/watch?v=sw1LwNZ3F_w"],
        facepull: ["Face Pull", ["Bent-Over Reverse DB Flye", "Reverse Cable Flye"], 90, "Rope to your forehead. Feel it in your rear delts."],
        curl: ["EZ-Bar Curl", ["DB Curl", "Cable Curl"], 90, "Curl in a wide arc, out and then up. A straight bar or dumbbells work too.", "https://www.youtube.com/watch?v=i1YgFZB6alI"],
        deadlift: ["Deadlift", ["Sumo Deadlift"], 180, "Practice your form. Chest tall, and take the slack out of the bar before you pull.", "", "deadlift"],
        legpress: ["Leg Press", ["Goblet Squat", "Walking Lunge"], 120, "Go light, with smooth reps.", "https://www.youtube.com/watch?v=7H-KpNTYw_k"],
        ball: ["Exercise Ball Leg Curl", ["Sliding Leg Curl", "Seated Leg Curl", "Lying Leg Curl"], 90, "Squeeze your glutes the whole time.", "https://youtu.be/WNB90xXLEOg?t=62"],
        ext: ["Leg Extension", ["Sissy Squat", "Goblet Squat"], 90, "Slow, controlled reps."],
        seated: ["Seated Calf Raise", ["Standing Calf Raise"], 90, "Pause briefly at the bottom of every rep."],
        legraise: ["Hanging Leg Raise", ["Hanging Knee Raise", "Reverse Crunch"], 90, "Stay well short of failure. Just get your abs working.", "https://www.youtube.com/watch?v=hdng3Nm1x_E"],
        ohp: ["Overhead Press", ["Seated Barbell Shoulder Press", "Seated DB Shoulder Press"], 180, "Go light. Press up and slightly back, so the bar ends over your head.", "https://www.youtube.com/watch?v=_RlRDWO2jfg"],
        incline: ["Incline DB Press", ["Incline Barbell Bench Press", "Deficit Push-Up"], 120, "Set the bench low, 15 to 30 degrees. Feel it in your upper chest.", "https://www.youtube.com/watch?v=0G2_XV7slIg"],
        lateral: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], 90, "Raise the dumbbells out as well as up."],
        pushdown: ["Triceps Pressdown", ["Overhead Cable Triceps Extension", "DB Triceps Kickback"], 90, "Elbows stay put. Keep every rep smooth and the same."],
        pushup: ["Push-Up", ["DB Floor Press", "Machine Chest Press"], 90, "There's no rep target. Get a chest pump and stop with about 5 reps left.", "https://www.youtube.com/watch?v=IODxDxX7oi4"],
        pulldown: ["Lat Pulldown", ["Pull-Up", "Underhand Lat Pulldown"], 120, "Hands a bit wider than your shoulders. Let your lats stretch at the top."],
        row: ["Cable Seated Row", ["Chest-Supported T-Bar Row", "Chest-Supported Machine Row", "Single-Arm DB Row"], 120, "Palms facing each other. Pull your elbows down and in.", "https://www.youtube.com/watch?v=4mRy8U542Fo"],
        shrug: ["DB Shrug", ["Barbell Shrug", "Smith Machine Shrug"], 90, "Keep it light. Lean forward a little and squeeze your upper traps.", "https://www.youtube.com/watch?v=cJRVVxmytaM"],
        rear: ["Reverse Pec Deck", ["Reverse Cable Flye", "Bent-Over Reverse DB Flye"], 90, "Feel it in your rear delts."],
        hammer: ["Hammer Curl", ["Reverse Barbell Curl", "Rope Hammer Curl"], 90, "Hold the middle of the handle and grip it hard.", "https://www.youtube.com/watch?v=zC3nLlEvin4"]
    };
    /* Each workout's exercises: short name | warm-up sets | sets | reps | effort (RPE, or % of your max).
       Commas give weeks 1 to 4. */
    var FOUR = [
        ["squat|3|2,2,3,3|5|50%,60%,65–70%,67–72%", "stepup|1|2,2,3,3|6|6,7,7,8", "legcurl|1|2,2,3,3|10–12|7,8,8,8", "calf|0|3|12–15|7,8,8,8", "shrug|1|2,2,3,3|8–10|7,8,8,8", "crunch|0|2,2,3,3|12–15|7,8,8,8"],
        ["bench|3|2,2,3,3|5,5,4,5|50%,60%,65–70%,67–72%", "pulldown|2|2,2,3,3|10–12|7,7,7,8", "cross|1|3|10–12|7,8,8,8", "row|1|2,2,3,3|12–15|7,7,7,8", "egypt|1|2,2,3,3|10–12|7,8,8,8", "curl|0|3|8–10|7,8,8,9", "skull|1|2,2,3,3|10–12|7,8,8,8"],
        ["deadlift|3|2,2,3,3|4,4,3,4|50%,60%,65–70%,67–72%", "legpress|2|2,2,3,3|8|6,6,6,7", "ball|0|2,2,3,3|12–15|6,6,6,7", "ext|0|2|10–12|7,8,8,9", "seated|1|2,2,3,3|15–20|7,7,8,8", "legraise|0|2,2,3,3|6–10|6,6,6,7"],
        ["pullup|1|2,2,3,3|6–8|6,7,7,8", "ohp|2|2,2,3,3|4|5,5,5,6", "tbar|1|2,2,3,3|10–12|6,7,8,9", "incline|1|2|8–10|6,7,8,9", "facepull|0|3|12–15|7,8,8,9", "hammer|0|2,2,3,3|8–10|8,8,9,10"]
    ];
    var SIX = [
        ["squat|3|2,2,3,3|5,5,4,5|50%,60%,65–70%,67–72%", "stepup|1|2,2,3,3|6|6,7,7,8", "legcurl|1|2,2,3,3|10–12|7,8,8,8", "calf|1|3|12–15|7,8,8,8", "crunch|0|2,2,3,3|12–15|7,8,8,8"],
        ["bench|3|2,2,3,3|5,5,4,5|50%,60%,65–70%,67–72%", "shoulder|1|2,2,3,3|8–10|6,7,7,8", "cross|1|2,2,3,3|10–12|7,8,8,8", "skull|1|2|10–12|7,8,8,8", "egypt|1|2|10–12|7,8,8,8"],
        ["pullin|0|2|15–20|4", "pullup|1|2,2,3,3|6–8|6,7,7,8", "tbar|1|2,2,3,3|10–12|6,7,7,8", "facepull|0|3|12–15|7,8,8,8", "curl|0|3|8–10|7,8,8,9"],
        ["deadlift|3|2,2,3,3|4,4,3,4|50%,60%,65–70%,67–72%", "legpress|2|2,2,3,3|8|6,6,6,7", "ball|0|2,2,3,3|12–15|6,6,6,7", "ext|0|2|10–12|7,8,8,9", "seated|1|2,2,3,3|15–20|7,7,7,8", "legraise|0|2,2,3,3|6–10|6,6,6,7"],
        ["ohp|2|2,2,3,3|4|5,5,5,6", "incline|1|2|8–10|6,7,7,8", "lateral|0|2,2,3,3|12–15|7,8,8,9", "pushdown|1|2,2,3,3|8–10|7,8,8,9", "pushup|0|1|Any reps|5"],
        ["pulldown|2|2,2,3,3|10–12|7,8,8,9", "row|1|2,2,3,3|12–15|7,8,8,9", "shrug|1|2,2,3,3|8–10|7,7,7,8", "rear|0|2,2,3,3|12–15|7,8,8,9", "hammer|0|2,2,3,3|8–10|8,8,9,10"]
    ];

    function at(cell, i) { var c = cell.split(","); return c.length > 1 ? c[i] : cell; }
    function exercise(row, week) {
        var r = row.split("|"), m = MOVES[r[0]], warm = +at(r[1], week), effort = at(r[4], week), pct = /^([\d–]+)%$/.exec(effort), s = [], k;
        if (warm) { s.push(["warm", warm + (warm > 1 ? " sets" : " set")]); }
        for (k = 0; k < +at(r[2], week); k++) {   // a range like 65–70% suggests the low end
            s.push(pct ? ["work", at(r[3], week), effort + " of max", undefined, undefined, { pct: parseInt(pct[1], 10) }] : ["work", at(r[3], week), "RPE " + effort]);
        }
        return { n: m[0], u: m[1], t: m[2], c: m[3], v: m[4], max: pct ? m[5] : "", s: s };
    }
    function program(n, names, plan, week) {
        var days = {}, keys = names.map(function (x, i) { return "d" + (i + 1); });
        plan.forEach(function (day, d) {   // "d1-4" is day 1 in week 4
            [0, 1, 2, 3].forEach(function (w) { days["d" + (d + 1) + "-" + (w + 1)] = { n: names[d], ex: day.map(function (row) { return exercise(row, w); }) }; });
        });
        return {
            id: "cb" + n, n: "Comeback Program, " + n + " days", sub: "4 weeks, " + n + " days a week", by: "Jeff Nippard", nomix: true, days: days, max: ["squat", "bench", "deadlift"], warmFor: "10 to 15 min",
            group: { id: "comeback", key: "comeback", n: "Comeback Program", days: n, sub: "4 weeks, 4 or 6 days a week" },
            about: "Gets you back to normal training after a month or more off. It starts light, then adds weight, sets and effort over 4 weeks.",
            maxnote: "The most you can lift once, in pounds. Squat, bench and deadlift are worked out from these. The program doesn't say how to set them after a break, so if the first weights feel heavy, lower your max.",
            note: "The program doesn't list rest times. The timer uses 3 minutes for the big lifts, 2 for other compound lifts and 90 seconds for the rest.",
            warm: ["5 to 10 minutes of easy cardio on any machine, with your heart rate at 100 to 135", "2 to 3 minutes of foam rolling: quads, lats and calves. A lacrosse ball works for chest, shoulders and hamstrings", "Leg swings, front to back: 2 sets of 12 each leg", "Leg swings, side to side: 2 sets of 12 each leg", "Standing glute squeeze, as hard as you can: 2 sets of 15 seconds", "Prone trap raise: 2 sets of 15, feeling your mid back", "Cable external rotation: 2 sets of 15 each side", "Cable internal rotation: 2 sets of 15 each side", "Overhead shrug: 2 sets of 15, with a light squeeze at the top"],
            phases: [
                { n: "Week 1", from: 1, to: 1, days: keys, note: "Light on purpose. Main lifts are at half your max." },
                { n: "Weeks 2 and 3", from: 2, to: 3, days: keys, note: "Kept up bodyweight workouts during your break? Skip these and go from week 1 to week 4." },
                { n: "Week 4", from: 4, to: 4, days: keys, note: "The hardest week. After it you're ready for a full program." }
            ],
            guide: [
                ["Which weeks to do", ["A month or more with almost no lifting: do weeks 1 to 4 in order.", "1 to 2 months of only bodyweight workouts: do week 1, then week 4.", "Kept lifting heavy: you don't need this. Take one light week, then start your next program."]],
                ["4 or 6 days", ["Pick the number of days you can train. Both have nearly the same amount of work and build up the same way.", week]],
                ["Your main lifts", ["Squat, bench and deadlift use a percentage of your one-rep max: 50% in week 1, 60% in week 2, 65 to 70% in week 3 and 67 to 72% in week 4.", "For a range, the app suggests the low end. Anywhere in the range is fine.", "The early weeks are for getting your form back."]],
                ["Everything else", ["RPE is how hard a set was. RPE 9 means 1 rep left, and RPE 5 means 5 left.", "Log the RPE of your last set so you can see how hard it really was.", "After a long break, the app suggests weights about 10% under your old ones. Go lighter if that's above the target RPE."]],
                ["Warm-up sets", ["Only your main lifts need a long warm-up: 3 or 4 light sets, a bit heavier each time.", "For a heavy day, that looks like the empty bar for 15, 40% of your max for 5, 50% for 4, 60% for 3, then 70 to 75% for 2.", "Stop before you reach the weight you're using that day."]],
                ["Eating", ["Muscle you've lost comes back faster than it took to build, so this is a good time to gain muscle and lose fat at once."]],
                ["After week 4", ["Go back to a regular program."]]
            ]
        };
    }
    window.PLANS.splice(window.PLANS.length - 1, 0,   // the once-a-week chest day stays at the end
        program(4, ["Lower 1", "Upper 1", "Lower 2", "Upper 2"], FOUR, "4 days: lower, upper, lower, upper."),
        program(6, ["Legs 1", "Push 1", "Pull 1", "Legs 2", "Push 2", "Pull 2"], SIX, "6 days: legs, push, pull, then all three again."));
})();
