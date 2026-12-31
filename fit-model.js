/* Fit Model Program: 12 weeks, 4 days a week, upper and lower. Off-season growth with extra work for lats and glutes, abs every day,
   5 minutes of cardio after lifting that grows slowly toward a 5K outside, and stretching. Built for this app.
   Nothing goes to failure, every 4th week is light, and the four main lifts stay the same for all 12 weeks.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    var EACH = " Reps are for each side.";
    // short name: [ exercise, swaps, cue, warm-up sets, rest in seconds, that rest in words ]
    var MOVES = {
        pulldown: ["Lat Pulldown", ["Neutral-Grip Lat Pulldown", "Pull-Up"], "Reach all the way up, then drive your elbows down to your sides. Don't lean way back.", 2, 150, "2–3"],
        squat: ["Squat", ["Hack Squat", "Smith Machine Squat", "Goblet Squat"], "Go as deep as you can with your back flat. Set the safeties.", 3, 180, "3"],
        thrust: ["Barbell Hip Thrust", ["Machine Hip Thrust", "Barbell Glute Bridge"], "Chin tucked, ribs down. Hold the squeeze at the top for a second.", 2, 150, "2–3"],
        rdl: ["Barbell RDL", ["DB RDL", "Trap Bar RDL"], "Push your hips back, bar close to your legs. Stop when your hips stop moving.", 2, 150, "2–3"],
        dbpress: ["Seated DB Shoulder Press", ["Machine Shoulder Press", "Cable Shoulder Press"], "Lower to about ear height, ribs down.", 1, 120, "2"],
        incline: ["Incline DB Press", ["Incline Machine Press", "Low Incline DB Press"], "Bench at about 30 degrees. Full stretch at the bottom.", 1, 120, "2"],
        dbrow: ["Single-Arm DB Row", ["Single-Arm Cable Row", "Chest-Supported Machine Row"], "Pull your elbow toward your hip, not straight up. That's what makes it a lat row." + EACH, 1, 90, "1–2"],
        row: ["Cable Seated Row", ["Chest-Supported T-Bar Row", "Chest-Supported Machine Row"], "Reach forward for the stretch, then pull low, toward your belly button.", 1, 120, "2"],
        kneel: ["1-Arm Half Kneeling Lat Pulldown", ["1-Arm Cable Pulldown", "Neutral-Grip Lat Pulldown"], "Let your arm reach up and forward for a big stretch. Elbow to your hip." + EACH, 0, 90, "1–2"],
        over: ["Cable Lat Pullover", ["Straight-Arm Pulldown", "DB Lat Pullover"], "Arms almost straight. Think about your lats, not your hands.", 0, 90, "1–2"],
        clateral: ["Cable Lateral Raise", ["Machine Lateral Raise", "DB Lateral Raise"], "Reach out wide instead of up." + EACH, 0, 60, "1"],
        lateral: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Slight lean forward, reach out wide, no swinging.", 0, 60, "1"],
        rear: ["Reverse Pec Deck", ["Reverse Cable Flye", "Face Pull"], "Sweep wide and lead with your elbows. Good for posture too.", 0, 60, "1"],
        curl: ["Incline DB Curl", ["Cable Curl", "Hammer Curl"], "Let your arms hang behind you at the bottom.", 0, 60, "1"],
        push: ["Overhead Cable Triceps Extension", ["Rope Pushdown", "Triceps Pressdown"], "Full stretch behind your head, elbows still.", 0, 60, "1"],
        split: ["Bulgarian Split Squat", ["DB Static Lunge", "Smith Machine Static Lunge"], "Lean forward a little and push through your front heel, so your glutes do the work." + EACH, 1, 90, "1–2"],
        step: ["DB Step-Up", ["DB Reverse Lunge", "Walking Lunge"], "Whole foot on the box. Push down through it, not off your back leg." + EACH, 1, 90, "1–2"],
        lunge: ["Walking Lunge", ["DB Reverse Lunge", "DB Lunge"], "Long steps for more glutes." + EACH, 1, 90, "1–2"],
        press: ["Leg Press", ["Hack Squat", "Smith Machine Squat"], "Feet high and a bit wide for more glutes. Lower back stays on the pad.", 1, 120, "2"],
        hyper: ["45° Hyperextension", ["Cable Pull-Through", "Glute Bridge"], "Round your upper back a little, turn your toes out, and squeeze your glutes to come up.", 0, 90, "1–2"],
        kick: ["Cable Glute Kickback", ["Machine Glute Kickback", "Single-Leg Hip Thrust"], "Kick back and slightly out. Don't arch your lower back." + EACH, 0, 60, "1"],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction", "Banded Lateral Walk"], "Lean forward, open wide and pause for a second.", 0, 60, "1"],
        legcurl: ["Seated Leg Curl", ["Lying Leg Curl", "Sliding Leg Curl"], "Lean forward for more stretch, and take 2 to 3 seconds on the way back.", 1, 90, "1–2"],
        calf: ["Standing Calf Raise", ["Leg Press Toe Press", "Single-Leg DB Calf Raise"], "Pause at the bottom, in the stretch. Strong calves help you run, too.", 0, 60, "1"],
        crunch: ["Cable Crunch", ["Machine Crunch", "Plate-Weighted Crunch"], "Curl your ribs toward your hips. Add weight over time, like any other muscle.", 0, 60, "1"],
        knee: ["Hanging Knee Raise", ["Reverse Crunch", "Hanging Leg Raise"], "Curl your hips up at the top. Leave the weight blank.", 0, 60, "1"],
        pallof: ["Pallof Press", ["Side Plank", "Plank"], "Press out and don't let the cable turn you." + EACH, 0, 60, "1"],
        plank: ["Plank", ["Side Plank", "LLPT Plank"], "Squeeze your glutes and breathe. Put your seconds in the Reps box.", 0, 60, "1"]
    };
    /* Sets for each of a block's 4 weeks, and how hard they are. main: the four big lifts. pri: the rest of the lat and glute work, and side raises.
       keep: everything else. abs: abs. The last week of each block is lighter. */
    var SETS = { main: [[2, 3, 3, 2], [3, 3, 3, 2], [3, 4, 4, 1]], pri: [[2, 2, 3, 1], [2, 3, 3, 2], [3, 3, 3, 2]], keep: [[2, 2, 2, 1], [2, 2, 3, 1], [2, 2, 2, 1]], abs: [[2, 2, 2, 1], [2, 2, 3, 1], [2, 3, 3, 1]] };
    var EFFORT = { main: [["6–7", "7", "7–8", "6"], ["7", "7–8", "8", "6"], ["7–8", "8", "8", ""]], rest: [["7", "7–8", "8", "6–7"], ["7–8", "8", "8–9", "6–7"], ["8", "8–9", "8–9", "7"]] };
    // Each day in blocks 1, 2 and 3: short name | job | reps. "+" is a superset with the next one.
    var DAYS = {
        d1: ["Upper, lats and shoulders", [
            ["pulldown|main|8–10", "dbpress|keep|8–10", "dbrow|pri|10–12", "over|pri|12–15", "clateral|pri|12–15", "curl|keep|10–12+", "push|keep|10–12", "crunch|abs|10–12"],
            ["pulldown|main|6–8", "dbpress|keep|6–8", "dbrow|pri|8–10", "over|pri|10–12", "clateral|pri|10–12", "curl|keep|8–10+", "push|keep|8–10", "crunch|abs|8–10"],
            ["pulldown|main|8–10", "dbpress|keep|8–10", "dbrow|pri|10–12", "over|pri|12–15", "clateral|pri|12–15", "curl|keep|10–12+", "push|keep|10–12", "crunch|abs|12–15"]]],
        d2: ["Lower, glutes and squat", [
            ["squat|main|8–10", "thrust|main|8–10", "split|pri|8–10", "legcurl|keep|10–12", "abduct|pri|12–15", "calf|keep|10–12", "pallof|abs|10–12"],
            ["squat|main|6–8", "thrust|main|6–8", "step|pri|8–10", "legcurl|keep|8–10", "abduct|pri|10–12", "calf|keep|8–10", "pallof|abs|10–12"],
            ["squat|main|8–10", "thrust|main|8–10", "split|pri|10–12", "legcurl|keep|10–12", "abduct|pri|15–20", "calf|keep|12–15", "pallof|abs|12–15"]]],
        d3: ["Upper, back and chest", [
            ["incline|keep|8–10", "kneel|pri|10–12", "row|pri|10–12", "lateral|pri|12–15", "rear|keep|12–15", "knee|abs|8–12"],
            ["incline|keep|6–8", "kneel|pri|8–10", "row|pri|8–10", "lateral|pri|10–12", "rear|keep|12–15", "knee|abs|8–12"],
            ["incline|keep|8–10", "kneel|pri|10–12", "row|pri|10–12", "lateral|pri|12–15", "rear|keep|15–20", "knee|abs|10–15"]]],
        d4: ["Lower, glutes and hinge", [
            ["rdl|main|8–10", "press|keep|10–12", "hyper|pri|12–15", "kick|pri|12–15", "calf|keep|12–15", "plank|abs|20–40 sec"],
            ["rdl|main|6–8", "lunge|pri|8–10", "hyper|pri|10–12", "kick|pri|10–12", "calf|keep|10–12", "plank|abs|30–50 sec"],
            ["rdl|main|8–10", "press|keep|10–12", "hyper|pri|12–15", "kick|pri|12–15", "calf|keep|12–15", "plank|abs|30–60 sec"]]]
    };
    function part(t) { return t.replace(/\+$/, "").split("|"); }
    function exercise(list, x, w) {
        var p = part(list[x]), m = MOVES[p[0]], job = p[1], b = Math.floor((w - 1) / 4), i = (w - 1) % 4, s = [], k;
        if (m[3]) { s.push(["warm", m[3] === 1 ? "1 set" : m[3] === 2 ? "2 sets" : "2–3 sets"]); }
        var ex = { n: m[0], u: m[1], c: m[2], t: m[4], tt: m[5], s: s };
        if (w === 12 && job === "main") {   // the finish: how many more reps with the week 3 weight
            s.push(["work", "AMRAP", "Stop with 2 reps left"]); ex.free = true; ex.ref = 3;
            ex.c = "Use your heaviest week 3 weight and count your good reps. " + m[2];
            return ex;
        }
        if (i === 3 || w === 1) { ex.easy = 0.9; }
        for (k = 0; k < SETS[job][b][i]; k++) { s.push(["work", p[2], "RPE " + EFFORT[job === "main" ? "main" : "rest"][b][i]]); }
        if (/\+$/.test(list[x])) { ex["with"] = ["first", MOVES[part(list[x + 1])[0]][0]]; delete ex.tt; }
        if (x && /\+$/.test(list[x - 1])) { ex["with"] = ["second", MOVES[part(list[x - 1])[0]][0]]; }
        return ex;
    }
    var days = {};
    Object.keys(DAYS).forEach(function (d) {
        for (var w = 1; w <= 12; w++) {
            var list = DAYS[d][1][Math.floor((w - 1) / 4)];
            days[d + "-" + w] = { n: DAYS[d][0], ex: list.map(function (t, x) { return exercise(list, x, w); }) };
        }
    });
    /* After lifting: the treadmill on upper days, when legs are fresh, and the StairMaster on lower days. Then one longer session outside.
       A cardio line's 4th value is which day each session goes with. 0 shows it on the week page only. */
    var MILL = ["5 min incline walk", "6 min incline walk", "8 min incline walk", "5 min incline walk", "8 min: walk 2 min, then 4 rounds of jog 30 sec, walk 1 min", "9 min: walk 2 min, then 4 rounds of jog 45 sec, walk 1 min",
        "10 min: walk 2 min, then 4 rounds of jog 1 min, walk 1 min", "6 min incline walk", "11 min: walk 2 min, then 3 rounds of jog 2 min, walk 1 min", "12 min: walk 2 min, then 2 rounds of jog 3 min, walk 2 min", "14 min: walk 2 min, then 2 rounds of jog 4 min, walk 2 min", "6 min incline walk"];
    var STAIRS = [5, 5, 6, 5, 7, 8, 9, 5, 9, 10, 10, 5];
    var OUT = ["Easy walk, 20 min", "Easy walk, 20 min", "Easy walk, 25 min", "Easy walk, 20 min", "Walk 5 min, then 5 rounds: jog 1 min, walk 2 min", "Walk 5 min, then 6 rounds: jog 1 min, walk 2 min", "Walk 5 min, then 6 rounds: jog 1½ min, walk 2 min",
        "Easy walk, 20 min", "Walk 5 min, then 6 rounds: jog 2 min, walk 2 min", "Walk 5 min, then 5 rounds: jog 3 min, walk 2 min", "Walk 5 min, then 4 rounds: jog 5 min, walk 2 min", "Your 5K: 3.1 miles, walking and jogging however you like. No clock"], cardio = {};
    OUT.forEach(function (o, i) {
        cardio[i + 1] = [["Treadmill", 2, MILL[i] + ".", [1, 3]], ["StairMaster", 2, STAIRS[i] + " min at a pace where you can still talk. Don't lean on the rails.", [2, 4]],
            ["Upper stretch", 2, "Lats, chest and hip flexors, 45 seconds each side.", [1, 3]], ["Lower stretch", 2, "Hip flexors, hamstrings, glutes and calves, 45 seconds each side.", [2, 4]], ["Outside, optional", 1, o + ".", [0]]];
    });
    var four = ["d1", "d2", "d3", "d4"], LIGHT = "Fewer sets, lighter weights and less cardio. Take it even if you feel great. This is when your body catches up.";
    window.PLANS.splice(1, 0, {   // right under Made for Marco
        id: "fitmodel", n: "Fit Model Program", sub: "12 weeks, 4 days a week", by: "Marco", nomix: true, days: days, cardio: cardio, after: true, easy: [1, 4, 8, 12], warmFor: "5 to 10 min",
        own: "Made for this app. It isn't medical advice. If you've recently had a missing or irregular period, a stress fracture or any health condition, check with your doctor before you start.",
        about: "Off-season growth. Upper and lower days with extra work for your lats and glutes, abs every day, and cardio that builds from 5 minutes toward a 5K outside. Health first: nothing goes to failure.",
        warm: ["3 to 5 minutes of easy cardio", "Upper days: arm circles, 15 band pull-aparts and a 20-second hang", "Lower days: leg swings, 10 slow bodyweight squats and 15 glute bridges with a squeeze at the top"],
        phases: [
            { n: "Weeks 1 to 3: base", from: 1, to: 3, days: four, note: "Sets of 8 to 10 on the big lifts. Week 1 should feel easy. You're finding your weights." },
            { n: "Week 4: lighter", from: 4, to: 4, days: four, note: LIGHT },
            { n: "Weeks 5 to 7: strength", from: 5, to: 7, days: four, note: "Heavier, with sets of 6 to 8 on the big lifts. Your first short jogs start here." },
            { n: "Week 8: lighter", from: 8, to: 8, days: four, note: LIGHT },
            { n: "Weeks 9 to 11: growth", from: 9, to: 11, days: four, note: "The most lat and glute work of the program, and the jogs get longer." },
            { n: "Week 12: see how far you came", from: 12, to: 12, days: four, note: "A light week. Use your week 3 weights on the big lifts and count how many more reps you get. Then do your 5K, if you want to." }
        ],
        guide: [
            ["Your week", ["Monday: upper. Tuesday: lower. Wednesday: rest.", "Thursday: upper. Friday: lower.", "Weekend: one easy session outside if you feel like it, and one full day off.", "Life got busy? Do the workouts in order and pick up where you left off."]],
            ["Health comes first", ["This program is for building. You need enough food and rest for it to work.", "A regular period is a good sign you're eating and recovering enough. If yours goes missing, gets irregular or changes a lot, ease off and see your doctor.", "Other signs to ease off: always tired or cold, sleeping badly, getting weaker, or little injuries that keep coming back.", "Easing off means: eat more, skip the session outside, and do your next week like a light one. It won't cost you muscle."]],
            ["How hard to push", ["RPE 7 leaves 3 more reps, RPE 8 leaves 2 and RPE 9 leaves 1. You never need to go to failure here.", "If you feel strong, go for the top of the rep range. If you feel flat, stay at the bottom. Both are good workouts.", "Some days of your cycle may feel harder. Go by how you feel that day, not by a chart."]],
            ["Getting stronger", ["When every set hits the top of the rep range, add a little weight next time.", "The four main lifts stay the same for all 12 weeks: pulldown, squat, hip thrust and Romanian deadlift. Those are the ones to watch.", "Heavy lifting is also one of the best things you can do for your bones as you get older."]],
            ["Lats and glutes", ["Lats get worked on both upper days, from above and from the front. Think about your elbows, not your hands.", "Glutes get worked on both lower days: squeezed on hip thrusts, stretched on squats, split squats and Romanian deadlifts, and from the side on abductions.", "Can't feel them? Use less weight and pause for a second at the hardest point.", "Glutes lose fullness when you're lean and eating less. Food and heavy lifting are what bring it back."]],
            ["Abs", ["You train them every workout: crunches, knee raises and bracing. Add weight or reps, like any other muscle.", "How much they show depends mostly on body fat. Show-day lean isn't meant to last all year.", "The better plan is to build thicker abs now, so they show more when you're a healthy, comfortable weight."]],
            ["Cardio", ["Upper days end with the treadmill, while your legs are fresh. Lower days end with the StairMaster.", "Start at 5 minutes. It goes up by a minute or two at a time, and drops back on light weeks.", "Set the treadmill to about a 5% incline for walks, and flat or 1% for jogs. Jog slowly enough to talk.", "If a week feels too hard, repeat it. There's no rush."]],
            ["Running outside", ["The optional weekend session is what gets you to a 5K. It starts as an easy walk, and jogging starts in week 5.", "Stop if you get pain in one spot on your shin, foot or hip, especially if it hurts when you press on it. Rest, and get it checked before you run again.", "Get help right away if you have chest pain, feel faint or can't catch your breath.", "Not ready for the 5K in week 12? Do week 11 again, as many times as you like."]],
            ["Stretching", ["Hold each stretch for 45 seconds, after lifting, when you're warm. Mild pull, never pain.", "Lats: hold a post and sit your hips back. Chest: forearm on a doorway, step through.", "Hip flexors: kneel on one knee, squeeze that glute and shift forward. Hamstrings: heel on a bench, lean in with a flat back.", "Glutes: ankle over the other knee, pull the leg in. Calves: back heel down, lean into a wall.", "Lifting through a full range counts too. Want more? Repeat it on a rest day."]],
            ["Eating for it", ["Eat about what you burn, or a little more. Growing muscle is how you get to eat more later.", "On the Food page, set your targets and leave Food advice on Match my program. It won't cut your calories.", "Tired of counting? Turn on Protein and water only."]],
            ["Is it working?", ["Your lifts are going up, you have energy, and you're sleeping well.", "Take photos every 4 weeks in the same light. Your weight can stay the same while your shape changes.", "Weigh in only if it helps you. Skip it if it messes with your head."]],
            ["After week 12", ["Take an easy week, then run it again with your new weights.", "Thinking about another show? Give yourself a longer off-season first, and talk it over with your doctor and a coach."]]
        ]
    });
})();
