/* Dan Green's 10-week strength program: squat, bench and sumo deadlift, ending with a test of all three.
   His sheet has you fill in a 5-rep max for each and works out the rest. Here those weights are shares of a one-rep max, taking a
   5-rep max as 6/7 of it, so it can use the same maxes as the other programs. The form cues are written for this app.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, warm-up sets, rest in seconds, that rest in words, which max its % goes by ]
    var BENCH = "Bar still on your chest for a full second, then press. Use a spotter or safeties.";
    var MOVES = {
        squat: ["Squat", ["Hack Squat", "Leg Press"], "Your usual squat. Brace, and set the safeties.", 3, 240, "3–5", "squat"],
        pause: ["Pause Squat", ["Front Squat", "Hack Squat"], "Bar high on your back, medium stance. Stay tight and still at the bottom for 2 seconds.", 1, 180, "2–3", "squat"],
        stiff: ["Stiff-Leg Deadlift", ["Barbell RDL", "DB RDL"], "Stand on a box 3 to 4 inches high. It's light on purpose. Skip the box if you can't keep your back flat.", 1, 180, "2–3", "deadlift"],
        pullup: ["Pull-Up", ["Lat Pulldown", "Neutral-Grip Pull-Up"], "As many clean reps as you can. Leave the weight blank.", 0, 120, "1–2"],
        situp: ["Decline Sit-Up", ["Cable Crunch", "Plate-Weighted Crunch"], "Hold a plate on your chest. Pick a weight you can finish every set with.", 0, 90, ""],
        press: ["Overhead Press", ["Seated Barbell Shoulder Press"], "No help from your legs. Glutes tight, ribs down.", 2, 180, "2–3"],
        dbpress: ["Seated DB Shoulder Press", ["Machine Shoulder Press"], "One hard set first, then lighter sets for reps.", 2, 120, "1–2"],
        lateral: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Lead with your elbows and don't swing.", 0, 90, ""],
        seatlat: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Sit down for these, so you can't swing.", 0, 90, ""],
        front: ["Front Squat", ["Hack Squat", "Goblet Squat"], "Elbows high, chest tall.", 3, 180, "2–3", "squat"],
        row: ["Barbell Row", ["Chest-Supported T-Bar Row", "Cable Seated Row"], "Hips back, back flat, no jerking.", 1, 120, "1–2"],
        legraise: ["Hanging Leg Raise", ["Hanging Knee Raise", "Lying Leg Raise"], "Curl your hips up at the top.", 0, 90, ""],
        sumo: ["Sumo Deadlift", ["Deadlift"], "Knees out over your toes, chest up. Take the slack out before you pull.", 3, 240, "3–5", "deadlift"],
        block: ["Sumo Block Pull", ["Rack Pull"], "Rest the plates on 4-inch blocks. Same stance as your deadlift.", 1, 240, "3–5", "deadlift"],
        deficit: ["Deficit Deadlift", ["Stiff-Leg Deadlift"], "Stand on a box 3 to 4 inches high. Stop the set if your back starts to round.", 1, 180, "2–3", "deadlift"],
        conv: ["Deadlift", ["Trap Bar Deadlift"], "Regular stance, from the floor. As many as you can with a flat back, then stop.", 1, 240, "3–5", "deadlift"],
        chin: ["Weighted Chin-Up", ["Neutral-Grip Pull-Up", "Neutral-Grip Lat Pulldown"], "Palms facing each other if you have the handles. Add weight if you can.", 0, 120, "1–2"],
        dbrow: ["Single-Arm DB Row", ["Kneeling 1-Arm Cable Row"], "Elbow toward your hip. Reps are for each arm.", 0, 90, ""],
        paused: ["Paused Bench Press", ["Bench Press", "DB Bench Press"], BENCH, 3, 240, "3–5", "bench"],
        speed: ["Speed Bench Press", ["Bench Press", "DB Bench Press"], "Your normal grip. Push every rep as fast as you can. If the bar slows down, take weight off.", 0, 120, "1–2", "bench"],
        wide: ["Paused Wide-Grip Bench Press", ["Paused Bench Press", "DB Bench Press"], "Hands a few inches wider than usual. Pause on your chest. Go back to your normal grip if your shoulders complain.", 0, 180, "2–3", "bench"],
        dip: ["Weighted Dip", ["Low Incline DB Press", "Dip"], "Or a low incline dumbbell press. Pick one and stick with it.", 1, 120, "1–2"],
        incline: ["Low Incline DB Press", ["Incline DB Press"], "Easy sets, just to keep the muscle working.", 1, 120, "1–2"],
        csrow: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Incline Chest-Supported DB Row"], "Chest stays on the pad.", 0, 120, "1–2"],
        ghr: ["GHR Sit-Up", ["Decline Sit-Up", "Hanging Leg Raise"], "Legs straight, only as far back as feels comfortable. Leave the weight blank.", 0, 90, ""],
        sumodef: ["Sumo Deficit Deadlift", ["Sumo Deadlift"], "Keep this well under last week's single. The sheet's number is higher than that, which looks like a mistake, so the app leaves it blank. Stand on plates or mats 1.5 to 2 inches high.", 3, 240, "3–5"],
        testsquat: ["Squat", [], "Start with a weight you know you'll make. Use spotters or safeties. Only take the next attempt if that one moved well.", 3, 300, ""],
        testbench: ["Bench Press", [], "Start with a weight you know you'll make. Never test this without a spotter or safeties.", 3, 300, ""],
        testdead: ["Sumo Deadlift", ["Deadlift"], "Start with a weight you know you'll make. Stop if your back rounds.", 3, 300, ""]
    };
    var STEADY = "If last week was a grind, stay at last week's weight. ";
    /* Each day's exercises: short name | sets. "2x5@80" is 2 sets of 5 at 80% of your max. "?" marks an optional set,
       "*" a lighter set after the heavy one, and "!" a set with no number to fill in. Days are "d<day>-<week>". */
    var DAYS = {
        "d1-1": ["squat|5@71.5, 5@72.5, 5@79", "pause|3x5@57", "stiff|8@34.5, 8@36.5, 8@40.5", "pullup|4xAMRAP", "situp|3x10"],
        "d2-1": ["press|5, 3x8*, AMRAP*", "lateral|3x12"],
        "d3-1": ["front|2x5@51.5", "row|3x10", "legraise|3x10"],
        "d4-1": ["sumo|2x5@79.5", "block|5@81.5, 5@85.5", "deficit|8@51.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-1": ["paused|3x5@78.5", "speed|3x5@68", "wide|6@53.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-2": ["squat|5@73.5, 2x5@81, 5?@81", "pause|5@53.5, 3@56, 3@59", "stiff|8@38.5, 8@43, 8@47", "pullup|4xAMRAP", "situp|3x15"],
        "d2-2": ["dbpress|7–10, 4x12*, AMRAP*", "seatlat|3x12"],
        "d3-2": ["front|2x6@47.5, 6–8@47.5, 2–4@52.5", "row|4x10", "legraise|3x12"],
        "d4-2": ["sumo|2x5@81.5", "block|5@83.5, 5@85.5, 5@88", "deficit|6–8@55.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-2": ["paused|3x5@80.5", "speed|4x5@71.5", "wide|2x6@57", "dip|4x10–12", "csrow|4x12–15"],
        "d1-3": ["squat|5@74.5, 2x5@83", "pause|3x5@60", "stiff|8@47, 2x8@53.5", "pullup|4xAMRAP", "situp|3x20"],
        "d2-3": ["press|5, 3x8*, AMRAP*", "lateral|3x12"],
        "d3-3": ["front|2x6@48.5, 6–8@48.5, 2–4@54.5", "row|4x10", "legraise|3x15"],
        "d4-3": ["sumo|4–6@83.5", "block|2x5@88, 5@90", "deficit|6–8@64.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-3": ["paused|2x5@84, 2x5?@84", "speed|5x5@75", "wide|3x6@60.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-4": ["squat|3x5@85.5", "pause|5@62, 3@65, 3@66.5", "stiff|8@51.5, 2x8@58", "pullup|4xAMRAP", "situp|3x25"],
        "d2-4": ["dbpress|7–10, 4x12*, AMRAP*", "seatlat|3x12"],
        "d3-4": ["front|2x6@50.5, 6–8@50.5, 2–4@56", "row|4x10", "legraise|3x15"],
        "d4-4": ["sumo|4–6@85.5", "block|5@90, 5@92, 5@94.5", "deficit|4–8@70.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-4": ["paused|2x5@85.5, 2x5?@85.5", "speed|5x5@78.5", "wide|3x6@64.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-5": ["squat|5@80, 2x5@88.5", "pause|5@64, 3@66.5, 3@68.5", "stiff|6@62", "pullup|4xAMRAP", "situp|3x25"],
        "d2-5": ["press|5, 3x8*, AMRAP*", "lateral|3x12"],
        "d3-5": ["front|3x6@52.5, 2x2–4@58", "row|4x10", "legraise|3x15"],
        "d4-5": ["sumo|4–6@88", "block|5@92, 2x5@96.5", "deficit|4–8@79.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-5": ["paused|2x5@87.5, 2x5?@87.5", "speed|5x5@82", "wide|2x6@71.5, 6?@71.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-6": ["squat|3x5@90.5", "pause|4x4@67.5", "stiff|6@62", "pullup|4xAMRAP", "situp|3x25"],
        "d2-6": ["dbpress|7–10, 4x12*, AMRAP*", "seatlat|3x12"],
        "d3-6": ["front|2x6@53.5, 6–8@53.5, 2x2–4@59", "row|4x10", "legraise|3x15"],
        "d4-6": ["sumo|4–6@90", "block|5@96.5, 5@98.5, 5@100.5", "deficit|4–8@85.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-6": ["paused|2x5@91, 2x5?@91", "speed|5x5@85.5", "wide|2x6@78.5, 6?@78.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-7": ["squat|3@93.5", "pause|3@68.5", "stiff|6@64.5", "pullup|4xAMRAP", "situp|3x25"],
        "d2-7": ["paused|2x5@94.5, 2x5?@94.5", "speed|5x5@89.5", "wide|2x6@82, 6?@82", "dip|4x10–12", "csrow|4x12–15"],
        "d3-7": ["squat|2@95", "pause|2@72.5", "row|6", "ghr|4xAMRAP"],
        "d4-7": ["block|3@103", "conv|AMRAP@85.5", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-7": ["paused|2x5@98, 2x5?@98", "speed|5x5@93", "wide|2x6@85.5, 6?@85.5", "dip|4x10–12", "csrow|4x12–15"],
        "d1-8": ["squat|3@95", "pause|3@72.5", "stiff|6@66.5", "pullup|4xAMRAP", "situp|3x25"],
        "d2-8": ["paused|2x5@102, 2x5?@102", "speed|5x5@96.5", "wide|2x6@89.5, 6?@89.5", "dip|4x10–12", "csrow|4x12–15"],
        "d3-8": ["squat|2@100", "pause|2@74.5", "row|6", "ghr|4xAMRAP"],
        "d4-8": ["sumo|3–6@92", "block|3@107", "conv|AMRAP@88", "chin|3xAMRAP", "dbrow|2x15"],
        "d5-8": ["paused|2x3–5@105.5, 2x3–5?@105.5", "speed|5x5@100", "wide|2x6@93, 6?@93", "dip|4x10–12", "csrow|4x12–15"],
        "d1-9": ["squat|2@104", "pullup|3xAMRAP", "situp|2x25"],
        "d2-9": ["paused|3x3@109", "speed|3x3@103.5", "wide|2x6@96.5", "incline|2x10"],
        "d3-9": ["squat|1@105", "sumo|1@100.5", "legraise|2x10"],
        "d4-9": ["paused|2x2–3@112.5", "speed|AMRAP@89.5", "pullup|AMRAP"],
        "d1-10": ["squat|2@101", "sumodef|2!", "pullup|AMRAP", "situp|25"],
        "d2-10": ["testsquat|1!", "testbench|1!", "testdead|1!"]
    };
    var NAMES = {
        early: ["Heavy squat", "Shoulders", "Front squat", "Deadlift", "Bench"], late: ["Heavy squat", "Bench 1", "Squat doubles", "Deadlift", "Bench 2"],
        nine: ["Heavy squat", "Bench 1", "Squat and deadlift singles", "Bench 2"], ten: ["Last heavy squat", "Max test"]
    };
    var LIGHT = { press: { "8": ["About 25% lighter", 0.75], AMRAP: ["About half", 0.5] }, dbpress: { "12": ["About a third lighter", 0.67], AMRAP: ["About a third of it", 0.35] } };
    function exercise(text, week) {
        var part = text.split("|"), key = part[0], m = MOVES[key], s = [], test = /^test/.test(key);
        if (m[3]) { s.push(["warm", m[3] === 1 ? "1 set" : "2–3 sets"]); }
        part[1].split(", ").forEach(function (t) {
            var x = /^(?:(\d)x)?([\d–]+|AMRAP)([?*!]?)(?:@([\d.]+))?$/.exec(t), n = +(x[1] || 1), light = x[3] === "*" ? LIGHT[key][x[2]] : null;
            for (var k = 0; k < n; k++) {
                s.push(light ? ["back", x[2], light[0], undefined, light[1]] : ["work", x[2], x[4] ? x[4] + "% of max" + (x[3] === "?" ? ", optional" : "") : x[3] === "!" ? test ? "Attempt 1" : "Well under last week" : key === "press" ? "Heavy, strict" : key === "dbpress" ? "Heavy" : x[2] === "AMRAP" ? "Good reps only" : "You choose"]);
            }
        });
        if (test) { s.push(["work", "1", "Attempt 2, optional"], ["work", "1", "Attempt 3, optional"]); }
        var ex = { n: m[0], u: m[1], c: (week >= 5 && week < 10 && /^(paused|wide|sumo|block|deficit)$/.test(key) || week >= 5 && week < 9 && key === "squat" ? STEADY : "") + m[2], t: m[4], s: s };
        if (m[5]) { ex.tt = m[5]; }
        if (m[6]) { ex.max = m[6]; }
        if (test || key === "sumodef") { ex.free = true; }
        return ex;
    }
    var days = {};
    Object.keys(DAYS).forEach(function (k) {
        var at = k.slice(1).split("-"), w = +at[1], names = w < 7 ? NAMES.early : w < 9 ? NAMES.late : w === 9 ? NAMES.nine : NAMES.ten;
        days[k] = { n: names[at[0] - 1], ex: DAYS[k].map(function (t) { return exercise(t, w); }) };
    });
    var five = ["d1", "d2", "d3", "d4", "d5"], last = window.PLANS.length - 1;   // the once-a-week chest day stays at the end
    window.PLANS.splice(last, 0, {
        id: "dangreen", n: "Dan Green Strength", sub: "10 weeks, 5 days a week", by: "Dan Green", mix: 6,   // days for "Mix days" come from weeks 1 to 6, when each day keeps its job
        about: "Builds your squat, bench and sumo deadlift for 8 weeks, cuts back, then tests all three. The weights are worked out from your maxes and go up almost every week.",
        note: "Made from a filled-in example of the sheet, so the weights here are percentages of that example. The sheet doesn't list warm-ups or rest times, so those are the app's.",
        days: days, max: ["squat", "bench", "deadlift"], warmFor: "5 to 10 min",
        warm: ["5 to 10 minutes of easy cardio", "Squat and deadlift days: leg swings and a few slow bodyweight squats", "Bench and shoulder days: arm circles and band pull-aparts", "Then work up to your first set. Use the barbell button for the weights."],
        phases: [
            { n: "Weeks 1 to 6: build", from: 1, to: 6, days: five, note: "Sets of 5 that get heavier each week. Week 4 is about the best you could do for 5 when you started." },
            { n: "Weeks 7 and 8: heavy", from: 7, to: 8, days: five, note: "Triples and doubles on squat. Bench goes up to twice a week, and shoulder day is gone." },
            { n: "Week 9: singles", from: 9, to: 9, days: five.slice(0, 4), note: "Four short, very heavy days." },
            { n: "Week 10: test", from: 10, to: 10, days: ["d1", "d2"], note: "One short day, then rest until you test on Sunday." }
        ],
        guide: [
            ["Your week", ["Weeks 1 to 8: Monday, Tuesday, Wednesday, Friday and Sunday. Rest on Thursday and Saturday.", "Week 9: Monday, Tuesday, Thursday and Sunday.", "Week 10: Monday, then nothing until you test on Sunday."]],
            ["Is it for you?", ["It suits you if you already squat, bench and deadlift with good form, and want bigger numbers on all three.", "It's a lot of heavy lifting. Don't add extra workouts to it, and don't run it while you're trying to lose weight fast."]],
            ["Your starting numbers", ["The sheet asks for the most you can lift 5 times. Put that set in the calculator above and use the max it gives you.", "Use a deadlift max from the stance you'll pull with. Pull conventional? Leave the exercise as it is and use your own stance, so the weights still fill in.", "Don't raise your maxes partway through. The program already builds in the increases."]],
            ["Why it goes past 100%", ["The percentages are of the max you started with. By week 8 you should be stronger than that.", "Bench climbs the fastest. In week 8 it asks for sets of 5 above your starting max, which most people won't manage. Start with a bench max about 10% lower than your real one.", "Miss reps? Repeat that weight next week instead of going up. If it keeps happening, lower that max by 5%."]],
            ["The other versions", ["Paused squats and bench take away the bounce, so you get strong at the bottom.", "Block pulls start higher, so you can hold more weight. Standing on a box does the opposite and makes the floor harder.", "Speed bench is about pushing fast, not grinding."]],
            ["Test day", ["Squat, then bench, then deadlift, with a long rest between them.", "Have a spotter. If you're on your own, set the safeties and skip the all-out attempts.", "Put your new maxes in at the top of this page when you're done."]]
        ]
    });
})();
