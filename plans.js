/* Programs with a set schedule, besides Ultimate PPL. Add one here and it gets a tile, week pages and workouts.
   Exercises, sets and reps follow the program. The form cues are written for this app, not copied from it.

   days:   the workouts. t is the usual rest in seconds, c a short cue, u swaps.
     s     the sets: [ kind, reps, label, rest seconds ]
           warm = warm-up, work = main set, back = lighter back-off set,
           drop = drop set, pause = rest-pause set, cluster = one set split up by 10-second rests,
           myo = 2 reps at a time with 5-second rests, partial = short reps in the stretched half,
           hold = stretch hold (seconds instead of reps)
           A label like "RPE 9" sets the effort target. A fifth value is the share of weight kept on a drop set (0.8).
           Rest is optional: it defaults to the exercise's, and to none right before a drop set.
     with  the exercise it's paired with. "first" means go straight to that one, "second" means rest after it.
     tt    rest as the program words it ("1–2"), when that's a range
     p     tempo: seconds to lower, pause, lift and squeeze
     up    true when the weight climbs from set to set
     max   which one-rep max a set like "75% of max" goes by (see MAXES in data.js)
     v     the program's own video, when it isn't the library's
   phases: which weeks do which days, a note, and that stretch's cardio: [ what, sessions a week ]
   guide:  short how-it-works topics. warm: the general warm-up, and warmFor how long it takes. ramp: its own warm-up (see warmups in lift.js).
   Never reuse or renumber an id, week, day or exercise position once someone has logged with it. */
