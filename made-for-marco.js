/* Made for Marco: 12 weeks, 4 days a week plus an optional 5th. Built for this app from ideas in the other programs.
   Strength on the big lifts without ever maxing out, extra work for glutes, biceps and forearms, just enough chest and triceps
   to keep them, and cardio that goes from walking to 30 minutes of running. No maxes needed: weights come from logged sets.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, warm-up sets, rest in seconds, that rest in words ]
    var SQUAT = "Go as deep as you can with your back flat. Set the safeties.", THRUST = "Chin tucked, ribs down. Hold the squeeze at the top for a second.";
    var MOVES = {
        squat: ["Squat", ["Hack Squat", "Front Squat", "Smith Machine Squat"], SQUAT, 3, 210, "3–4"],
        thrust: ["Barbell Hip Thrust", ["Machine Hip Thrust", "Barbell Glute Bridge"], THRUST, 2, 150, "2–3"],
        split: ["Bulgarian Split Squat", ["DB Reverse Lunge", "Smith Machine Lunge"], "Long step, and lean forward a little so your glute gets the stretch. Reps are for each leg.", 1, 120, "2"],
        lunge: ["Walking Lunge", ["DB Reverse Lunge", "Bulgarian Split Squat"], "Long steps, and push through your front heel. Reps are for each leg.", 1, 120, "2"],
        legcurl: ["Seated Leg Curl", ["Lying Leg Curl"], "Lean forward for more stretch, and take 2 to 3 seconds on the way back.", 1, 90, "1–2"],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction"], "Lean forward and push your knees out wide. This is the upper, outer part of your glutes.", 0, 75, "1–2"],
        calf: ["Standing Calf Raise", ["Leg Press Toe Press", "Seated Calf Raise"], "Pause at the bottom, in the stretch. That part matters most.", 0, 75, "1–2"],
        rdl: ["Barbell RDL", ["DB RDL", "Trap Bar RDL"], "Push your hips straight back, bar close to your legs, back flat. Stop when your hips can't go back any more.", 2, 180, "2–3"],
        dead: ["Deadlift", ["Trap Bar Deadlift", "Sumo Deadlift"], "Take the slack out first, then push the floor away. Stop the set if your back starts to round.", 3, 210, "3–4"],
        banded: ["Knee-Banded Hip Thrust", ["Machine Hip Thrust", "Barbell Hip Thrust"], "Lighter than your other hip thrust day. Push your knees out against the band the whole time.", 1, 120, "2"],
        mthrust: ["Machine Hip Thrust", ["Barbell Hip Thrust", "Knee-Banded Hip Thrust"], "Lighter than your other hip thrust day. Hold every rep at the top for 2 seconds.", 1, 120, "2"],
        press: ["Leg Press", ["Single-Leg Leg Press", "DB Step-Up"], "Feet high and a bit wide to bring your glutes in. Don't let your lower back lift off the pad.", 1, 150, "2–3"],
        hyper: ["45° Hyperextension", ["Cable Pull-Through", "Reverse Hyper"], "Round your upper back, turn your toes out a little and squeeze your glutes to come up. Hold a plate once 15 is easy.", 0, 90, "1–2"],
        kick: ["Machine Glute Kickback", ["Cable Glute Kickback"], "Push back with your heel, and don't arch your back. Reps are for each leg.", 0, 75, "1–2"],
        crunch: ["Cable Crunch", ["Machine Crunch", "Plate-Weighted Crunch"], "Curl your ribs toward your hips. Your arms only hold the rope.", 0, 75, "1–2"],
        // optional extras at the end of the two glute days, so a workout you already finished stays finished
        plank: ["Plank", ["Side Plank", "LLPT Plank"], "Squeeze your glutes and keep your hips low. Put your seconds in the Reps box.", 0, 60, "1"],
        bike: ["Bicycle Crunch", ["Crunch", "Cable Crunch"], "Curl and twist, elbow to the opposite knee. Slow is harder. Leave the weight blank.", 0, 60, "1"],
        toe: ["Leg Press Toe Press", ["Standing Calf Raise", "Seated Calf Raise"], "Legs straight, long pause in the stretch. You can do these while you're still on the leg press.", 0, 60, "1"],
        legraise: ["Hanging Leg Raise", ["Hanging Knee Raise", "Cable Crunch"], "Curl your hips up at the top, no swinging. It works your grip too.", 0, 90, "1–2"],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press"], "Shoulder blades pinned back, feet planted. Use a spotter or safeties.", 3, 180, "2–4"],
        chin: ["Chin-Up", ["Weighted Chin-Up", "Underhand Lat Pulldown"], "Palms facing you, all the way down. A back exercise that also hits your biceps hard.", 1, 150, "2–3"],
        wchin: ["Weighted Chin-Up", ["Chin-Up", "Underhand Lat Pulldown"], "Palms facing you, all the way down. Log only the weight you add. Can't add any yet? Swap to regular chin-ups.", 1, 150, "2–3"],
        row: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Incline Chest-Supported DB Row"], "Chest stays on the pad, so your lower back gets a break.", 1, 120, "2"],
        lateral: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Lead with your elbows. Wider shoulders make your arms look bigger.", 0, 75, "1–2"],
        clateral: ["Cable Lateral Raise", ["DB Lateral Raise", "Machine Lateral Raise"], "Cable level with your hand, and raise out wide. Forearm giving out first? Use a wrist cuff. Reps are for each arm.", 0, 75, "1–2"],
        preach: ["EZ-Bar Preacher Curl", ["Machine Preacher Curl", "DB Preacher Curl", "Strict Curl"], "Upper arms glued to the pad. Go almost all the way down, slowly.", 1, 90, "1–2"],
        hammer: ["Hammer Curl", ["Rope Hammer Curl", "Preacher Hammer Curl"], "Thumbs up, no swinging. This fills in the side of your arm and the top of your forearm.", 0, 90, "1–2"],
        phammer: ["Preacher Hammer Curl", ["Hammer Curl", "Rope Hammer Curl"], "Thumbs up, one arm at a time over the pad. Reps are for each arm.", 0, 90, "1–2"],
        wcurl: ["DB Wrist Curl", ["Cable Wrist Curl", "Wrist Roller"], "Forearms on the bench, let the weight roll to your fingertips, then curl it up.", 0, 60, "1–2"],
        wext: ["DB Wrist Extension", ["Cable Wrist Extension"], "Much lighter than wrist curls. Slow on the way down.", 0, 60, "1–2"],
        ohp: ["Overhead Press", ["Seated DB Shoulder Press", "Machine Shoulder Press"], "Glutes tight, ribs down, no push from your legs.", 2, 180, "2–3"],
        pull: ["Neutral-Grip Lat Pulldown", ["Lat Pulldown", "Neutral-Grip Pull-Up"], "Drive your elbows down to your sides.", 1, 120, "2"],
        incline: ["Incline DB Press", ["Incline Machine Press", "Incline Barbell Bench Press"], "Bench at about 30 degrees. This and bench are all your chest needs for now.", 1, 120, "2"],
        face: ["Face Pull", ["Reverse Pec Deck", "Reverse Cable Flye"], "Pull high, elbows wide. This keeps your shoulders happy for the long run.", 0, 75, "1–2"],
        inccurl: ["Incline DB Curl", ["Bayesian Curl", "Seated DB Curl"], "Lie back and let your arms hang behind you. The stretch at the bottom is the point.", 0, 90, "1–2"],
        over: ["Overhead Cable Triceps Extension", ["Overhead DB Triceps Extension", "Rope Pushdown"], "Lower slowly behind your head and feel the stretch.", 0, 90, "1–2"],
        rcurl: ["Reverse Barbell Curl", ["Zottman Curl", "Hammer Curl"], "Palms down. An EZ-bar is easier on your wrists.", 0, 90, "1–2"],
        hang: ["Dead Hang", [], "Put your seconds in the Reps box, and try to beat them next week.", 0, 90, "1–2"],
        through: ["Cable Pull-Through", ["45° Hyperextension", "Glute Bridge"], "Hips back, then squeeze through. Keep it light, you've already gone heavy this week.", 0, 90, "1–2"],
        cabduct: ["Cable Hip Abduction", ["Machine Hip Abduction"], "Stand tall and move only your leg. Reps are for each leg.", 0, 60, "1–2"],
        bayes: ["Bayesian Curl", ["Cable Curl", "Incline DB Curl"], "Cable at wrist height, then two steps out so your arm starts a little behind you. Weaker arm first, then match it with the other.", 0, 75, "1–2"],
        push: ["Rope Pushdown", ["Triceps Pressdown"], "Lock out and pull the rope apart. Enough to keep your triceps where they are.", 0, 75, "1–2"],
        zott: ["Zottman Curl", ["Modified Zottman Curl", "Hammer Curl"], "Palms up on the way up, palms down on the way down. Biceps and forearms in one.", 0, 75, "1–2"],
        s21: ["EZ-Bar Curl 21's", ["Cable Curl 21's", "DB Curl 21's"], "7 in the bottom half, 7 in the top half, then 7 full reps. Go about half as heavy as normal curls.", 0, 90, "1–2"],
        farmer: ["Farmer's Walk", ["Dead Hang"], "Heavy dumbbells, tall chest, short steps. Put your seconds in the Reps box.", 0, 90, "1–2"],
        // toward a muscle-up, and abs in every workout. These start in week 2, so a week 1 that's already logged stays as it was.
        dip: ["Dip", ["Incline DB Press", "Seated Dip Machine", "Straight-Bar Dip"], "Shoulders down to elbow height, no bounce. It covers your chest and triceps, and it's the top of a muscle-up. Leave the weight blank until you add some.", 1, 150, "2–3"],
        bardip: ["Straight-Bar Dip", ["Dip", "Incline DB Press"], "On top of one bar, leaning forward over it. Lower until your chest touches, then press. This is how a muscle-up ends.", 1, 150, "2–3"],
        c2b: ["Chest-to-Bar Pull-Up", ["Band-Assisted Pull-Up", "Neutral-Grip Lat Pulldown"], "Pull hard until your chest touches the bar. Can't reach it yet? Use a band and pull just as high.", 1, 180, "3"],
        high: ["Explosive High Pull-Up", ["Chest-to-Bar Pull-Up", "Band-Assisted Pull-Up", "Neutral-Grip Lat Pulldown"], "As fast and as high as you can. Stop the set when a rep is lower than the first.", 1, 180, "3"],
        knee: ["Hanging Knee Raise", ["Hanging Leg Raise", "Cable Crunch"], "Curl your hips up at the top, no swinging. Leave the weight blank.", 0, 60, "1"],
        hollow: ["Hollow Hold", ["Plank", "Ab Wheel Rollout"], "Lower back pressed into the floor the whole time. Bend your knees to make it easier. Put your seconds in the Reps box.", 0, 60, "1"],
        lsit: ["L-Sit", ["Hollow Hold", "Hanging Knee Raise"], "On the dip bars or the floor, arms straight. Tuck your knees at first, then straighten one leg at a time. Put your seconds in the Reps box.", 0, 60, "1"],
        pullups: ["Pull-Up", ["Chin-Up", "Neutral-Grip Pull-Up", "Lat Pulldown"], "", 0, 90, "1–2"],
        pushups: ["Push-Up", ["Incline Push-Up", "Kneeling Modified Push-Up"], "", 0, 90, "1–2"]
    };
    /* Sets for each of a block's 4 weeks, and how hard they are. main: the big lift. thrust: heavy hip thrusts. pri: the rest
       of the glute work. extra: optional abs and calves. arm: biceps and forearms. keep: the ones that only need holding. The last week of each block is lighter. */
    var SETS = {
        main: [[3, 3, 4, 2], [3, 4, 4, 2], [3, 3, 4, 1]], thrust: [[3, 3, 4, 2], [3, 4, 4, 2], [4, 4, 5, 1]],
        pri: [[2, 2, 3, 1], [2, 3, 3, 2], [3, 3, 3, 2]], arm: [[2, 3, 3, 2], [3, 3, 4, 2], [3, 4, 4, 2]], keep: [[2, 3, 3, 1], [2, 3, 3, 1], [2, 3, 3, 1]]
    };
    var EFFORT = {
        main: [["7", "7–8", "8", "6"], ["7", "7–8", "8", "6"], ["7–8", "8", "8", ""]], thrust: [["7", "8", "8–9", "6–7"], ["8", "8", "8–9", "6–7"], ["8", "8–9", "9", ""]],
        pri: [["7–8", "8", "9", "7"], ["8", "8–9", "9", "7"], ["8–9", "9", "9–10", "7"]], arm: [["7–8", "8", "9", "7"], ["8", "8–9", "9", "7"], ["8–9", "9", "9–10", "7"]], keep: [["7–8", "8", "8–9", "7"], ["8", "8", "8–9", "7"], ["8", "8–9", "9", "7"]]
    };
    // Each day in blocks 1, 2 and 3: short name | job | reps. "+" is a superset with the next one.
    var DAYS = {
        d1: ["Glutes and squat", [
            ["squat|main|6–8", "thrust|thrust|8–10", "split|pri|8–10", "legcurl|keep|10–12", "abduct|pri|12–15", "calf|keep|10–12", "pullups|skill|+", "pushups|skill|", "knee|abs|10–12"],
            ["squat|main|4–6", "thrust|thrust|6–8", "lunge|pri|10–12", "legcurl|keep|8–10", "abduct|pri|15–20", "calf|keep|8–10", "pullups|skill|+", "pushups|skill|", "crunch|abs|8–10"],
            ["squat|main|3–5", "thrust|thrust|10–12", "split|pri|10–12", "legcurl|keep|10–12", "abduct|pri|12–15", "calf|keep|12–15", "pullups|skill|+", "pushups|skill|", "legraise|abs|6–12"]]],
        d2: ["Bench, back and biceps", [
            ["bench|main|6–8", "chin|keep|6–10", "row|keep|8–10", "lateral|keep|12–15", "preach|arm|8–10", "hammer|arm|10–12", "wcurl|keep|12–15+", "wext|keep|12–15", "hollow|abs|20–40 sec"],
            ["bench|main|4–6", "wchin|keep|5–8", "row|keep|8–10", "clateral|keep|12–15", "preach|arm|6–8", "phammer|arm|8–10", "wcurl|keep|10–12+", "wext|keep|12–15", "hollow|abs|30–45 sec"],
            ["bench|main|3–5", "wchin|keep|6–8", "row|keep|10–12", "clateral|keep|15–20", "preach|arm|10–12", "hammer|arm|8–10", "wcurl|keep|15–20+", "wext|keep|15–20", "hollow|abs|30–60 sec"]]],
        d3: ["Glutes and hinge", [
            ["rdl|main|6–8", "banded|pri|12–15", "press|keep|10–12", "hyper|pri|12–15", "kick|pri|12–15", "crunch|keep|10–12", "pullups|skill|+", "pushups|skill|", "toe|extra|10–12"],
            ["dead|main|4–6", "mthrust|pri|10–12", "press|keep|8–10", "hyper|pri|10–12", "kick|pri|10–12", "legraise|keep|8–12", "pullups|skill|+", "pushups|skill|", "toe|extra|8–10"],
            ["dead|main|3–5", "banded|pri|15–20", "press|keep|12–15", "hyper|pri|12–15", "kick|pri|15–20", "crunch|keep|12–15", "pullups|skill|+", "pushups|skill|", "toe|extra|12–15"]]],
        d4: ["Press, pull and arms", [
            ["ohp|main|6–8", "pull|keep|8–10", "dip|keep|5–8", "face|keep|12–15", "inccurl|arm|10–12", "over|keep|10–12", "rcurl|arm|10–12", "hang|hang|Max seconds", "lsit|abs|10–20 sec"],
            ["ohp|main|4–6", "c2b|power|3–5", "dip|keep|6–10", "face|keep|12–15", "bayes|arm|8–10", "over|keep|10–12", "rcurl|arm|8–10", "hang|hang|Max seconds", "lsit|abs|10–20 sec"],
            ["ohp|main|4–6", "high|power|3–5", "bardip|keep|5–10", "face|keep|15–20", "inccurl|arm|10–12", "over|keep|12–15", "rcurl|arm|12–15", "hang|hang|Max seconds", "lsit|abs|15–30 sec"]]],
        d5: ["Extra arms and glutes", [
            ["through|keep|12–15", "cabduct|keep|12–15", "bayes|keep|10–12+", "push|keep|10–12", "zott|keep|10–12", "farmer|walk|30–60 sec"],
            ["through|keep|12–15", "cabduct|keep|12–15", "s21|keep|7+7+7", "push|keep|10–12", "zott|keep|10–12", "farmer|walk|30–60 sec"],
            ["through|keep|15–20", "cabduct|keep|15–20", "bayes|keep|12–15+", "push|keep|12–15", "zott|keep|12–15", "farmer|walk|30–60 sec"]]]
    };
    // Week 1 keeps the exercises it had when this program came out. Its new ab work is optional, so a finished workout stays finished.
    var FIRST = { d1: [[8, "plank|extra|20–40 sec"]], d2: [[8, "hollow|extra|20–30 sec"]], d4: [[2, "incline|keep|8–10"], [8, "lsit|extra|10–20 sec"]] };
    // Week 12 tests your dips and knee raises, the other two parts of the entry test for the Muscle-Up program.
    var LAST = { d1: [[8, "knee|test|"]], d4: [[2, "dip|test|"]] };
    // One method from another program each week, only on the smaller lifts. The first and lightest weeks of a block stay plain.
    var METHOD = { 2: "hold", 3: "climb", 5: "tempo", 6: "drop", 7: "pause", 9: "climb", 10: "myo", 11: "partial" };
    var SAY = {
        hold: ["Hold the stretch", "Ultimate PPL", "After the last set, stretch the muscle you just worked for 30 seconds."],
        climb: ["Climb the weight", "the 10 Week Men's Program", "Add weight every set. The last set is the heaviest, with the fewest reps."],
        tempo: ["Slow it down", "the 10 Week Men's Program", "Take 3 seconds on the way down, then pause for 1. Go a little lighter if you need to."],
        drop: ["Drop sets", "Thicc and Joocy Chest", "After your last set, take off about 25% and keep going until you can't do another good rep."],
        pause: ["Rest-pause", "Thicc and Joocy Chest", "After your last set, take 10 to 15 breaths. Then use the same weight for as many good reps as you can."],
        myo: ["Myo-reps", "The Min-Max Program", "After your last set, rest 5 seconds and do 2 reps. Repeat until you can't get 2, and log the total."],
        partial: ["Stretched half reps", "The Min-Max Program", "When you can't do another full rep on your last set, keep going with short reps in the stretched half."]
    };
    var EXTRA = { hold: ["hold", "30s hold", "Stretch", 30], drop: ["drop", "", "", undefined, 0.75], pause: ["pause"], myo: ["myo"], partial: ["partial"] };
    var ON = { d1: ["legcurl", "abduct"], d2: ["preach", "hammer", "phammer"], d3: ["kick"], d4: ["inccurl", "bayes", "rcurl"], d5: ["cabduct", "zott"] };
    /* Pull-up and push-up practice, on the two glute days. Weeks 1, 4, 8 and 12 start with a test: one set, as many as you can.
       The other sets are an easy share of your last test, so they never get near failure. [ sets, share of your best ] by week. */
    var TESTS = [1, 4, 8, 12], PRACTICE = [[3, 50], [4, 50], [4, 60], [2, 50], [4, 55], [5, 55], [5, 60], [2, 50], [4, 60], [5, 60], [5, 65], [2, 50]];
    function skill(key, day, w, m) {
        var pull = key === "pullups", test = day === "d1" && TESTS.indexOf(w) >= 0;
        var ex = { n: m[0], u: m[1], t: m[4], s: [], free: true, skill: test ? { test: true, tests: TESTS } : { sets: PRACTICE[w - 1][0], share: PRACTICE[w - 1][1], tests: TESTS } };
        ex.c = test ? (pull ? "One set, as many as you can, from a full hang. Stop when you can't get your chin over the bar. Can't do 3? Use a band and count those." : "Rest 2 minutes after your pull-ups. Then one set, chest close to the floor, as many as you can with a straight body.")
            : pull ? "Easy, clean reps. Stop well before it gets hard. Leave the weight blank." : "Easy, clean reps, with your chest close to the floor every time.";
        if (!test) { ex["with"] = pull ? ["first", MOVES.pushups[0]] : ["second", MOVES.pullups[0]]; } else { ex.t = 120; ex.tt = "2"; }
        return ex;
    }
    function exercise(text, day, w, all, x) {
        var part = text.replace("+", text.indexOf("7+7") > 0 ? "+" : "").split("|"), key = part[0], job = part[1], reps = part[2], b = Math.floor((w - 1) / 4), i = (w - 1) % 4, m = MOVES[key], s = [], n, k;
        if (job === "skill") { return skill(key, day, w, m); }
        if (m[3] && !(i === 3 && m[3] === 1)) { s.push(["warm", m[3] === 1 ? "1 set" : m[3] === 2 ? "2 sets" : "2–3 sets"]); }
        var ex = { n: m[0], u: m[1], c: m[2], t: m[4], tt: m[5], s: s };
        if (i === 3 && w < 12 || w === 1 && (job === "main" || job === "thrust")) { ex.easy = 0.9; }
        if (w === 12 && (job === "main" || job === "thrust")) {   // the finish: as many good reps as you can with your week 3 weight
            s.push(["work", "AMRAP", key === "bench" || key === "ohp" || key === "thrust" ? "Stop with 1 rep left" : "Stop with 2 reps left"]); ex.free = true; ex.ref = 3;
            ex.c = "Use your heaviest week 3 weight and count your good reps. " + m[2];
            return ex;
        }
        if (job === "test") {
            s.push(["work", "AMRAP", "Your test"]); ex.free = true;
            ex.c = (key === "dip" ? "One set, as many clean ones as you can. 10 passes the Muscle-Up entry test. " : "One set, as many as you can without swinging. 12 or more, and you're nearly there. ") + m[2];
            return ex;
        }
        if (job === "power" || job === "abs") {
            for (k = 0, n = i === 3 ? 2 : job === "abs" ? (b === 0 && i < 2 ? 2 : 3) : i === 2 ? 4 : 3; k < n; k++) { s.push(["work", reps, job === "power" ? "RPE 7" : /sec/.test(reps) ? "" : "RPE " + (i === 3 ? "7" : "8")]); }
            if (job === "power" || key !== "crunch") { ex.free = true; }
            return ex;
        }
        if (job === "extra") {
            for (k = 0, n = i === 3 ? 1 : i === 2 ? 3 : 2; k < n; k++) { s.push(["work", reps, "RPE " + (i === 3 ? "7" : "8") + ", optional"]); }
            return ex;
        }
        if (job === "hang" || job === "walk") {
            for (k = 0, n = i === 3 ? 1 : job === "walk" && i > 0 ? 3 : 2; k < n; k++) { s.push(["work", reps, job === "hang" ? "To your limit" : "Heavy"]); }
            return ex;
        }
        for (k = 0, n = SETS[job][b][i]; k < n; k++) {
            s.push(b === 2 && job === "main" && k ? ["back", "6–8", "About 15% lighter", undefined, 0.85] : ["work", reps, "RPE " + EFFORT[job][b][i]]);
        }
        var how = METHOD[w];
        if (how && ON[day].indexOf(key) >= 0) {
            if (how === "climb") { ex.up = true; } else if (how === "tempo") { ex.p = "3-1-1-0"; } else { s.push(EXTRA[how].slice()); }
        }
        var next = all[x + 1], last = all[x - 1];
        if (/\d\+$/.test(text) && reps.indexOf("7+7") < 0) { ex["with"] = ["first", MOVES[next.split("|")[0]][0]]; delete ex.tt; }
        if (last && /\d\+$/.test(last) && last.indexOf("7+7") < 0) { ex["with"] = ["second", MOVES[last.split("|")[0]][0]]; }
        return ex;
    }
    var days = {};
    Object.keys(DAYS).forEach(function (d) {
        for (var w = 1; w <= 12; w++) {
            var how = METHOD[w], list = DAYS[d][1][w === 12 && d === "d3" ? 0 : Math.floor((w - 1) / 4)];   // week 12 goes back to Romanian deadlifts, to compare with week 3
            if (w === 1 || w === 12) { list = list.slice(); ((w === 1 ? FIRST : LAST)[d] || []).forEach(function (f) { list[f[0]] = f[1]; }); }
            if (w === 12) { list = list.filter(function (t) { return !/\|(?:extra|abs)\|/.test(t); }); }   // and stays short
            var out = { n: DAYS[d][0], live: d === "d1" || d === "d3", ex: list.map(function (t, x) { return exercise(t, d, w, list, x); }) };
            if (how) { out.twist = SAY[how].concat([list.map(function (t) { return t.split("|")[0]; }).filter(function (k) { return ON[d].indexOf(k) >= 0; }).map(function (k) { return MOVES[k][0]; })]); }
            days[d + "-" + w] = out;
        }
    });
    // Each week's cardio: [ what, how many times, the details ]
    var RUN = ["8 rounds: jog 1 min, walk 1½ min", "7 rounds: jog 1½ min, walk 2 min", "6 rounds: jog 2 min, walk 2 min", "6 rounds: jog 1½ min, walk 2 min", "5 rounds: jog 3 min, walk 2 min", "4 rounds: jog 5 min, walk 2 min",
        "3 rounds: jog 8 min, walk 2 min", "4 rounds: jog 4 min, walk 2 min", "2 rounds: jog 12 min, walk 2 min", "Jog 20 min without stopping", "Jog 25 min without stopping", "Jog 30 min without stopping"];
    var EASY = [25, 30, 30, 25, 30, 35, 35, 30, 40, 40, 45, 30], cardio = {};
    RUN.forEach(function (r, i) {
        cardio[i + 1] = [["Walk and jog", 2, r + ". Walk 5 min before and after."], ["Easy cardio", 1, EASY[i] + " min of incline walking, bike or anything you like. You should be able to talk the whole time."]];
        if (i >= 9) { cardio[i + 1][0][0] = i === 11 ? "The run" : "Run"; }
        if (i === 11) { cardio[12][0][1] = 1; cardio[12][0][2] = r + ". This is the one you've been training for. A 5K if you like, at any pace."; }
    });
    var four = ["d1", "d2", "d3", "d4"], five = four.concat("d5"), LIGHT = "Fewer sets and lighter weights so you can recover. No extra day this week.";
    window.PLANS.unshift({
        id: "marco", n: "Made for Marco", sub: "12 weeks, 4 or 5 days a week", by: "Marco", mix: 11, easy: [1, 4, 8, 12],
        own: "Made for this app, borrowing ideas from the other programs here by Jeff Nippard, Chris Bumstead, Dan Green and others. It isn't theirs, and they haven't endorsed it. If you have pain or a health condition, check with a doctor before you start.",
        about: "Bigger glutes, biceps and forearms, abs in every workout, strength that lasts, the build-up to a muscle-up, and cardio from square one. You never need to test a max: the weights come from what you've already logged.",
        days: days, cardio: cardio, instead: ["card.html", "Bodyweight day: deal the cards", "Swap it in for any day you can't get to the gym, or for Day 5"], warmFor: "5 to 10 min",
        warm: ["5 minutes of easy cardio", "Lower days: leg swings, 10 slow bodyweight squats and 15 glute bridges with a squeeze at the top", "Upper days: arm circles, 15 band pull-aparts and a 20-second hang"],
        phases: [
            { n: "Weeks 1 to 3: base", from: 1, to: 3, days: five, opt: 5, note: "Sets of 6 to 8 on the big lifts. Week 1 is easy on purpose." },
            { n: "Week 4: lighter", from: 4, to: 4, days: four, note: LIGHT },
            { n: "Weeks 5 to 7: strength", from: 5, to: 7, days: five, opt: 5, note: "Sets of 4 to 6 on the big lifts, and your heaviest hip thrusts." },
            { n: "Week 8: lighter", from: 8, to: 8, days: four, note: LIGHT },
            { n: "Weeks 9 to 11: growth", from: 9, to: 11, days: five, opt: 5, note: "One heavy set, then lighter ones. Glutes and arms get their most work of the program." },
            { n: "Week 12: see how far you came", from: 12, to: 12, days: four, note: "Short days. Use your week 3 weights and see how many more reps you get, test your pull-ups, push-ups, dips and knee raises, then do your 30-minute run." }
        ],
        guide: [
            ["Your week", ["Monday: glutes and squat.", "Tuesday: bench, back and biceps, then walk and jog.", "Wednesday: easy cardio, or rest.", "Thursday: glutes and hinge.", "Friday: press, pull and arms, then walk and jog.", "Saturday: the optional day. Skip it whenever you want, and your week still counts as done.", "Sunday: rest."]],
            ["Before week 1", ["Just finished a hard program? Take 4 to 7 easy days first. Walk, stretch, and let your joints catch up.", "Rather keep lifting that week? Cut your sets by 25 to 50% and stop each one a rep or two earlier.", "Your first weights come from the workouts you've already logged. If one feels too heavy, go lighter. Week 1 should feel easy."]],
            ["Strength that lasts", ["The big lifts stop 2 or 3 reps short of your limit. That builds plenty of strength and is easier on your joints.", "Add weight only when you hit the top of the rep range with good form.", "Never grind out an ugly squat or deadlift rep. End the set instead.", "On the big lifts, think about doing the whole lift well. On the small ones, think about squeezing the muscle you're working."]],
            ["Good days and bad days", ["Decide while you warm up. If the weight moves fast, go for the top of the rep range.", "If it feels heavy, or you slept badly or you're stressed, stay at the bottom of the range. That's still a good workout.", "Getting weaker, sleeping badly and achy? Take an extra day off. It won't set you back.", "Just sore? Warm up a bit longer. If you can't move through the full range, skip that exercise today."]],
            ["Glutes", ["You'll hit them hard twice a week, and three times if you do the extra day.", "One lower day is heavy hip thrusts, the other is lighter with more reps. Squats, split squats and hinges work them in the stretch.", "Feel it in your lower back? Tuck your chin, keep your ribs down and use less weight."]],
            ["Biceps and forearms", ["Curls start stretched one day and squeezed the next. Hammer and reverse curls build the forearm and the side of your arm.", "Forearms are small and work on every pull, so keep wrist work light and controlled. If your elbows get sore, drop the reverse curls and wrist curls for a week.", "Do at least one hard deadlift or RDL set a week without straps, and never use them to warm up. That's free grip and forearm work.", "Chest and triceps get enough to hold what you've built."]],
            ["Abs", ["All four main days work them: raises, weighted crunches, hollow holds and L-sits. It's about 5 minutes a day.", "Add reps or seconds first. On cable crunches, add weight.", "In week 1 the ab sets are optional. From week 2 they count toward your workout, but you can tap Skip on any day.", "How much they show depends mostly on body fat. Training makes them thicker, so they show sooner."]],
            ["Your first muscle-up", ["It takes three things: a high pull, a lean over the bar, and a dip on top of it. This program builds the pull and the dip.", "Weeks 2 to 4 add dips on day 4. Weeks 5 to 7 add chest-to-bar pull-ups, and weeks 9 to 11 add fast, high pull-ups and straight-bar dips.", "The goal for week 12 is 10 strict pull-ups, 10 dips and 12 knee raises.", "Then switch to the Muscle-Up program. Take its week 8 test, and if you pass, start at week 9.", "Don't try full muscle-ups yet. Misses are hard on your elbows and don't teach you much.", "Your elbows get a lot of work here. If the inside of your elbow gets sore, swap back to pulldowns and skip the reverse curls for a week or two."]],
            ["Calves", ["Your second glute day ends with a few optional calf sets.", "Both calf exercises are done with straight legs. In a 2023 study, standing raises grew calves far more than seated ones.", "Calves not growing? Try a month or two of only the bottom half of each rep."]],
            ["Gear that helps", ["You don't need any of it. Training and food matter far more.", "Chalk, or liquid chalk, stops the bar slipping. It makes the biggest difference on deadlifts.", "Deadlift in flat, hard shoes, not running shoes. For squats, a raised heel helps if you have trouble getting deep.", "A belt is for your hard sets on squats, deadlifts and overhead presses. Leave it off for light warm-ups.", "Knee sleeves can make squats feel steadier. Wrist wraps help if your wrists bend back when you bench."]],
            ["Pull-ups and push-ups", ["You practice both on the two glute days, when your upper body is fresh.", "Weeks 1, 4, 8 and 12 start with a test. The app works out your practice reps from it, at about half to two thirds of your best.", "Count only clean reps in the test: dead hang, chin over the bar, no kick. If 7 are clean and you fight for 10, write down 7.", "The practice sets should feel easy. Lots of clean reps build your numbers better than grinding to failure.", "Chin-ups on day 2 and the pulls on day 4 help too.", "Can't get to the gym? The C.A.R.D. Workout is all bodyweight and dumbbells. Use it in place of a day, not on top of one."]],
            ["Cardio", ["Jog slowly enough to say a full sentence. If you can't, slow down or walk.", "If a week feels too hard, repeat it before moving on. There's no rush.", "Lift first, then jog. Or do it at another time of day.", "Knees or shins hurt? Do the same minutes on a bike instead.", "Stop and get help right away if you have chest pain, feel faint or can't catch your breath."]],
            ["Eating for it", ["Muscle needs food. Eat a little above maintenance, with 0.7 to 1 gram of protein per pound of body weight each day.", "On the Food page, set your goal and leave Food advice on Match my program. You'll get the numbers and tips made for this program."]],
            ["Is it working?", ["Getting stronger is the best sign. If your lifts are going up, you're on track.", "Take a photo every 4 to 6 weeks, in the same light and pose. It shows changes the mirror hides.", "Measure your arms, hips and waist on the same day. Arms and hips up with your waist about the same is mostly muscle."]],
            ["What it borrows", Object.keys(SAY).map(function (k) { return SAY[k][0] + ", from " + SAY[k][1] + ". " + SAY[k][2]; }).concat("Hip thrusts more than once a week, some with a band, from Women's Foundations.", "One heavy set, then lighter ones, from Ultimate PPL.", "Extra calf sets, from the Fundamentals Program.", "The muscle-up entry test, and building height first, from THYMOS's free muscle-up guide. L-sits, from a 24-week muscle-up plan.", "Bayesian curls, cable lateral raises and straight-leg calf work, from Jeff Nippard's list of favorite exercises.", "The gear and strap advice, from the Get Ready Manual that goes with his powerbuilding program.", "Strict curls, a new swap for preacher curls, and going by how the day feels, from Powerbuilding 3.0.")]
        ]
    });
})();
