/* The six Stronger By Science programs by Greg Nuckols, for 3 to 6 days a week. Their weights adjust to how you do:
   each lift has a training max that moves a little after its last set, and the next workout goes by the new one.
   The numbers and rules follow his spreadsheets. The wording, cues, swaps, warm-ups and rest times are this app's.
   Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // ---------- the rules (no page code, so they can be checked against the spreadsheets) ----------
    /* Each takes what you did and returns how much the training max changes: 0.01 is up 1%.
       goal: { sets, reps, aim } or for "count" { lo, hi, reps, aim }. did: { ok: sets that hit their reps, bad: sets that didn't,
       last: { n, e } for the last planned set (reps and RPE), end: the RPE of the last set you did }. */
    var STEP = [0, 0.005, 0.01, 0.015, 0.02, 0.03], NEW = [0, 0.01, 0.03, 0.05, 0.05, 0.05];
    function by(diff, table) { return diff < -1 ? -0.05 : diff < 0 ? -0.02 : table[Math.min(5, Math.floor(diff + 1e-9))]; }
    function reserve(goal, did, table) {   // sets of the same reps, then rate the last one
        if (did.bad) { return did.ok <= goal.sets - 2 ? -0.05 : -0.02; }
        if (did.ok < goal.sets || !did.last || !did.last.e) { return 0; }   // cut short, or not rated
        var left = 10 - did.last.e - goal.aim;
        return left < 0 ? -0.02 : table[Math.min(5, Math.floor(left + 1e-9))];
    }
    var RULES = {
        fail: function (goal, did) { return did.last && did.last.n > 0 ? by(did.last.n - goal.aim, STEP) : 0; },
        rir: function (goal, did) { return reserve(goal, did, STEP); },
        linear: function (goal, did) { return reserve(goal, did, NEW); },
        count: function (goal, did) {
            if (!did.ok && !did.bad) { return 0; }
            if (did.ok > goal.hi) { return 0.02; }
            return did.ok < goal.lo && (did.bad || !did.end || 10 - did.end <= goal.aim) ? -0.05 : 0;   // stopping early with reps left doesn't count against you
        }
    };
    // Novice Hypertrophy: add a set each week up to 5, then go back to 3 with 2 more reps, then add weight.
    function climb(at, body) {
        if (at.sets < 5) { return { sets: at.sets + 1, reps: at.reps, up: false }; }
        return body ? { sets: 3, reps: at.reps + 1, up: false } : at.reps < 12 ? { sets: 3, reps: at.reps + 2, up: false } : { sets: 3, reps: 8, up: true };
    }

    // ---------- the lifts ----------
    // short name: [ exercise, swaps, cue, warm-up sets, which max it goes by, smallest jump in pounds ]
    var SPOT = "Use a spotter or safeties.";
    var L = {
        squat: ["Squat", ["Hack Squat", "Leg Press"], "Brace hard and set the safeties.", "2–3", "squat"],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press"], "Shoulder blades pinned back, feet planted. " + SPOT, "2–3", "bench"],
        dead: ["Deadlift", ["Trap Bar Deadlift", "Barbell RDL"], "Flat back, slack out of the bar first. End the set if your back rounds.", "2–3", "deadlift"],
        press: ["Overhead Press", ["Seated DB Shoulder Press", "Machine Shoulder Press"], "No push from your legs. Glutes tight, ribs down.", "2–3", "press"],
        front: ["Front Squat", ["Hack Squat", "Goblet Squat"], "Elbows high, chest tall.", "1–2", "front"],
        pause: ["Pause Squat", ["Pause Hack Squat", "Front Squat"], "Hold the bottom for 2 seconds, staying tight.", "1–2", "pause"],
        close: ["Close-Grip Bench Press", ["Close-Grip Machine Press", "Weighted Dip"], "Hands about shoulder width, elbows tucked. " + SPOT, "1–2", "close"],
        incline: ["Incline Barbell Bench Press", ["Incline DB Press", "Incline Machine Press"], "Bar to your upper chest. " + SPOT, "1–2", "incline"],
        sumo: ["Sumo Deadlift", ["Trap Bar Deadlift", "Barbell RDL"], "Wide stance, knees out over your toes, chest up.", "1–2", "sumo"],
        push: ["Push Press", ["Overhead Press", "Machine Shoulder Press"], "A short dip with your legs, then drive the bar up.", "1–2", "push"],
        rack: ["Rack Pull", ["Deadlift", "Sumo Block Pull"], "From low pins or blocks, just below your knees. Easier on your back than the floor.", "2–3", "rack"],
        legpress: ["Leg Press", ["Machine Squat", "Bulgarian Split Squat"], "As deep as you can without your lower back lifting off the pad.", "1–2", "legpress", 10],
        hack: ["Hack Squat", ["Pendulum Squat", "Smith Machine Squat"], "Heels down, slow on the way down.", "1–2", "hack"],
        dbbench: ["DB Bench Press", ["Machine Chest Press", "Bench Press"], "Deep stretch, then press up. Log both dumbbells together.", "1–2", "dbbench", 10],
        rdl: ["Barbell RDL", ["DB RDL", "45° Hyperextension"], "Push your hips back, flat back, bar close to your legs.", "1–2", "rdl"],
        dbpress: ["Seated DB Shoulder Press", ["Machine Shoulder Press", "Overhead Press"], "Lower to ear height. Log both dumbbells together.", "1–2", "dbpress", 10],
        row: ["Barbell Row", ["Chest-Supported T-Bar Row", "Cable Seated Row"], "Hips back, back flat, no jerking.", "1", "row"],
        dbrow: ["Single-Arm DB Row", ["Cable Seated Row", "Chest-Supported Machine Row"], "Elbow toward your hip. Reps are for each arm.", "1", "dbrow"],
        down: ["Lat Pulldown", ["Pull-Up", "Neutral-Grip Lat Pulldown"], "Drive your elbows down to your sides.", "1", "pulldown"]
    };
    // The upper back work the spreadsheets leave up to you. Three days a week is plenty.
    var BACK = [["Chest-Supported T-Bar Row", ["Barbell Row", "Chest-Supported Machine Row"], "Chest stays on the pad."], ["Pull-Up", ["Lat Pulldown", "Chin-Up"], "Full hang, chest to the bar. Leave the weight blank if you don't add any."],
        ["Single-Arm DB Row", ["Cable Seated Row", "Machine Low Row"], "Elbow toward your hip. Reps are for each arm."], ["Lat Pulldown", ["Neutral-Grip Lat Pulldown", "Pull-Up"], "Drive your elbows down to your sides."]];
    var BIG = ["squat", "bench", "dead", "press", "rack"];   // trained heavier than the rest
    // Which lifts go on which day, for each number of days a week.
    var STRONG = {
        3: ["squat sumo incline", "bench press front", "dead close pause push"], 4: ["squat incline sumo", "bench front push", "dead close", "press pause"],
        5: ["squat push", "bench front", "dead close", "press pause", "incline sumo"], 6: ["squat close", "push sumo", "bench front", "incline pause", "dead", "press"]
    };
    var SIZE = {
        3: ["squat rdl dbbench", "bench press legpress", "rack incline hack dbpress"], 4: ["squat dbbench rdl", "bench legpress dbpress", "rack incline", "press hack"],
        5: ["squat dbpress", "bench legpress", "rack incline", "press hack", "dbbench rdl"], 6: ["squat incline", "dbpress rdl", "bench legpress", "dbbench hack", "rack", "press"]
    };
    // Linear Progression: lift, then how heavy it is that day.
    var LINE = {
        3: ["squat:87.5 push:87.5 dead:75 bench:75 down:75", "bench:87.5 front:82.5 press:75 row:75", "dead:87.5 close:82.5 squat:75 dbrow:75"],
        4: ["squat:87.5 bench:75 dead:75 dbrow:75", "bench:87.5 front:82.5 press:75", "dead:87.5 close:82.5 down:75", "push:87.5 squat:75 row:75"],
        5: ["squat:87.5 press:75 row:75", "bench:87.5 front:82.5", "dead:87.5 close:82.5 down:75", "push:87.5 squat:75", "bench:75 dead:75 dbrow:75"],
        6: ["squat:87.5 bench:75", "dead:75 down:75", "bench:87.5 front:82.5", "dead:87.5 press:75 dbrow:75", "squat:75 close:82.5", "push:87.5 row:75"]
    };
    // Percent of your training max by week. The lifts that aren't one of the big four are 10 points lighter for strength, 5 for size.
    var HEAVY = [70, 75, 80, 72.5, 77.5, 82.5, 60, 75, 80, 85, 77.5, 82.5, 87.5, 60, 80, 85, 90, 85, 90, 95, 60];
    var MEDIUM = [70, 72.5, 75, 72.5, 75, 77.5, 60, 72.5, 75, 77.5, 75, 77.5, 80, 60, 75, 77.5, 80, 77.5, 80, 82.5, 60];
    // What goes with each percent, from 50 up in steps of 2.5.
    function pick(list, pct) { return list[Math.round((pct - 50) / 2.5)]; }
    var REPS = [8, 8, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1], ALLOUT = [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 2, 1, 1, 1];
    var LEFT = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0, 0], CUT = [5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0, 0];
    var SIZEREPS = [20, 18, 17, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 2, 2, 1, 1], SIZEOUT = [25, 23, 21, 19, 18, 16, 15, 13, 12, 11, 10, 9, 8, 6, 5, 4, 3, 2, 2, 1, 1];
    function isLight(w) { return w % 7 === 0; }

    function base(m, heavy) {
        return { n: m[0], u: m[1], c: m[2], t: heavy ? 210 : 150, tt: heavy ? "3–4" : "2–3", max: m[4], step: m[5] || 5, s: [["warm", m[3] + (m[3] === "1" ? " set" : " sets")]] };
    }
    function many(ex, n, set) { for (var k = 0; k < n; k++) { ex.s.push(set(k)); } return ex; }
    function put(label, pct, aim) { return { pct: pct, rpe: aim }; }
    function set(reps, label, pct, aim) { return ["work", String(reps), label, undefined, undefined, put(label, pct, aim)]; }
    function lifting(kind, key, w) {
        var size = kind === "size", big = BIG.indexOf(key) >= 0, pct = (size ? MEDIUM : HEAVY)[w - 1] - (big ? 0 : size ? 5 : 10), ex = base(L[key], big), sets = size ? 4 : 5, share = pct + "% of max", r, aim;
        if (isLight(w)) {
            ex.c = "Lighter week. Easy sets, and stop there. " + ex.c;
            return kind === "count" ? many(ex, 6, function (k) { return set(5, share + (k > 3 ? ", optional" : ""), pct); }) : many(ex, sets, function () { return set(5, share, pct); });
        }
        if (kind === "count") {
            r = pick(REPS, pct); aim = pick(CUT, pct);
            ex.auto = { rule: "count", lo: 4, hi: 6, reps: r, aim: aim };
            ex.c = "Keep doing sets until one leaves you with " + (aim ? "only " + aim + (aim === 1 ? " rep" : " reps") : "nothing") + " in the tank. 4 to 6 sets is normal. Got more in you? Tap + Set. " + ex.c;
            return many(ex, 6, function (k) { return set(r, share + (k > 3 ? ", optional" : ""), pct, String(10 - aim)); });
        }
        if (kind === "rir") {
            r = pick(REPS, pct); aim = pick(LEFT, pct);
            ex.auto = { rule: "rir", sets: 5, reps: r, aim: aim };
            ex.c = "Rate your last set in the RPE box. RPE " + (10 - aim) + " is the target, and easier than that moves your weight up. " + ex.c;
            return many(ex, 5, function (k) { return set(r, k === 4 ? "Aim for RPE " + (10 - aim) : share, pct, k === 4 ? String(10 - aim) : ""); });
        }
        r = pick(size ? SIZEREPS : REPS, pct); aim = pick(size ? SIZEOUT : ALLOUT, pct);
        ex.auto = { rule: "fail", sets: sets, reps: r, aim: aim };
        ex.c = "Last set: as many good reps as you can, then type how many you got. Beat " + aim + " and your weight goes up. " + ex.c;
        return many(ex, sets, function (k) { return k === sets - 1 ? set(aim + "+", "As many as you can", pct) : set(r, share, pct); });
    }
    function lineLift(text) {
        var a = text.split(":"), pct = +a[1], ex = base(L[a[0]], pct > 80), r = { 87.5: 3, 82.5: 5, 75: 8 }[pct];
        ex.auto = { rule: "linear", sets: 3, reps: r, aim: 0 };
        ex.c = "Rate your last set in the RPE box: 9 means you had 1 more rep, 8 means 2. The more you had left, the more your weight goes up. " + ex.c;
        return many(ex, 3, function (k) { return set(r, k === 2 ? "Rate this one" : pct + "% of max", pct); });
    }
    function backLift(i, light) {
        var b = BACK[i], ex = { n: b[0], u: b[1], c: b[2], t: 120, tt: "1–2", s: [] };
        return many(ex, light ? 2 : 3, function () { return ["work", "8–12", light ? "RPE 6–7" : "RPE 8"]; });
    }

    // ---------- the Novice Hypertrophy lifts ----------
    var N = {
        dbbench: ["DB Bench Press", ["Machine Chest Press", "Bench Press"], "Deep stretch, then press up. Log both dumbbells together.", 1], tbar: ["T-Bar Row", ["Barbell Row", "Chest-Supported T-Bar Row"], "Squeeze your shoulder blades at the top.", 1],
        mpress: ["Machine Shoulder Press", ["Seated DB Shoulder Press", "Overhead Press"], "Back flat on the pad, no shrugging.", 1], under: ["Underhand Lat Pulldown", ["Lat Pulldown", "Chin-Up"], "Palms toward you, elbows close to your body.", 1],
        dbinc: ["Incline DB Press", ["Incline Machine Press", "Incline Barbell Bench Press"], "Bench at about 30 degrees.", 1], cable: ["Cable Seated Row", ["Chest-Supported Machine Row", "Single-Arm DB Row"], "Chest tall, pull to your belly button.", 1],
        preach: ["EZ-Bar Preacher Curl", ["Machine Preacher Curl", "DB Curl"], "Upper arms stay on the pad.", 0], skull: ["Skull Crusher", ["Rope Pushdown", "Overhead Cable Triceps Extension"], "Elbows still, lower just behind your head.", 0],
        squat: ["Squat", ["Hack Squat", "Goblet Squat"], "Brace hard and set the safeties.", 2], rdl: ["Barbell RDL", ["DB RDL", "45° Hyperextension"], "Push your hips back, flat back.", 1],
        legpress: ["Leg Press", ["Machine Squat", "Hack Squat"], "Don't let your lower back lift off the pad.", 1], ghr: ["Glute-Ham Raise", ["Lying Leg Curl", "45° Hyperextension"], "Slow on the way down. Leave the weight blank until you need more.", 0],
        split: ["Bulgarian Split Squat", ["DB Lunge", "Leg Extension"], "Let the front leg do the work. Reps are for each leg.", 0], toe: ["Leg Press Toe Press", ["Standing Calf Raise"], "Deep stretch every rep.", 0],
        rear: ["Bent-Over Reverse DB Flye", ["Reverse Pec Deck", "Face Pull"], "Arms wide, no swinging.", 0], seated: ["Seated DB Shoulder Press", ["Overhead Press", "Machine Shoulder Press"], "Lower to ear height.", 1],
        pullup: ["Neutral-Grip Pull-Up", ["Pull-Up", "Chin-Up"], "Palms facing each other. Leave the weight blank. Use a band if you can't get 5.", 0, 1], curl: ["Seated Leg Curl", ["Lying Leg Curl"], "Slow on the way back.", 0],
        calf: ["Seated Calf Raise", ["Standing Calf Raise"], "Pause at the bottom, then all the way up.", 0], shrug: ["Barbell Shrug", ["DB Shrug", "Machine Shrug"], "Straight up and down. A trap bar is great for these.", 0],
        flye: ["DB Flye", ["Pec Deck", "Mid Cable Fly"], "Soft elbows, wide arc.", 0], side: ["DB Lateral Raise", ["Cable Lateral Raise", "Machine Lateral Raise"], "Lead with your elbows.", 0]
    };
    var NOV = {
        3: ["dbbench tbar mpress under dbinc cable preach skull", "squat rdl legpress ghr split toe rear", "seated pullup curl calf shrug flye side"],
        4: ["dbbench tbar mpress under preach skull", "squat ghr split toe rear", "seated pullup dbinc cable shrug flye", "rdl legpress curl calf side"],
        5: ["dbbench tbar mpress under", "squat ghr split toe", "seated pullup dbinc cable", "rdl legpress curl calf", "preach skull rear shrug flye side"]
    };
    var NOVDAYS = { 3: ["Upper body", "Lower body", "Shoulders, back and extras"], 4: ["Upper body 1", "Lower body 1", "Upper body 2", "Lower body 2"], 5: ["Upper body 1", "Lower body 1", "Upper body 2", "Lower body 2", "Arms and extras"] };
    function noviceLift(key) {
        var m = N[key], small = !m[3] && key !== "pullup" && key !== "split" && key !== "ghr";
        return { n: m[0], u: m[1], c: m[2], t: small ? 90 : 150, tt: small ? "1–2" : "2–3", ladder: { body: !!m[4], warm: m[3] }, s: [] };
    }

    // ---------- the programs ----------
    var SAY = { squat: "Squat", bench: "Bench", dead: "Deadlift", press: "Press", front: "Front squat", pause: "Pause squat", close: "Close-grip bench", incline: "Incline", sumo: "Sumo deadlift", push: "Push press", rack: "Rack pull", legpress: "Leg press", hack: "Hack squat", dbbench: "DB bench", rdl: "Romanian deadlift", dbpress: "DB press", row: "Row", dbrow: "Row", down: "Pulldown" };
    function dayName(keys) { var n = keys.slice(0, 2).map(function (k) { return SAY[k]; }); return n[0] + (n[1] ? " and " + n[1].charAt(0).toLowerCase() + n[1].slice(1) : "").replace("dB ", "DB "); }
    // A rough starting max for a lift you've never tested, as a share of one of the main four. Set low on purpose, since the program corrects it.
    var GUESS = { front: ["squat", 0.8], pause: ["squat", 0.85], close: ["bench", 0.85], incline: ["bench", 0.75], sumo: ["deadlift", 0.85], push: ["press", 1.1], rack: ["deadlift", 1], legpress: ["squat", 1.2], hack: ["squat", 0.8], dbbench: ["bench", 0.75], rdl: ["deadlift", 0.75], dbpress: ["press", 0.8], row: ["bench", 0.7], dbrow: ["bench", 0.35], pulldown: ["bench", 0.75] };
    var EASIER = "Same sets with lighter weights, so you can recover.";
    function blocks(days, last) {
        return [{ n: "Weeks 1 to 6: block 1", from: 1, to: 6, days: days, note: "The lightest block, with the most reps. It climbs for 3 weeks, drops back a little, then climbs higher." }, { n: "Week 7: lighter", from: 7, to: 7, days: days, note: EASIER },
            { n: "Weeks 8 to 13: block 2", from: 8, to: 13, days: days, note: "Heavier, with fewer reps." }, { n: "Week 14: lighter", from: 14, to: 14, days: days, note: EASIER },
            { n: "Weeks 15 to 20: block 3", from: 15, to: 20, days: days, note: last }, { n: "Week 21: lighter", from: 21, to: 21, days: days, note: EASIER }];
    }
    var STRENGTHEND = "The heaviest block. If you wear down easily, add a light week after week 17. If week 20's weight looks too heavy, just work up to one you know you'll make.";
    var MAXTIPS = ["Enter a rough max for each lift before week 1. Too low is better than too high.", "Don't change them after you start. The app moves each lift's weight for you, and it settles in after 3 or 4 weeks.", "Finished? Put in your new maxes, restart the program and run it again."];
    var EXTRAS = ["The spreadsheets plan the main lifts and leave the rest to you. The app adds one upper back exercise, up to 4 days a week.", "Want arms, abs or glutes? Tap Add an exercise at the bottom of a workout. Keep it to a few, for what this program doesn't cover.", "If you swap one of the main lifts, its weight won't adjust by itself."];
    var SINGLE = "Optional: work up to one heavy single at about RPE 8 before your sets, and log it as a warm-up. The author says people who do this tend to get better results.";
    var SHORT = "Short on time? Skipping sets won't lower your weights. Missing reps will.";
    var FAMILY = [
        { id: "fail", n: "SBS Strength to Failure", say: "Getting stronger", kind: "fail", plan: STRONG, about: "Squat, bench, deadlift and overhead press get heavier over 21 weeks, plus a lighter version of each. Your last set goes all out, and how it goes decides next week's weight.",
            how: ["Do 4 normal sets. On the 5th, get as many good reps as you can and type in the number.", "Beat the target and that lift goes up 0.5% to 3%. Hit it and nothing changes. Miss it and it comes down 2% or 5%.", "All out means you couldn't do another good rep. You don't have to actually fail one.", SHORT, SINGLE] },
        { id: "size", n: "SBS Hypertrophy", say: "Getting bigger", kind: "size", plan: SIZE, about: "The same idea with lighter weights, more reps and more joint-friendly lifts, for size. It never goes past 82.5% of your max.",
            how: ["Do 3 normal sets. On the 4th, get as many good reps as you can and type in the number.", "Beat the target and that lift goes up 0.5% to 3%. Miss it and it comes down 2% or 5%.", "It's a tough program. If you're not used to high reps, start your maxes at 85% to 90% of your real ones.", SHORT, SINGLE] },
        { id: "rir", n: "SBS Strength by Effort", say: "Strength without going to failure", kind: "rir", plan: STRONG, about: "The same lifts and weeks as Strength to Failure, but no all-out sets. You rate how hard the last set was, and that decides next week's weight.",
            how: ["Do 5 sets, then rate the last one in the RPE box. RPE 8 means you had 2 more reps.", "Easier than the target and that lift goes up 0.5% to 3%. Harder and it comes down 2%. Miss reps and it comes down 2% or 5%.", "Be honest. If you always enter the target, your weights never move.", SHORT, SINGLE] },
        { id: "count", n: "SBS Strength by Sets", say: "Strength with more sets and practice", kind: "count", plan: STRONG, about: "The original version. You keep doing sets until they reach a certain effort, and how many you get decides next week's weight.",
            how: ["Do sets with the listed reps until one reaches the RPE shown, then stop.", "4 to 6 sets keeps your weight the same. 7 or more moves it up 2%, and 3 or fewer brings it down 5%.", "Rate each set in the RPE box, so the app knows why you stopped. Rest 2 to 3 minutes. Much longer makes the count too high.", "Still easy after 6 sets? Rest less. Don't go past about 12.", SINGLE] },
        { id: "line", n: "SBS Linear Progression", say: "New lifters who want strength", kind: "line", plan: LINE, about: "For newer lifters, or coming back after a long break. The same sets and reps every week, with more weight nearly every time.",
            how: ["Do 3 sets, then rate the last one in the RPE box.", "1 rep left moves that lift up 1%, 2 left 3%, and 3 or more 5%. Nothing left keeps it the same.", "Miss reps and it comes down 2% or 5%.", "When most lifts stop going up, you've outgrown it. Move on to one of the strength programs."] },
        { id: "novice", n: "SBS Novice Hypertrophy", say: "New lifters who want size", kind: "novice", plan: NOV, about: "For newer lifters who want size. Every exercise goes from 3 sets of 8 up to 5 sets of 12 with the same weight, then you add weight and start over.",
            how: ["Get all your sets and reps, and next week adds a set. After 5 sets, it goes back to 3 with 2 more reps each.", "After 5 sets of 12, the weight goes up about 10% and you're back to 3 sets of 8.", "Miss any reps and you repeat the same workout next week.", "Pull-ups add 1 rep at a time instead of weight.", "Pick a first weight you could do for about 11 or 12 reps. The spreadsheet runs for a year. This is the first 27 weeks, and you can restart with your new weights."] }
    ];
    function build(f, n) {
        var novice = f.kind === "novice", line = f.kind === "line", weeks = novice ? 27 : 21, days = {}, list = [], maxes = [];
        f.plan[n].forEach(function (text, i) {
            var id = "d" + (i + 1), keys = text.split(" "), names = keys.map(function (k) { return k.split(":")[0]; });
            list.push(id);
            names.forEach(function (k) { if (!novice && maxes.indexOf(L[k][4]) < 0) { maxes.push(L[k][4]); } });
            if (novice) { days[id] = { n: NOVDAYS[n][i], live: true, ex: keys.map(noviceLift) }; return; }
            if (line) { days[id] = { n: dayName(names), ex: keys.map(lineLift) }; return; }
            for (var w = 1; w <= weeks; w++) {
                var ex = keys.map(function (k) { return lifting(f.kind, k, w); });
                if (n < 5 || i % 2 === 0) { ex.push(backLift(n < 5 ? i : i / 2, isLight(w))); }
                days[id + "-" + w] = { n: dayName(names), ex: ex };
            }
        });
        var order = ["squat", "bench", "deadlift", "press"]; maxes = order.concat(maxes.filter(function (k) { return order.indexOf(k) < 0; }));
        return {
            id: "sbs" + f.id + n, n: f.n + ", " + n + " days", sub: weeks + " weeks, " + n + " days a week", by: "Greg Nuckols of Stronger By Science", about: f.about, nomix: true, days: days, max: novice ? null : maxes, guess: novice ? null : GUESS,
            maxnote: "The most you can lift once, in pounds. Rough is fine. Set them before week 1, then leave them alone, because the app adjusts your weights as you go.",
            group: { id: "sbs", key: f.id, n: f.n, say: f.say, days: n, all: Object.keys(f.plan).map(Number), sub: weeks + " weeks, 3 to " + (novice ? 5 : 6) + " days a week" },
            phases: novice ? [1, 10, 19].map(function (a, i) { return { n: "Weeks " + a + " to " + (a + 8) + ": round " + (i + 1), from: a, to: a + 8, days: list, note: i ? "Heavier, if you got every rep last round. Otherwise you pick up where you left off." : "Same weight all round. Sets and reps go up as you hit them." }; })
                : line ? [{ n: "Weeks 1 to 21", from: 1, to: 21, days: list, note: "The sets and reps stay the same. The weight does the climbing." }] : blocks(list, f.kind === "size" ? "The heaviest block, but still sets of 5 or more." : STRENGTHEND),
            warmFor: "5 to 10 min", warm: ["5 to 10 minutes of easy cardio", "Lower body lifts: leg swings and a few slow bodyweight squats", "Upper body lifts: arm circles and band pull-aparts"],
            guide: [["How your weights move", f.how]].concat(novice ? [["Extras", ["Want something else in there? Tap Add an exercise at the bottom of a workout.", "Swap anything you don't like for a similar exercise, then stick with it for the round."]]] : [["Your maxes", MAXTIPS], ["The rest of your workout", line ? EXTRAS.slice(1) : EXTRAS]], [["Pick a number of days", ["More days means shorter workouts, not more work. The main lifts and sets are the same.", "Leave a rest day after your hardest workouts if you can.", "Each version keeps its own log, so switching days starts from week 1."]]]),
            note: "Follows Greg Nuckols' spreadsheets, where every week's weights and rep targets come from. The warm-ups, rest times" + (novice || line ? "" : ", upper back work") + " and swaps are the app's."
        };
    }
    window.SBS = { RULES: RULES, climb: climb, FAMILY: FAMILY };
    if (window.PLANS) { FAMILY.forEach(function (f) { Object.keys(f.plan).forEach(function (n) { window.PLANS.push(build(f, +n)); }); }); }
})();