(function () {
    "use strict";
    // ---------- The Min-Max Program ----------
    // Its weeks share the same exercises and only change effort and last-set techniques, so each day is written once.
    // [ name, swaps, reps, warm-up sets, rest, reps left per set in weeks 1 and 7, reps left in the other weeks,
    //   last-set technique in weeks 8 to 12, cue ]
    var SAFE = "Stop when you're sure there isn't another rep. Don't test it. ";
    var MM = {
        u1: ["Upper 1", [
            ["Incline Barbell Bench Press", ["Incline Smith Machine Press", "Incline DB Press"], "6–8", "2–4", "3–5", [2, 1], [1, 0], "", SAFE + "Bench at 30 or 45 degrees. Pause for a second at the bottom without relaxing."],
            ["Pec Deck", ["DB Flye", "Mid Cable Fly"], "6–8", "1–2", "1–2", [1, 0], [0, 0], "drops", "Pause for a second in the stretch and keep the tension on your chest."],
            ["Incline DB Y-Raise", ["Cable Y-Raise", "Machine Lateral Raise"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "", "Back against a 30-degree bench. Raise your arms up and out into a Y."],
            ["Pull-Up", ["Lat Pulldown", "1-Arm Cable Pulldown"], "6–8", "1–2", "2–3", [2, 1], [1, 0], "partials", "Wide grip, full range, slow on the way down."],
            ["Kelso Shrug", ["Seated Cable Kelso Shrug", "Incline DB Kelso Shrug"], "6–8", "1–2", "2–3", [2, 1], [1, 0], "", "Squeeze your shoulder blades together for a second, then let them spread slowly."],
            ["EZ-Bar Preacher Curl", ["Machine Preacher Curl", "DB Preacher Curl"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "myo", "Upper arms stay glued to the pad. No jerking."],
            ["Triceps Pressdown", ["Close-Grip Bench Press", "Smith Machine JM Press"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "myo", "Rope or bar, whichever feels better."],
            ["Dragon Flag", ["Bent-Knee Dragon Flag", "Lying Leg Raise"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "", "Keep your body stiff the whole way. Leave weight blank."]
        ]],
        l1: ["Lower 1", [
            ["Lying Leg Curl", ["Seated Leg Curl", "Nordic Ham Curl"], "6–8", "1–2", "1–2", [1, 0], [0, 0], "partials", "Set it for the biggest stretch you can get. Keep your hips down."],
            ["Squat", ["Front Squat", "Hack Squat", "Machine Squat", "Smith Machine Squat"], "6–8", "2–4", "3–5", [3, 2], [1, 0], "", SAFE + "Any squat you like, but stick with the same one."],
            ["Smith Machine Lunge", ["DB Lunge", "Barbell Lunge"], "6–8", "2–4", "2–4", [1], [0], "", SAFE + "Let the front leg do the work."],
            ["Leg Extension", ["Reverse Nordic", "Sissy Squat"], "6–8", "1–2", "1–2", [1, 0], [0, 0], "partials", "Seat back as far as is comfortable. Pull yourself down into it with the handles."],
            ["Machine Hip Abduction", ["Cable Hip Abduction", "Standing Plate Abduction"], "6–8", "0–1", "1–2", [0], [0], "", "Foam pads outside your knees give you more range, if you have them."],
            ["Standing Calf Raise", ["Leg Press Toe Press", "Donkey Calf Raise"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "partials", "Pause 1 to 2 seconds at the bottom, then roll up over the balls of your feet."]
        ]],
        u2: ["Upper 2", [
            ["Close-Grip Lat Pulldown", ["Close-Grip Pull-Up", "1-Arm Cable Pulldown"], "8–10", "2–3", "2–3", [2, 1], [1, 0], "partials", "Lean back slightly. Drive your elbows down and pinch your shoulder blades."],
            ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Incline Chest-Supported DB Row"], "8–10", "2–3", "2–3", [2, 1], [1, 0], "drops", "Elbows out about 45 degrees. Squeeze hard at the top."],
            ["Machine Shrug", ["Barbell Shrug", "Cable Shrug-In"], "6–8", "1–2", "1–2", [1], [0], "", "Shrug toward your ears. Straps help."],
            ["Machine Chest Press", ["Smith Machine Bench Press", "DB Bench Press"], "8–10", "2–4", "3–5", [2, 1], [1, 0], "hold", "Pause for a second at the bottom of each rep, still tight."],
            ["High-Cable Lateral Raise", ["DB Lateral Raise", "Machine Lateral Raise"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "", "Cable at hip height. Let your hand cross your body a little for the stretch."],
            ["1-Arm Reverse Pec Deck", ["Lying Reverse DB Flye", "Reverse Cable Flye"], "8–10", "0–1", "1–2", [0], [0], "", "Sweep your arm in the widest arc you can."],
            ["Cable Crunch", ["Plate-Weighted Crunch", "Machine Crunch"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "", "Curl your spine as you crunch. Pull with your abs, not your arms."]
        ]],
        l2: ["Lower 2", [
            ["Leg Extension", ["Reverse Nordic", "Sissy Squat"], "8–10", "1–2", "1–2", [1, 0], [0, 0], "partials", "Seat back as far as is comfortable. Pull yourself down into it with the handles."],
            ["Barbell RDL", ["DB RDL", "Seated Cable Deadlift"], "6–8", "2–3", "2–3", [3, 2], [2, 1], "", "Hips straight back, bar over mid-foot, back flat. Go for a deep stretch."],
            ["Machine Hip Thrust", ["Barbell Hip Thrust", "45° Hyperextension"], "6–8", "2–4", "2–3", [2, 1], [1, 0], "", "Squeeze your glutes at the top and lower with control."],
            ["Leg Press", ["Smith Machine Squat", "Squat"], "6–8", "2–4", "2–3", [1], [0], "", SAFE + "Feet low for more quads. Go deep without your lower back rounding."],
            ["Standing Calf Raise", ["Leg Press Toe Press", "Donkey Calf Raise"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "partials", "Pause 1 to 2 seconds at the bottom, then roll up over the balls of your feet."]
        ]],
        ad: ["Arms and delts", [
            ["Bayesian Curl", ["Incline DB Curl", "DB Curl"], "6–8", "0–1", "1–2", [1, 0], [0, 0], "", "Slow down into the stretch. Lean forward a little if the cable hits your wrist."],
            ["Overhead Cable Triceps Extension", ["Overhead DB Triceps Extension", "Skull Crusher"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "", "Lower slowly and feel the stretch."],
            ["Modified Zottman Curl", ["Hammer Curl", "Preacher Hammer Curl"], "8–10", "0–1", "1–2", [0], [0], "", "Hammer grip up, palms up on the way down."],
            ["Single-Arm Cable Kickback", ["Seated Dip Machine", "Close-Grip Dip"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "drops", "Keep your upper arm behind your body."],
            ["DB Wrist Curl", ["Cable Wrist Curl"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "", "Smooth and controlled."],
            ["DB Wrist Extension", ["Cable Wrist Extension"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "", "Smooth and controlled."],
            ["Alternating DB Curl", ["Barbell Curl", "EZ-Bar Curl"], "6–8", "0–1", "1–2", [0], [0], "drops", "Slow reps, no swinging."],
            ["Machine Lateral Raise", ["High-Cable Lateral Raise", "DB Lateral Raise"], "8–10", "0–1", "1–2", [1, 0], [0, 0], "myo", "Move the weight with your side delts, not your traps."],
            ["Dead Hang", [], "Max seconds", "", "1–2", ["", ""], ["", ""], "", "Optional. Put your seconds in the Reps box and try for a few more each week."]
        ]]
    };
    var REST = { "1–2": 120, "2": 120, "2–3": 180, "2–4": 180, "3": 180, "3–4": 240, "3–5": 240 };
    var LAST = { drops: [["drop", "", "", undefined, 0.75], ["drop", "", "", undefined, 0.75]], partials: [["partial"]], myo: [["myo"]], hold: [["hold", "30s hold", "At the bottom", 30]] };
    function minmax(kind) {   // easy (weeks 1 and 7), hard (2 to 6) or extra (8 to 12)
        var out = {};
        Object.keys(MM).forEach(function (k) {
            out[k + kind] = { n: MM[k][0], ex: MM[k][1].map(function (x) {
                var sets = (x[3] ? [["warm", x[3] + " sets"]] : []).concat((kind === "easy" ? x[5] : x[6]).map(function (left) { return ["work", x[2], left === "" ? "To your limit" : "RPE " + (10 - left)]; }));
                return { n: x[0], u: x[1], t: REST[x[4]], tt: x[4], c: x[8], s: kind === "extra" && x[7] ? sets.concat(LAST[x[7]]) : sets };
            }) };
        });
        return out;
    }
    // ---------- 10 Week Men's Program ----------
    // Four workouts that keep their exercises for all 10 weeks. Weights climb from set to set.
    // [ name, its video, swaps, warm-up sets, big lift?, tempo, strength: [ sets, reps, rest ], growth: [ sets, reps, rest ], cue,
    //   { x: extra in weeks 8 to 10, g: extra in weeks 6 and 7 too, h: hammer curls after every growth set, w: superset, p: growth tempo, r: rest in weeks 8 to 10 } ]
    var M10 = {
        u: ["Upper", [
            ["DB Bench Press", "https://youtube.com/shorts/Y53Y3VsDQlg", ["Bench Press", "Machine Chest Press"], "2–3", 1, "3-1-1-0", [4, "3–5", "3–5"], [4, "6–8", "3–4"], "Upper back pressed into the bench, feet planted. Tuck your elbows to about 45 degrees."],
            ["Upper-Chest Cable Press", "", ["Press-Around", "Incline Machine Press"], "0–1", 1, "2-0-1-1", [3, "8–10", "3"], [3, "8–10", "3"], "Sit on an upright bench if you can. Cables low, pressing up and in toward your collarbones."],
            ["Chest-Supported T-Bar Row", "https://youtu.be/TIrBwavxujg", ["Cable Seated Row", "Incline Chest-Supported DB Row"], "1–2", 1, "2-0-1-1", [4, "3–5", "3–5"], [4, "6–8", "3–4"], "Chest stays on the pad. Elbows out about 45 degrees, then squeeze your traps.", { x: "drop" }],
            ["Hand-Height Cable Lateral Raise", "", ["Lying Incline DB Lateral Raise", "Lean-In Constant Tension DB Lateral Raise"], "0–1", 0, "2-0-1-1", [4, "8–12", "2–3"], [4, "8–12", "2–3"], "Cables at hand height, crossed behind you. Reach out wide as you raise, a little in front of your body.", { x: "low" }],
            ["Rope Pushdown", "https://youtu.be/OsNIVItCY3U", ["Cross-Cable Triceps Extension", "Band Pushdown"], "0–1", 0, "1-0-1-2", [3, "8–10", "2"], [3, "8–10", "2–3"], "Use a long rope, or two short ones. Upper arms still, elbows locked out for the squeeze.", { r: "2" }],
            ["Seated DB Curl", "", ["Cable Curl", "Machine Preacher Curl"], "0–1", 0, "2-0-1-0", [3, "8–10", "2–3"], [2, "8–10", "3"], "Palms up, back upright, upper arms still. Don't rest at the bottom.", { h: 1 }]
        ]],
        l: ["Lower", [
            ["Leg Press Toe Press", "https://youtu.be/IVi-hdR2xFA", ["Standing Calf Raise"], "2–3", 0, "3-2-1-2", [4, "6–10", "2–3"], [4, "8–12", "2–3"], "Leg press or standing, your pick. Toes straight ahead, deep stretch, no bouncing."],
            ["Hack Squat", "https://youtu.be/P7ju47Pa0sA", ["Pendulum Squat", "Heels-Elevated Squat", "Squat", "Leg Press", "Bulgarian Split Squat"], "2–3", 1, "3-1-1-0", [4, "3–5", "3–5"], [4, "6–8", "3–4"], "Set the safety stops. Feet as low as you can with your heels down and your hips on the pad."],
            ["Leg Press", "https://youtu.be/hfqFmhrhY08", ["Bulgarian Split Squat", "DB Lunge", "Smith Machine Lunge"], "0–1", 1, "3-0-1-0", [3, "6–8", "3–5"], [3, "8–10", "3"], "Set the safety stops. Feet low to middle, just past hip width. Don't let your lower back lift off the seat."],
            ["Leg Extension", "https://youtu.be/nNLoDgkFruE", ["Banded Leg Extension", "Cable Leg Extension"], "0–1", 0, "1-0-1-2", [3, "8–10", "2–3"], [3, "8–10", "2–3"], "Line your knees up with the machine's pivot. Pull yourself down into the seat.", { x: "drop" }]
        ]],
        c: ["Chest and back", [
            ["Incline DB Press", "https://youtu.be/fNXKYjHkm5A", ["Upper-Chest Cable Press", "Incline Machine Press"], "2–3", 1, "3-1-1-0", [4, "4–7", "3–5"], [4, "6–10", "3–4"], "Bench at 45 degrees, elbows at 45, back flat. Put plates under your feet if the floor is too far."],
            ["Mid-Chest Cable Press", "", ["Pec Deck", "Machine Chest Press", "Mid Cable Fly"], "0–1", 1, "2-0-1-1", [3, "8–10", "3"], [3, "8–10", "3"], "Sit on an upright bench if you can. Press toward the middle of your chest, cables in line with your forearms.", { x: "partial" }],
            ["Close-Grip Seated Cable Row", "https://youtu.be/dKE5s7Nb32U", ["Machine Low Row", "Kneeling 1-Arm Cable Row"], "1–2", 1, "2-0-1-0", [3, "4–7", "3–4"], [3, "8–10", "3"], "Palms facing, arms tight to your sides. Lean in so your arms start at shoulder height, then drive down and back."],
            ["Neutral-Grip Lat Pulldown", "https://youtu.be/ErmprYHm2rY", ["1-Arm Half Kneeling Lat Pulldown", "Machine Pulldown"], "0–1", 1, "3-0-1-0", [3, "6–8", "3"], [3, "8–12", "2–3"], "Hands about as wide as your torso. Lean back slightly and drive your elbows down and back.", { x: "partial" }],
            ["Wide-Grip Machine Row", "https://youtu.be/rNPcsjohr4U", ["Wide-Grip T-Bar Row", "Chest-Supported Machine Row"], "0–1", 1, "2-0-1-0", [2, "6–8", "3"], [2, "8–12", "2–3"], "Chest on the pad, palms down, elbows wide. Finish by squeezing your traps.", { g: "drop", x: "drop" }]
        ]],
        a: ["Arms and lower", [
            ["Chest-Supported DB Y-Raise", "", ["Cable Y-Raise"], "0–1", 0, "1-0-1-1", [2, "8–12", "10–15 sec"], [2, "8–12", "10–15 sec"], "Chest on a 30-degree bench, palms down. Raise up and out into a Y.", { w: ["first", "Chest-Supported DB Lateral Raise"] }],
            ["Chest-Supported DB Lateral Raise", "", ["Cable Lateral Raise"], "", 0, "1-0-1-0", [2, "8–10", "3"], [2, "8–10", "2–3"], "Same dumbbells. Bench at 70 to 80 degrees. You won't get as high as on the Y-raise, and that's fine.", { w: ["second", "Chest-Supported DB Y-Raise"] }],
            ["Rope Pushdown", "https://youtu.be/OsNIVItCY3U", ["Cross-Cable Triceps Extension", "Band Pushdown"], "0–1", 0, "1-0-1-2", [3, "8–10", "2"], [3, "8–10", "2"], "Use a long rope, or two short ones. Upper arms still, elbows locked out for the squeeze."],
            ["Bayesian Curl", "https://youtu.be/ZHhd2EADG4M", ["DB Curl", "EZ-Bar Curl"], "0–1", 0, "2-0-1-1", [3, "8–10", "2"], [3, "8–10", "2"], "Face away, cables a little below hand height. Upper arms stay still."],
            ["Seated Leg Curl", "https://youtu.be/DZr3uC9veOE", ["Lying Leg Curl", "DB Hamstring Curl"], "0–1", 0, "2-0-1-1", [2, "8–10", "2–3"], [2, "8–10", "2–3"], "Lock yourself into the seat. Squeeze hard, then lower slowly. Don't kick out of the start."],
            ["Barbell RDL", "https://youtu.be/DpPHUxlZUZw", ["DB RDL", "Trap Bar RDL", "Good Morning"], "1–2", 1, "3-2-1-0", [3, "4–7", "3–5"], [3, "6–10", "3–4"], "Knees almost straight, back flat. Push your hips back, and stop when they can't go any further.", { p: "3-1-1-0" }]
        ]]
    };
    function men10() {
        var out = {};
        Object.keys(M10).forEach(function (k) {
            ["s", "e", "g", "x"].forEach(function (f) {   // strength, week 5, weeks 6 and 7, weeks 8 to 10
                out[k + f] = { n: M10[k][0], ex: M10[k][1].map(function (x) {
                    var o = x[9] || {}, grow = f !== "s", plan = grow ? x[7] : x[6], tt = f === "x" && o.r || plan[2], secs = /sec/.test(tt) ? 15 : REST[tt], s = [], i;
                    var goal = f === "s" ? (x[4] ? "RPE 7–8" : "RPE 8–9.5") : f === "e" ? "RPE 8–9.5" : "RPE 9–10", extra = f === "x" ? o.x : f === "g" ? o.g : "", rest = secs === 15 ? 15 : undefined;
                    if (x[3]) { s.push(["warm", x[3] + " sets"]); }
                    for (i = 1; i <= plan[0]; i++) {
                        s.push(grow && i === plan[0] ? ["back", f === "e" ? plan[1] : "To failure", "10–20% off", rest, 0.85] : ["work", plan[1], goal, rest]);
                        if (grow && o.h) { s.push(["drop", f === "e" ? "Near failure" : "To failure", "Hammer curls", undefined, 1]); }
                    }
                    if (extra === "low") { s.push(["drop", "", "Cables at the bottom", undefined, 1]); }
                    if (extra === "drop") { s.push(["drop", "", "", undefined, 0.75]); }
                    if (extra === "partial") { s.push(["partial", "", "Down to ¼ reps"]); }
                    var ex = { n: x[0], v: x[1], u: x[2], t: secs, tt: tt, p: grow && o.p || x[5], c: x[8], s: s, up: s.filter(function (r) { return r[0] === "work"; }).length > 1 };
                    if (o.w) { ex["with"] = o.w; }
                    return ex;
                }) };
            });
        });
        return out;
    }
    function all() { var out = {}; ["easy", "hard", "extra"].forEach(function (k) { var d = minmax(k); Object.keys(d).forEach(function (n) { out[n] = d[n]; }); }); return out; }
    function week(kind) { return Object.keys(MM).map(function (k) { return k + kind; }); }

window.PLANS = [
    {
        id: "minmax", n: "The Min-Max Program", sub: "12 weeks, 5 short, hard workouts a week",
        by: "Jeff Nippard", about: "Only 1 or 2 sets per exercise, but nearly all of them to failure. Workouts take about 45 minutes. It's built for holding on to muscle while losing fat, or for when you're short on time.",
        note: "The book uses reps in reserve. This app shows the same targets as RPE: RPE 10 means none left, RPE 9 means one left, RPE 8 means two.",
        days: all(), ramp: 4,
        warmFor: "5 to 10 min", warm: ["5 to 10 minutes of light cardio", "Optional, 10 each side: arm swings, arm circles, and leg swings front to back and side to side", "Optional: cable external rotations, 15 each side"],
        phases: [
            { n: "Week 1: ease in", from: 1, to: 1, days: week("easy"), note: "Most sets stop 1 or 2 reps short of failure." },
            { n: "Weeks 2 to 6", from: 2, to: 6, days: week("hard"), note: "Most sets go to failure, or one rep short." },
            { n: "Week 7: easier week", from: 7, to: 7, days: week("easy"), note: "Same as week 1, so you recover." },
            { n: "Weeks 8 to 12", from: 8, to: 12, days: week("extra"), note: "Same workouts, plus something extra after the last set of some exercises." }
        ],
        guide: [
            ["Your week", ["Upper, lower, rest, upper, lower, arms and delts, rest.", "Only training 3 days? Do the workouts in order and let them run into the next week. Don't skip any.", "After week 12 you can start again from week 1."]],
            ["Every set counts", ["With 1 or 2 sets, stopping early wastes the set. It takes a few weeks to get good at judging how many reps you have left.", "RPE 10 means you tried another rep and couldn't finish it.", "Except on incline barbell press, squat, leg press and lunges. There, stop when you're sure you have none left. Use safeties or a spotter."]],
            ["The extras in weeks 8 to 12", ["Drop sets (D): take off about 25%, go to failure, then do it once more.", "Partial reps (P): when you can't do full reps, keep going in the stretched half.", "Myo-reps (M): rest 5 seconds, do 2 reps, and repeat until you can't get 2. Log the total.", "Hold (H): stay at the bottom of the press for 30 seconds."]],
            ["When to add weight", ["Go up when every set reaches the top of the rep range.", "If the next weight would drop you below the range, stay where you are and add a rep or two first."]],
            ["Rest, soreness and swaps", ["Rest until you feel ready. The timer is only a guide.", "Try the main exercise first. Swap it if you feel it in your joints instead of the muscle.", "You don't have to be sore for it to work. If you're very sore, warm up longer or go lighter."]],
            ["Eating and cardio", ["Cut calories from food first, not by adding cardio.", "If you like cardio, 20 to 30 easy minutes, 3 to 6 times a week is fine. Keep hard sessions to two at most.", "Want to gain size and have more time? A program with more sets, like Ultimate PPL, may get you there faster.", "Pick the Min-Max guide on the Nutrition page to get your numbers."]]
        ]
    },
    {
        id: "men10", n: "10 Week Men's Program", sub: "4 weeks of strength, then 6 of growth",
        by: "JPG Coaching and Fit With Bren", about: "Four workouts a week. The first 4 weeks build strength with heavy, low-rep sets. The last 6 use that strength to build muscle, going close to failure.",
        note: "The program doesn't say how to split the 6 growth weeks between its two phases, so this uses 3 and 3. Its later weeks don't list an RPE, so RPE 9 to 10 is the app's reading of \"close to failure\". The number of warm-up sets for each exercise is a suggestion too.",
        days: men10(), ramp: 12,
        warm: ["If you've been sitting most of the day, walk easily for 10 minutes first.", "Make your first warm-up set light: 10 to 15 slow reps, with a 1-second pause in the stretch and at the squeeze.", "Get the next one close to your first real set. Rest about a minute between warm-ups, and 2 minutes before you start.", "Later in the workout you'll already be warm, so one lighter set or none is enough."],
        phases: [
            { n: "Weeks 1 to 4: strength", from: 1, to: 4, days: ["us", "ls", "cs", "as"], note: "Use week 1 to learn the exercises. Add weight each set, so your last set is the heaviest. Don't train to failure yet." },
            { n: "Week 5: ease into growth", from: 5, to: 5, days: ["ue", "le", "ce", "ae"], note: "Your second-to-last set is now the heaviest. Drop 10 to 20% for the last one. Still no failure this week." },
            { n: "Weeks 6 and 7: growth", from: 6, to: 7, days: ["ug", "lg", "cg", "ag"], note: "Take the lighter last set to failure, with good form." },
            { n: "Weeks 8 to 10: growth, harder", from: 8, to: 10, days: ["ux", "lx", "cx", "ax"], note: "Same workouts, with drop sets and partial reps added to some last sets." }
        ],
        guide: [
            ["Your week", ["Upper, lower, rest, chest and back, arms and lower, rest, rest.", "Too sore to train well? Take an extra rest day, then carry on in the same order. Don't shuffle the days."]],
            ["How the sets climb", ["Strength weeks: start at the top of the rep range and add weight each set. The last set is the heaviest, with the fewest reps.", "Growth weeks: build up to your second-to-last set. Then take off 10 to 20% and go to failure.", "With only 2 sets, the first is the heavy one and the second is the lighter one.", "After your first time, Use fills in the climbing weights for you."]],
            ["How hard to push", ["Strength weeks: stop big lifts a rep or two before they turn into a slow grind. Small lifts can go a little closer.", "Growth weeks: failure means the weight stops moving with good form. If your form breaks, the set is over."]],
            ["Reading tempo", ["Four numbers, in seconds: lower, pause at the stretch, lift, squeeze at the top.", "3-1-1-0 on a squat is 3 seconds down, a 1-second pause, 1 second up, then straight into the next rep.", "In week 4 you can skip the pauses on big lifts to go for records, if your form is solid."]],
            ["The extras in weeks 8 to 10", ["Drop sets (D): take off 20 to 30% and go to failure, with no rest.", "Partial reps (P): when full reps are gone, keep going until you can only move it a quarter of the way.", "Lateral raises: move the cables to the lowest notch and go again.", "Two of these start earlier: curls go straight into hammer curls from week 5, and the upper back row gets its drop set from week 6."]],
            ["When to add weight", ["Go up once you can do the top of the rep range with good form.", "If that set felt easy, add 5 to 10% on the very next one.", "Try to beat last time by something, even one rep."]],
            ["Straps and belts", ["Use straps on rows, pulldowns and RDLs when your grip gives out first.", "A belt helps on heavy squats if you know how to brace. It's optional."]],
            ["Cardio", ["Aim for 1 to 2 easy hours a week, in sessions of 20 minutes to an hour. You should sweat but still feel comfortable.", "Or walk 6,000 to 10,000 steps a day.", "Do hard intervals on rest days, or well apart from lifting."]],
            ["Checking your progress", ["Take photos once a week: front, back and both sides, in the same spot and light.", "Measure your waist at its narrowest point, relaxed. If your weight holds or goes up while your waist doesn't, that's a good sign.", "Pick this program's guide on the Nutrition page for your numbers."]]
        ]
    },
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
})();
