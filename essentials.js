/* Jeff Nippard's Essentials Program, the 3-day version: 12 weeks of full body, upper and lower days that take about 45 minutes.
   Sets, reps, effort and rest follow the program. The form cues are written for this app, not copied from it.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, the program's own video when it isn't the library's ]
    var HEAVY = "One heavy set, then a lighter one. Add weight or a rep to the heavy set each week. On the lighter set, lower slowly. ";
    var MOVES = {
        hack: ["Hack Squat", ["Machine Squat", "Leg Press"], HEAVY + "Set the safety stops."],
        incline: ["Incline DB Press", ["Incline Machine Press", "Incline Smith Machine Press"], "Lower the dumbbells as deep as feels comfortable."],
        legcurl: ["Seated Leg Curl", ["Nordic Ham Curl", "Lying Leg Curl"], "Seated is the first choice. Go to failure."],
        tbar: ["T-Bar Row", ["Helms Row", "Chest-Supported Machine Row"], "Pinch your shoulder blades at the top, then lower with control.", "https://youtu.be/ZOg0CcJCKrk"],
        dbcurl: ["DB Curl", ["EZ-Bar Curl", "Cable Curl"], "Both arms together. Start with your palms facing in and turn them up as you curl."],
        lateral: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Reach out to the sides, not up. Feel the middle of your shoulder."],
        crunch: ["Cable Crunch", ["Machine Crunch", "Plate-Weighted Crunch"], "Let your back round as you curl down."],
        flat: ["DB Bench Press", ["Machine Chest Press", "Weighted Dip"], HEAVY + "Then think stretch and squeeze."],
        pulldown: ["Lat Pulldown", ["Pull-Up", "Machine Pulldown"], "Two grips. Set 1: overhand, about 1.5 times shoulder width. Set 2: underhand, shoulder width.", "https://youtu.be/QGKhvhMcpPQ"],
        shoulder: ["Seated DB Shoulder Press", ["Machine Shoulder Press", "Standing DB Arnold Press"], "All the way down each rep, with your torso upright."],
        row: ["Cable Seated Row", ["Incline Chest-Supported DB Row", "Chest-Supported T-Bar Row"], "Drive your elbows down and back, and squeeze your shoulder blades together."],
        skull: ["Skull Crusher", ["Overhead Cable Triceps Extension", "DB French Press"], "EZ-bar. Lower it in an arc behind your head and keep the tension on.", "https://youtu.be/popGXI-qs98?t=123"],
        ezcurl: ["EZ-Bar Curl", ["DB Curl", "Cable Curl"], "Curl in a wide arc, out and then up."],
        rdl: ["Barbell RDL", ["DB RDL", "45° Hyperextension"], "Push your hips back and keep your lower back flat."],
        legpress: ["Leg Press", ["Goblet Squat", "Walking Lunge"], "Feet about shoulder width. Stop before your lower back rounds."],
        ext: ["Leg Extension", ["DB Step-Up", "Goblet Squat"], "Squeeze your quads to move the weight."],
        ext3: ["Leg Extension", ["Goblet Squat", "DB Step-Up"], "Squeeze your quads to move the weight."],
        seatedcalf: ["Seated Calf Raise", ["Standing Calf Raise", "Leg Press Toe Press"], "All the way up, full stretch at the bottom, no bouncing."],
        crunch2: ["Cable Crunch", ["Machine Crunch", "Plate-Weighted Crunch"], "Let your back round as you curl down."],
        machincline: ["Incline Machine Press", ["Incline Smith Machine Press", "Incline DB Press"], "About a 45-degree angle. Squeeze your chest."],
        oneleg: ["Single-Leg Leg Press", ["Machine Squat", "Hack Squat"], "One heavy set, then a lighter one. Foot high and wide. Weaker leg first. Reps are for each leg.", "https://youtu.be/Gvgm70v4sPU"],
        pendlay: ["Pendlay Row", ["T-Bar Row", "Cable Seated Row"], "Start by squeezing your shoulder blades, then pull to your lower chest. Don't swing."],
        ghr: ["Glute-Ham Raise", ["Nordic Ham Curl", "Lying Leg Curl"], "Keep your hips straight. No machine? Do Nordic curls.", "https://youtu.be/psdbgvbdd_M"],
        spider: ["Spider Curl", ["DB Preacher Curl", "Bayesian Curl"], "Chest on an incline bench, elbows a little in front of you.", "https://youtu.be/ebyOmAZUqzo?t=698"],
        cablelat: ["Cable Lateral Raise", ["Machine Lateral Raise", "DB Lateral Raise"], "Lean away from the cable and squeeze your shoulder."],
        legraise: ["Hanging Leg Raise", ["Roman Chair Crunch", "Reverse Crunch"], "Knees to your chest, slow reps. Straighten your legs to make it harder.", "https://youtu.be/2RrGnjxSsiA?t=247"],
        pullup: ["Pull-Up", ["Machine Pulldown", "Lat Pulldown"], "Two grips. Set 1: about 1.5 times shoulder width. Set 2: shoulder width.", "https://youtu.be/AUhSQM_c1QQ"],
        dip: ["Weighted Dip", ["Machine Chest Press", "DB Bench Press"], "One heavy set, then a lighter one. Lean forward a little, with your elbows at about 45 degrees."],
        chestrow: ["Incline Chest-Supported DB Row", ["Chest-Supported T-Bar Row", "Cable Seated Row"], "Elbows fairly close, about 30 degrees out. Pull toward your belly button."],
        arnold: ["Standing DB Arnold Press", ["Machine Shoulder Press", "Seated DB Shoulder Press"], "Start with your elbows in front and palms facing you. Turn them forward as you press."],
        arnold3: ["Standing DB Arnold Press", ["Seated DB Shoulder Press", "Machine Shoulder Press"], "Start with your elbows in front and palms facing you. Turn them forward as you press."],
        inccurl: ["Incline DB Curl", ["Cable Curl", "EZ-Bar Curl"], "Bench at 45 degrees. Keep your upper back and shoulders on it.", "https://youtu.be/3FAvFJ0Vtag"],
        french: ["DB French Press", ["Overhead Cable Triceps Extension", "Skull Crusher"], "Seated or standing. Straight up and straight down behind your head."],
        bulgarian: ["Bulgarian Split Squat", ["Goblet Squat", "Leg Press"], "Weaker leg first. Go deep."],
        dbrdl: ["DB RDL", ["Barbell RDL", "45° Hyperextension"], "Feel the stretch in your hamstrings. Don't let your lower back round."],
        goblet: ["Goblet Squat", ["Leg Extension", "DB Step-Up"], "Dumbbell under your chin. Sit back and down, and push your knees out."],
        toepress: ["Leg Press Toe Press", ["Standing Calf Raise", "Seated Calf Raise"], "All the way up, full stretch at the bottom, no bouncing."],
        machcrunch: ["Machine Crunch", ["Plate-Weighted Crunch", "Cable Crunch"], "Move it with your abs, not your arms."],
        machsquat: ["Machine Squat", ["Hack Squat", "Leg Press"], HEAVY + "Set the safety stops."],
        nordic: ["Nordic Ham Curl", ["Lying Leg Curl", "Glute-Ham Raise"], "Hips as straight as you can. A lying leg curl is fine instead."],
        meadows: ["Meadows Row", ["Single-Arm DB Row", "Pendlay Row"], "Brace your free hand on your knee. Go light and keep it clean."],
        zottman: ["Inverse Zottman Curl", ["Hammer Curl", "DB Curl"], "Palms facing in on the way up, then turn them up and lower slowly."],
        machlat: ["Machine Lateral Raise", ["DB Lateral Raise", "Cable Lateral Raise"], "Let the side of your shoulder do the work."],
        pecdeck: ["Pec Deck", ["Mid Cable Fly", "DB Flye"], "Bring your elbows together, not your hands."],
        chestpress: ["Machine Chest Press", ["DB Bench Press", "Weighted Dip"], "One heavy set, then a lighter one. Squeeze your chest."],
        machpull: ["Machine Pulldown", ["Lat Pulldown", "Weighted Pull-Up"], "Think elbows down and in."],
        cablepress: ["Cable Shoulder Press", ["Machine Shoulder Press", "Seated DB Shoulder Press"], "Bring the cables down to shoulder height, with your torso upright."],
        helms: ["Helms Row", ["Chest-Supported T-Bar Row", "Chest-Supported Machine Row"], "Strict form. Drive your elbows out and back at about 45 degrees."],
        overhead: ["Overhead Cable Triceps Extension", ["Skull Crusher", "DB French Press"], "Both arms at once. Fight the weight on the way back."],
        cablecurl: ["Cable Curl", ["EZ-Bar Curl", "DB Curl"], "Use the EZ-bar handle. Squeeze, then lower slowly."],
        lunge: ["Walking Lunge", ["DB Step-Up", "Bulgarian Split Squat"], "Medium steps. Push with your front leg, not the back one."],
        calf: ["Standing Calf Raise", ["Seated Calf Raise", "Leg Press Toe Press"], "All the way up, full stretch at the bottom, no bouncing."],
        platecrunch: ["Plate-Weighted Crunch", ["Cable Crunch", "Machine Crunch"], "Hold a plate or dumbbell on your chest and crunch hard."]
    };
    /* Each exercise: short name | warm-up sets | sets x reps : RPE | rest in minutes.
       A second part after "/" is the lighter back-off set. "D" ends the last set with a drop set. ">" goes straight into the next exercise. */
    var BLOCKS = [
        [["hack|2–3|1x4–6:8–9/1x8–10:8–9|3", "incline|2|2x8–10:8–9|2", "legcurl|1|1x10–12:10|1.5", "tbar|1|2x10–12:9–10|1.5", "dbcurl|1|1x12–15:10D|1.5", "lateral|1|1x12–15:10D|1.5", "crunch|0|1x12–15:10D|1.5"],
         ["flat|2–3|1x4–6:8–9/1x8–10:9–10|3", "pulldown|2|2x10–12:9–10|2", "shoulder|1|2x10–12:9–10|2", "row|1|2x10–12:9–10D|2", ">skull|1|2x12–15:10|1.5", "ezcurl|1|2x12–15:10|1.5"],
         ["rdl|2|2x10–12:8–9|2", "legpress|2|3x10–12:8–9|2", "ext|1|1x10–12:9–10D|1.5", ">seatedcalf|1|2x12–15:10|1.5", "crunch2|1|2x12–15:10|1.5"]],
        [["machincline|1–2|2x8–10:9–10|2", "oneleg|2–3|1x6–8:8–9/1x10–12:8–9|3", "pendlay|2|2x8–10:9–10|2", "ghr|1|1x10–12:10|1.5", "spider|1|1x12–15:10D|1.5", "cablelat|1|1x12–15:10D|1.5", "legraise|0|1x12–15:10|1.5"],
         ["pullup|1–2|2x8–10:9–10|2", "dip|2–3|1x6–8:8–9/1x10–12:9–10|3", "chestrow|1|2x8–10:9–10|2", "arnold|1|2x8–10:9–10|2", ">inccurl|1|2x15–20:10|1.5", "french|1|2x15–20:10|1.5"],
         ["bulgarian|2|3x10–12:8–9|2", "dbrdl|2|2x10–12:8–9|2", "goblet|1|1x12–15:9–10|1.5", ">toepress|1|2x15–20:10|1.5", "machcrunch|1|2x10–12:9–10|1.5"]],
        [["machsquat|2–3|1x4–6:8–9/1x8–10:8–9|3", "arnold3|2|2x8–10:9–10|2", "nordic|1|1x8–10:10|1.5", "meadows|2|2x10–12:9–10|2", "zottman|1|1x10–12:10D|1.5", "machlat|1|1x10–12:10D|1.5", "pecdeck|1|1x10–12:10D|1.5"],
         ["chestpress|2–3|1x4–6:8–9/1x8–10:9–10|3", "machpull|2|2x10–12:9–10D|2", "cablepress|1|2x12–15:9–10D|2", "helms|1|2x10–12:9–10|2", ">overhead|1|2x12–15:10|1.5", "cablecurl|1|2x12–15:10|1.5"],
         ["rdl|2|2x10–12:8–9|2", "lunge|2|3x8–10:8–9|2", "ext3|1|1x12–15:9–10D|1.5", ">calf|1|2x15–20:10|1.5", "platecrunch|1|2x12–15:10|1.5"]]
    ];
    function name(row) { return MOVES[row.replace(">", "").split("|")[0]][0]; }
    function exercise(row, i, all) {
        var r = row.replace(">", "").split("|"), m = MOVES[r[0]], s = [], c = m[2];
        if (r[1] !== "0") { s.push(["warm", r[1] + (r[1] === "1" ? " set" : " sets")]); }
        r[2].split("/").forEach(function (t, part) {
            var x = /^(\d)x([\d–]+):([\d–]+)(D?)$/.exec(t), k;
            for (k = 0; k < +x[1]; k++) { s.push([part ? "back" : "work", x[2], "RPE " + x[3]]); }
            if (x[4]) { s.push(["drop", x[2], "Half the weight", undefined, 0.5]); if (+x[1] > 1) { c += " Drop set after the last set only."; } }
        });
        var ex = { n: m[0], u: m[1], c: c, v: m[3], t: +r[3] * 60, s: s };
        if (row.charAt(0) === ">") { ex["with"] = ["first", name(all[i + 1])]; }
        if (i && all[i - 1].charAt(0) === ">") { ex["with"] = ["second", name(all[i - 1])]; }
        return ex;
    }
    var days = {}, NAMES = ["Full body", "Upper", "Lower"];
    BLOCKS.forEach(function (block, b) { block.forEach(function (day, d) { days["b" + (b + 1) + "d" + (d + 1)] = { n: NAMES[d], ex: day.map(exercise) }; }); });
    function keys(b) { return [1, 2, 3].map(function (d) { return "b" + b + "d" + d; }); }
    window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
        id: "ess3", n: "The Essentials Program", sub: "12 weeks, 3 days a week", by: "Jeff Nippard", days: days, warmFor: "5 to 10 min",
        about: "For when you only have about 45 minutes, 3 times a week. Few sets, pushed very hard, mostly on machines and dumbbells.",
        note: "This is the 3-day version. The PDF lists machine crunches in weeks 5 to 8 at RPE 1–9, which looks like a typo, so this uses 9–10.",
        warm: ["A few minutes of easy cardio, with your heart rate at 100 to 135", "Arm swings out to the sides: 12", "Cable external rotation: 15 each side", "Lower-body days: leg swings front to back and side to side, 12 each leg", "Optional: up to 3 minutes of foam rolling on your quads, lats and calves"],
        phases: [
            { n: "Weeks 1 to 4", from: 1, to: 4, days: keys(1), note: "The same exercises for 4 weeks, so you can beat your numbers." },
            { n: "Weeks 5 to 8", from: 5, to: 8, days: keys(2), note: "New exercises. Pull-ups, dips and more work on one leg at a time." },
            { n: "Weeks 9 to 12", from: 9, to: 12, days: keys(3), note: "New exercises again, with more drop sets." }
        ],
        guide: [
            ["Your week", ["Full body, upper, then lower. Rest 1 or 2 days after each one.", "If your gym is busy, change the order. Keep the big exercises first and the small ones last."]],
            ["Why so few sets", ["Fewer sets means you can push every one. Most stop 1 or 2 reps short of failure, and the small exercises go all the way.", "The program points to research where 1 to 4 hard sets a week per muscle still built muscle.", "Later on you may need more sets to keep growing."]],
            ["Beating last time", ["Add reps with the same weight until you reach the top of the range. Then add a little weight and start at the bottom again.", "Stuck? Cleaner reps or a slower way down count too."]],
            ["Picking a weight", ["The RPE target is for your last set, so the first ones should feel easier.", "RPE 10 is failure, RPE 9 means 1 rep left and RPE 8 means 2.", "Good day? Go heavier. Bad day? Go lighter and still push close to the target."]],
            ["Drop sets and supersets", ["Drop set (D): finish the set, cut the weight in half, and do the same reps again with no rest.", "Superset: go straight to the next exercise, then rest."]],
            ["Even shorter", ["Pair two exercises that don't tire each other out, like a shoulder press and a row. Rest 30 to 60 seconds between them.", "Don't pair two pushes, like a chest press and a shoulder press."]],
            ["Sore, or not sore at all", ["You don't need to be sore to grow. Less soreness over time is a good sign.", "Mildly sore is fine, with a longer warm-up. If you can't move fully, skip that exercise or take another day off."]],
            ["Eating and cardio", ["To build, eat about 10 to 20% above maintenance, with 0.8 to 1 gram of protein per pound of body weight.", "Up to 4 easy cardio sessions a week, 20 to 30 minutes each. Hard intervals once or twice at most."]],
            ["After week 12", ["Run it again, or move to something with more sets, like Upper Lower or Ultimate PPL."]]
        ]
    });
})();
