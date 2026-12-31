/* Jeff's Favorites: 8 weeks, 4 days a week plus an optional 5th. The exercises are Jeff Nippard's first choice and backup for each
   muscle, from the bonus guide that came with The Muscle Ladder. The guide has no workouts in it, so the days, sets, reps and
   effort were put together for this app. The form cues are his advice, reworded.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, warm-up sets, rest in seconds, that rest in words ]
    var MOVES = {
        // his first choices
        press: ["Machine Chest Press", ["Incline DB Press", "DB Bench Press"], "Get a deep stretch at the start of every rep. You don't need a spotter here, so this is a safe place to push hard.", 2, 150, "2–3"],
        down: ["Close-Grip Lat Pulldown", ["Neutral-Grip Lat Pulldown", "Neutral-Grip Pull-Up"], "Palms facing each other. Drive your elbows down, not back, and don't lean back to finish the rep.", 1, 120, "2"],
        tbar: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Incline Chest-Supported DB Row"], "Chest on the pad the whole time. Let your back stretch at the bottom.", 1, 120, "2"],
        lateral: ["Cable Lateral Raise", ["Hand-Height Cable Lateral Raise", "Lean-In Constant Tension DB Lateral Raise"], "Set the cable level with your hand. Forearm giving out first? Use a wrist cuff instead of the handle. Reps are for each arm.", 0, 75, "1–2"],
        bayes: ["Bayesian Curl", ["Incline DB Curl", "DB Preacher Curl"], "Cable at wrist height, then take two steps out so your arm starts a little behind you. Weaker arm first, then match it with the other.", 0, 75, "1–2"],
        over: ["Overhead Cable Triceps Extension", ["Overhead DB Triceps Extension", "Skull Crusher"], "Having your arms overhead gives the biggest part of your triceps a full stretch. Lower slowly.", 0, 90, "1–2"],
        wcurl: ["DB Wrist Curl", ["Cable Wrist Curl", "Wrist Roller"], "Rest your forearm on the bench with your hand hanging off the edge.", 0, 60, "1"],
        wext: ["DB Wrist Extension", ["Cable Wrist Extension", "Wrist Roller"], "Same setup, palm down. Go a lot lighter than your wrist curls.", 0, 60, "1"],
        hack: ["Hack Squat", ["Squat", "Front Squat"], "Try a few foot positions and keep the one that's comfortable and hits your quads the whole way.", 3, 180, "2–3"],
        morning: ["Good Morning", ["Barbell RDL", "45° Hyperextension"], "New to these? Start with the empty bar and add weight slowly. Most people never need more than 40 to 50% of their squat max.", 2, 120, "2"],
        lunge: ["Walking Lunge", ["DB Lunge", "DB Reverse Lunge"], "Medium to long steps, for more glutes and less quads. Reps are for each leg.", 1, 120, "2"],
        seated: ["Seated Leg Curl", ["Lying Leg Curl", "Nordic Ham Curl"], "Lean forward over the pad for a deeper stretch.", 1, 90, "1–2"],
        calf: ["Standing Calf Raise", ["Leg Press Toe Press", "DB Standing Calf Raise"], "Stretch and pause at the bottom. That matters more than going all the way up.", 0, 75, "1–2"],
        crunch: ["Cable Crunch", ["Plate-Weighted Crunch", "Machine Crunch"], "Slow, and round your back at the end. Pull with your abs, not your arms.", 0, 75, "1–2"],
        shrug: ["Trap Bar Shrug", ["Wide-Grip Barbell Shrug", "DB Shrug"], "Shrug up and in, like you're touching your ears with your shoulders.", 1, 75, "1–2"],
        // his backups
        incline: ["Incline DB Press", ["DB Bench Press", "Machine Chest Press"], "Go deeper than a barbell would let you.", 2, 150, "2–3"],
        pull: ["Neutral-Grip Pull-Up", ["Close-Grip Lat Pulldown", "Neutral-Grip Lat Pulldown"], "Can't get 6? Use a band or the assist machine. Too easy? Add weight.", 1, 150, "2–3"],
        pendlay: ["Deficit Pendlay Row", ["Pendlay Row", "Chest-Supported T-Bar Row"], "Stand on a bumper plate, back parallel to the floor. Row to your belly, and set the bar down between reps.", 2, 150, "2–3"],
        lean: ["Lean-In Constant Tension DB Lateral Raise", ["DB Lateral Raise", "Cable Lateral Raise"], "Lean against a wall, rack or incline bench so your side delt is working from the start. Reps are for each arm.", 0, 75, "1–2"],
        preach: ["DB Preacher Curl", ["EZ-Bar Preacher Curl", "Machine Preacher Curl"], "Light weight, lots of reps. Keep your elbow in place on the pad. Reps are for each arm.", 0, 75, "1–2"],
        skull: ["Skull Crusher", ["DB Skull Crusher", "Overhead Cable Triceps Extension"], "Tilt your upper arms back toward your head and keep them there. Lower the bar behind your head, not to it.", 1, 90, "1–2"],
        roller: ["Wrist Roller", ["DB Wrist Curl", "Cable Wrist Curl"], "Hold it close to your chest. Roll it all the way up, then unwind it slowly. One trip up and down is one rep.", 0, 75, "1–2"],
        squat: ["Squat", ["Front Squat", "Hack Squat"], "Go deep, where your quads work hardest. Set the safeties.", 3, 210, "3–4"],
        rdl: ["Barbell RDL", ["Deadlift", "Sumo Deadlift"], "Push your hips back and keep your back flat. Any deadlift works, but the other two use more quads.", 2, 150, "2–3"],
        thrust: ["Barbell Hip Thrust", ["Machine Hip Thrust", "Barbell Glute Bridge"], "Squeeze at the top, where it's hardest. Lunges cover the stretch.", 1, 120, "2"],
        nordic: ["Nordic Ham Curl", ["Lying Leg Curl", "Barbell RDL"], "Hard without help, so put a band around your chest. Each week, go a little lower or use a lighter band.", 0, 120, "2"],
        toe: ["Leg Press Toe Press", ["Standing Calf Raise", "DB Standing Calf Raise"], "Legs straight. Stretch and pause at the bottom.", 0, 75, "1–2"],
        plate: ["Plate-Weighted Crunch", ["Cable Crunch", "Machine Crunch"], "Plate on your chest. Pull your ribs toward your hips.", 0, 75, "1–2"],
        wide: ["Wide-Grip Barbell Shrug", ["Barbell Shrug", "Trap Bar Shrug"], "Hands well outside your shoulders. Shrug up and in.", 1, 75, "1–2"],
        // only on the optional day
        ext: ["Leg Extension", ["Reverse Nordic", "Sissy Squat"], "Squats and lunges mostly miss the muscle down the middle of your thigh. This one gets it.", 1, 90, "1–2"],
        neckc: ["Plate Neck Curl", ["Head Harness Neck Curl"], "The front of your neck. Put a towel around the plate, start very light and go slowly.", 2, 75, "1–2"],
        necke: ["Plate Neck Extension", ["Head Harness Neck Extension"], "The back of your neck. Same towel, same slow reps.", 1, 75, "1–2"]
    };
    /* How many sets, and how hard, in each of the 8 weeks. Week 5 is the easy one.
       big: machines and dumbbells you can push hard. bar: barbell lifts, which stay a rep or two further from failure. mid and small: the rest. */
    var SETS = { big: [3, 3, 4, 4, 2, 4, 4, 4], bar: [3, 3, 4, 4, 2, 4, 4, 4], hinge: [3, 3, 3, 3, 2, 3, 3, 3], mid: [3, 3, 3, 3, 2, 3, 3, 3], small: [2, 2, 3, 3, 1, 3, 3, 3], calf: [3, 3, 3, 3, 2, 3, 3, 3] };
    var EFFORT = { free: ["7–8", "8", "8", "8–9", "6–7", "8–9", "9", "9"], bar: ["7", "7–8", "8", "8", "6–7", "8", "8", "8–9"], iso: ["8", "8–9", "9", "9", "7", "9", "9–10", "10"] };
    var KIND = { big: "free", bar: "bar", hinge: "bar", mid: "free", small: "iso", calf: "iso" };
    // Each day: short name | kind | reps in weeks 1 to 5 | reps in weeks 6 to 8. "+" is a superset with the next one.
    var DAYS = {
        d1: ["Upper body: first choices", ["press|big|8–10|6–8", "down|mid|10–12|8–10", "tbar|mid|8–10|6–8", "lateral|big|12–15|10–12", "bayes|mid|10–12|8–10", "over|mid|10–12|8–10", "wcurl|small|12–15|10–12+", "wext|small|12–15|12–15"]],
        d2: ["Lower body: first choices", ["hack|big|8–10|6–8", "morning|hinge|8–10|8–10", "lunge|mid|10–12|8–10", "seated|mid|10–12|8–10", "calf|calf|10–12|8–10", "crunch|mid|10–12|8–10", "shrug|small|10–12|8–10"]],
        d3: ["Upper body: backups", ["incline|big|8–10|6–8", "pull|mid|6–10|6–10", "pendlay|hinge|6–8|6–8", "lean|big|12–15|10–12", "skull|mid|10–12|8–10", "preach|mid|15–20|15–20", "roller|small|2–3|2–3"]],
        d4: ["Lower body: backups", ["squat|bar|6–8|4–6", "rdl|hinge|8–10|6–8", "thrust|mid|10–12|8–10", "nordic|small|5–8|5–8", "toe|calf|12–15|10–12", "plate|mid|12–15|10–12", "wide|small|12–15|10–12"]],
        d5: ["Extra day: fill the gaps", ["lateral|small|15–20|12–15", "bayes|small|12–15|12–15", "over|small|12–15|12–15", "ext|mid|12–15|10–12", "neckc|small|15–20|15–20", "necke|small|15–20|15–20"]]
    };
    function row(t) { var p = t.replace(/\+$/, "").split("|"); return { m: MOVES[p[0]], kind: p[1], reps: [p[2], p[3]], pair: /\+$/.test(t) }; }
    function exercise(list, x, w) {
        var r = row(list[x]), m = r.m, s = [], n = SETS[r.kind][w - 1], rpe = "RPE " + EFFORT[KIND[r.kind]][w - 1], reps = r.reps[w > 5 ? 1 : 0], k;
        if (m[3]) { s.push(["warm", m[3] === 1 ? "1 set" : m[3] === 2 ? "2 sets" : "2–3 sets"]); }
        for (k = 0; k < n; k++) { s.push(["work", reps, rpe]); }
        if (r.kind === "calf" && w > 5) { s.push(["partial"]); }
        var ex = { n: m[0], u: m[1], c: m[2], t: m[4], tt: m[5], s: s };
        if (w === 5) { ex.easy = 0.9; }
        if (r.pair) { ex["with"] = ["first", row(list[x + 1]).m[0]]; delete ex.tt; }
        if (x && row(list[x - 1]).pair) { ex["with"] = ["second", row(list[x - 1]).m[0]]; }
        return ex;
    }
    var days = {};
    Object.keys(DAYS).forEach(function (d) {
        for (var w = 1; w <= 8; w++) { days[d + "-" + w] = { n: DAYS[d][0], ex: DAYS[d][1].map(function (t, x) { return exercise(DAYS[d][1], x, w); }) }; }
    });
    var four = ["d1", "d2", "d3", "d4"], five = four.concat("d5");
    window.PLANS.splice(1, 0, {   // right under Made for Marco
        id: "jefffav", n: "Jeff's Favorites", sub: "8 weeks, 4 or 5 days a week", by: "Marco", nomix: true, days: days, easy: [5], warmFor: "5 to 10 min",
        own: "Made for this app. The exercises are Jeff Nippard's favorites, from the bonus guide to his book The Muscle Ladder. The schedule, sets and reps aren't his, and he hasn't endorsed it. If you have pain or a health condition, check with a doctor before you start.",
        about: "Jeff Nippard's favorite exercise for each muscle, and his backup. Two days use his first choices and two use the backups, so every muscle but your neck gets trained twice a week.",
        warm: ["5 minutes of easy cardio", "Lower days: leg swings and 10 slow bodyweight squats", "Upper days: arm circles and 15 band pull-aparts"],
        phases: [
            { n: "Weeks 1 to 4: learn and build", from: 1, to: 4, days: five, opt: 5, note: "Week 1 leaves plenty in the tank. Weeks 3 and 4 add a set to some of the lifts." },
            { n: "Week 5: lighter", from: 5, to: 5, days: four, note: "Fewer sets and lighter weights so you can recover. No extra day this week." },
            { n: "Weeks 6 to 8: push", from: 6, to: 8, days: five, opt: 5, note: "Heavier weights for fewer reps, and calf raises end with short reps in the stretched half." }
        ],
        guide: [
            ["Your week", ["Upper, lower, rest, upper, lower works well. Put the extra day on the weekend, or skip it. Your week still counts as done.", "The extra day has a third round of shoulders and arms, leg extensions, and his neck picks."]],
            ["Why these exercises", ["They work the muscle hard while it's stretched, which seems to matter most for growth.", "It's simple to add weight or reps to them.", "They feel good on his joints. If one hurts yours, swap it, even if it's a first choice.", "These are one lifter's favorites. Your build, your gym and any old injuries can change what's best for you."]],
            ["Upper body picks", ["First choice, then backup.", "Chest: machine chest press, incline dumbbell press.", "Shoulders: cable lateral raise, lean-in dumbbell lateral raise.", "Lats: close neutral-grip pulldown, neutral-grip pull-up.", "Mid back: chest-supported T-bar row, deficit Pendlay row.", "Upper traps: trap bar shrug, wide-grip barbell shrug.", "Biceps: Bayesian curl, dumbbell preacher curl.", "Triceps: overhead cable extension, skull crusher.", "Forearms: dumbbell wrist curls both ways, wrist roller.", "Neck: neck curls and extensions. He gives no backup."]],
            ["Lower body picks", ["First choice, then backup.", "Quads: hack squat, barbell squat.", "Glutes: lunge, hip thrust.", "Hamstrings: seated leg curl, Nordic curl.", "Lower back: good morning, any deadlift.", "Calves: standing calf raise, toe press on the leg press.", "Abs: cable crunch, weighted crunch."]],
            ["Size first, strength second", ["He picked these for building muscle. For strength, he'd rank the barbell and dumbbell bench press above the chest machine.", "You still squat and hinge with a barbell on the second lower day, so those two keep some strength work."]],
            ["Getting stronger", ["When every set reaches the top of the rep range, add a little weight next time.", "Stick with the same exercises for all 8 weeks. Changing them too often slows you down.", "RPE 8 leaves 2 reps, RPE 9 leaves 1, and RPE 10 is your limit. Only the small lifts go that far."]],
            ["Stubborn calves", ["Try a month or two of only the bottom half of each rep. One study got more growth that way than from full reps."]],
            ["Neck work", ["Warm up well and add weight slowly. Stop if you feel pain, tingling or dizziness.", "Don't want a thicker neck? Skip both exercises."]],
            ["After week 8", ["Go back to Made for Marco or any other program, and keep the two or three exercises here that felt best."]]
        ]
    });
})();
