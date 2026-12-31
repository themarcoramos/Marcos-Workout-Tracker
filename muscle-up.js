/* Muscle-Up: 16 weeks, 3 days a week plus an optional leg day.
   Weeks 9 to 16 are the eight-week bar plan in "The Muscle-Up: Your First Strict Rep" by THYMOS, set for set.
   Weeks 1 to 8 are this app's own way of getting to that plan's entry test, with exercises from a 24-week muscle-up plan found online.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    var EASY = "RPE 7–8";   // 2 to 3 good reps left
    // short name: [ exercise, swaps, cue, rest in seconds, that rest in words ]
    var MOVES = {
        scap: ["Scapular Pull-Up", ["Dead Hang"], "Arms straight. Pull your shoulders down away from your ears, then let them rise. It's a small move, and your warm-up.", 60, "1"],
        pull: ["Pull-Up", ["Band-Assisted Pull-Up", "Neutral-Grip Pull-Up", "Lat Pulldown"], "Dead hang to chin clearly over the bar, with no kick.", 120, "2"],
        neg: ["Negative Pull-Up", ["Band-Assisted Pull-Up", "Lat Pulldown"], "Jump to the top, then take 5 seconds to lower all the way down.", 120, "2"],
        row: ["Inverted Row", ["Chest-Supported Machine Row", "Cable Seated Row"], "Body in a straight line, chest to the bar. Feet further forward makes it harder.", 90, "1½"],
        c2b: ["Chest-to-Bar Pull-Up", ["Band-Assisted Pull-Up", "Pull-Up"], "Lean back a little at the top and pull your elbows down and back. Only reps where your chest touches count.", 120, "2"],
        high: ["Explosive High Pull-Up", ["Chest-to-Bar Pull-Up", "Band-Assisted Pull-Up"], "As fast and as high as you can from a dead hang. Stop the set when a rep is lower than the first.", 180, "3"],
        dip: ["Dip", ["Seated Dip Machine", "Close-Grip Bench Press"], "Shoulders down to elbow height, no bounce. Leave the weight blank.", 180, "3"],
        bar: ["Straight-Bar Dip", ["Dip", "Close-Grip Dip"], "On top of one bar, leaning forward over it. Lower until your chest touches, then press.", 120, "2"],
        negmu: ["Negative Muscle-Up", ["Band-Assisted Muscle-Up"], "Start on top with straight arms. Lower to your chest, lean back, and let your wrists roll under as you sink to a hang. Take 3 to 5 seconds, slowest through the middle. Step down after each rep.", 180, "3"],
        kip: ["Kipping Muscle-Up Drill", ["Band-Assisted Muscle-Up"], "A small swing, then pull to the bar and lean your chest over it. Use less swing each session.", 120, "2"],
        mu: ["Muscle-Up", ["Band-Assisted Muscle-Up"], "Dead hang, pull to the bar, then chest over it. No kick. Stop at the first one that goes over.", 180, "3"],
        knee: ["Hanging Knee Raise", ["Hanging Leg Raise", "Lying Leg Raise"], "Knees to hip height or higher, no swinging. Easy? Swap to leg raises.", 90, "1½"],
        leg: ["Hanging Leg Raise", ["Hanging Knee Raise", "Lying Leg Raise"], "Curl your hips up at the top. Bend your knees if you start to swing.", 90, "1½"],
        hollow: ["Hollow Hold", ["Plank", "LLPT Plank"], "Lower back pressed into the floor the whole time. Bend your knees to make it easier. Put your seconds in the Reps box.", 60, "1"],
        lsit: ["L-Sit", ["Hollow Hold", "Hanging Knee Raise"], "On the dip bars or the floor, arms straight. Tuck your knees at first, then straighten one leg at a time. Put your seconds in the Reps box.", 60, "1"],
        twist: ["Russian Twist", ["Bicycle Crunch", "Pallof Press"], "Turn your chest, not just your arms. Reps are for each side.", 60, "1"],
        squat: ["Squat", ["Hack Squat", "Leg Press"], "Go as deep as you can with your back flat. Set the safeties.", 180, "3"],
        thrust: ["Barbell Hip Thrust", ["Machine Hip Thrust"], "Chin tucked, ribs down. Hold the squeeze at the top for a second.", 150, "2–3"],
        rdl: ["Barbell RDL", ["DB RDL", "Seated Leg Curl"], "Push your hips back, bar close to your legs, back flat. Use straps to save your grip.", 150, "2–3"],
        calf: ["Standing Calf Raise", ["Leg Press Toe Press"], "Pause at the bottom, in the stretch.", 60, "1"]
    };
    function ex(key, sets, reps, label, o) {
        var m = MOVES[key], s = [], i; o = o || {};
        if (o.warm) { s.push(["warm", o.warm === 1 ? "1 set" : o.warm + " sets"]); }
        for (i = 0; i < sets; i++) { s.push(["work", reps, label === undefined ? EASY : label]); }
        var e = { n: m[0], u: m[1], c: (o.say ? o.say + " " : "") + m[2], t: o.t || m[3], tt: o.tt || m[4], s: s };
        if (!o.lift) { e.free = true; }   // bodyweight, so no weight to suggest
        return e;
    }
    // Pull-up practice is worked out from your last test, like in Made for Marco. It has to stay second in both days 1 and 3.
    var TESTS = [1, 4], PRACTICE = { 1: [4, 55], 2: [4, 60], 3: [5, 60], 4: [3, 50], 5: [5, 60], 6: [5, 65], 7: [6, 65], 8: [2, 50] };
    function practice(w, d) {
        var e = ex("pull", 0, "", ""), test = d === 1 && TESTS.indexOf(w) >= 0;
        e.skill = test ? { test: true, tests: TESTS } : { sets: PRACTICE[w][0], share: PRACTICE[w][1], tests: TESTS };
        e.c = test ? "One set, as many as you can. Count only the clean ones: dead hang, chin over the bar, no kick." : "Every rep fast and clean. Stop well before it gets hard.";
        return e;
    }
    var OPT = EASY + ", optional", days = {}, w;
    function put(d, w, n, list) { days[d + "-" + w] = { n: n, live: list.some(function (e) { return e.skill; }), ex: list }; }   // live: some reps are worked out from your logs
    for (w = 1; w <= 8; w++) {
        var light = w === 4 || w === 8, late = w > 4, n = light ? 2 : 3;
        put("d1", w, w === 8 ? "The entry test" : "Pull-ups and abs", w === 8 ? [
            ex("scap", 1, "8", "Easy"), ex("pull", 2, "10", "The standard", { t: 180, tt: "3", say: "Pass if you get 10 clean reps in both sets." }),
            ex("dip", 1, "10", "The standard", { warm: 1, say: "Pass if you get 10." }), ex("knee", 2, "12", "The standard", { say: "Pass if you get 12 in both sets." })
        ] : [
            ex("scap", 2, "8–10", "Easy"), practice(w, 1), ex("neg", light ? 2 : 3, late ? "4–5" : "3–4", "5 sec down"), ex("row", n, late ? "10–12" : "8–10"),
            ex("knee", n, late ? "12–15" : "10–12"), ex("hollow", n, late ? "30–45 sec" : "20–30 sec", "")
        ]);
        put("d2", w, "Power, dips and abs", [
            ex("c2b", light ? 2 : 4, late ? "3–4" : "2–3", EASY, { warm: 1, t: 180, tt: "3", say: "Can't touch yet? Use a band and pull just as high." }), ex("dip", light ? 2 : 4, late ? "6–10" : "5–8", EASY, { warm: 1 }),
            ex("lsit", n, late ? "15–30 sec" : "10–20 sec", ""), ex("twist", n, late ? "12–15" : "10–12")
        ]);
        put("d3", w, "Pull, dip and abs", [
            ex("scap", 2, "8–10", "Easy"), practice(w, 3), late ? ex("bar", light ? 2 : 3, "5") : ex("dip", light ? 2 : 3, "5–8"), ex("row", n, late ? "10–12" : "8–10"),
            ex("leg", n, late ? "8–12" : "6–10"), ex("hollow", n, late ? "30–45 sec" : "20–30 sec", "")
        ]);
    }
    /* The THYMOS plan. Skill days are the same twice a week. [ sets, reps ] */
    var HEIGHT = {   // its weeks 1 to 4: high pull, chest-to-bar, straight-bar dip | pull-up, sets, reps | dip | knee raise
        9: [[3, "3"], [3, "5"], [3, "5"], ["pull", 4, "6"], [4, "6"], [2, "12"], "Find your height. Film one set from the side.", "Every rep fast, from a dead hang."],
        10: [[3, "3"], [3, "6"], [3, "6"], ["pull", 4, "5"], [4, "6"], [2, "12"], "Bring the bar closer to you on every pull.", "One rep fewer than last week, chin higher."],
        11: [[3, "4"], [3, "8"], [3, "8"], ["c2b", 4, "4"], [4, "5"], [2, "15"], "Your best rep should reach the middle of your chest now.", "Chest to the bar from here on."],
        12: [[3, "5"], [2, "10"], [2, "10"], ["c2b", 4, "4"], [4, "5"], [2, "15"], "Standards week. Hit all three and you're ready for the next part.", "Same reps, with the bar lower on your chest."]
    };
    var OVER = {     // its weeks 5 to 7: negative, drill, high pull | high pull | dip | straight-bar dip
        13: [[3, "1"], [3, "3"], [3, "3"], [4, "3"], [3, "6"], [2, "6"], "5 seconds each. Feel where your wrists roll."],
        14: [[3, "2"], [3, "4"], [3, "3"], [4, "3"], [3, "6"], [2, "6"], "Slow all the way through the middle."],
        15: [[3, "3"], [3, "5"], [3, "3"], [5, "2"], [3, "5"], [2, "5"], "Standards week. Still no full attempts."]
    };
    var T3 = { t: 180, tt: "3" };
    Object.keys(HEIGHT).forEach(function (w) {
        var h = HEIGHT[w];
        ["d1", "d3"].forEach(function (d) {
            put(d, w, d === "d1" ? "Skill day A" : "Skill day B", [ex("high", h[0][0], h[0][1], EASY, { warm: 2, say: h[6] }), ex("c2b", h[1][0], h[1][1]), ex("bar", h[2][0], h[2][1]), ex("knee", h[5][0], h[5][1])]);
        });
        put("d2", w, "Strength day", [ex(h[3][0], h[3][1], h[3][2], EASY, { warm: 2, t: 180, tt: "3", say: h[7] }), ex("dip", h[4][0], h[4][1])]
            .concat(w === "9" ? [] : ex("row", 3, "10")).concat(ex("hollow", 1, "60 sec total", ""), ex("knee", h[5][0], h[5][1], OPT)));
        days["d2-" + w].ex.forEach(function (e) { if (e.n === "Hollow Hold") { e.c = "Add up to 60 seconds, in as many goes as you need. " + e.c; } });
    });
    Object.keys(OVER).forEach(function (w) {
        var o = OVER[w];
        ["d1", "d3"].forEach(function (d) {
            put(d, w, d === "d1" ? "Skill day A" : "Skill day B", [ex("negmu", o[0][0], o[0][1], "3–5 sec down", { warm: 2, say: o[6] }), ex("kip", o[1][0], o[1][1]), ex("high", o[2][0], o[2][1]), ex("knee", 2, "15")]);
        });
        put("d2", w, "Strength day", [ex("high", o[3][0], o[3][1], EASY, { warm: 2 }), ex("dip", o[4][0], o[4][1]), ex("bar", o[5][0], o[5][1]), ex("row", 3, "10"), ex("hollow", 1, "60 sec total", ""), ex("knee", 2, "15", OPT)]);
        days["d2-" + w].ex[4].c = "Add up to 60 seconds, in as many goes as you need. " + MOVES.hollow[2];
    });
    put("d1", 16, "Easy skill day", [ex("negmu", 2, "2", "Easy", { warm: 2 }), ex("kip", 2, "3", "Easy")]);
    put("d2", 16, "Easy strength day", [ex("pull", 2, "5", "Easy", { warm: 1, t: 180, tt: "3" }), ex("dip", 2, "5", "Easy")]);
    put("d3", 16, "Attempts", [ex("pull", 1, "2", "Easy, to warm up"), ex("dip", 1, "2", "Easy, to warm up"), ex("negmu", 1, "1", "Slow, to warm up"), ex("mu", 1, "1", "First attempt")]);
    days["d3-16"].ex[3].s.push(["work", "1", "If the first missed, optional"], ["work", "1", "If the second missed, optional"]);
    // The leg day is this app's, so your legs and glutes don't sit still for 16 weeks.
    for (w = 1; w <= 15; w++) {
        put("d4", w, "Legs and glutes", [ex("squat", w > 8 ? 2 : 3, "6–8", EASY, { warm: 3, lift: true }), ex("thrust", 3, "8–10", "RPE 8", { warm: 2, lift: true }), ex("rdl", 2, "8–10", EASY, { warm: 1, lift: true }), ex("calf", 2, "12–15", "RPE 8", { lift: true })]);
    }
    var three = ["d1", "d2", "d3"], four = three.concat("d4");
    window.PLANS.splice(1, 0, {   // right under Made for Marco
        id: "muscleup", n: "Muscle-Up", sub: "16 weeks, 3 days a week", by: "THYMOS, with an 8-week build-up", nomix: true, days: days, easy: [4, 8, 16], warmFor: "5 to 10 min",
        own: "Weeks 9 to 16 follow the bar plan in THYMOS's free guide, The Muscle-Up: Your First Strict Rep. Weeks 1 to 8 and the leg day were put together for this app, using exercises from a 24-week plan found online. Neither author has endorsed it. If you have elbow, shoulder or wrist pain, get it checked before you start.",
        about: "From about 7 strict pull-ups to your first strict bar muscle-up, with ab work every day. You build up to an entry test first, then pull higher, then learn to get over the bar.",
        warm: ["Arm circles and wrist circles, 30 seconds each", "10 slow pass-throughs with a band or a stick, arms straight, front to back", "15 band pull-aparts and a 20-second hang"],
        phases: [
            { n: "Weeks 1 to 3: build your pull-ups", from: 1, to: 3, days: four, opt: 4, note: "Lots of clean reps that never get close to failure. Your practice reps come from your week 1 test." },
            { n: "Week 4: lighter, with a new test", from: 4, to: 4, days: three, note: "Test your pull-ups on day 1, then take it easy." },
            { n: "Weeks 5 to 7: more reps, more dips", from: 5, to: 7, days: four, opt: 4, note: "Straight-bar dips start here. They're the top half of a muscle-up." },
            { n: "Week 8: the entry test", from: 8, to: 8, days: three, note: "Two sets of 10 pull-ups, 10 dips and two sets of 12 knee raises, all strict. Missed one? Do weeks 5 to 8 again before you go on." },
            { n: "Weeks 9 to 12: pull higher", from: 9, to: 12, days: four, opt: 4, note: "No getting over the bar yet. By week 12 it should reach your lower chest on a strict pull. If it doesn't, repeat week 12." },
            { n: "Weeks 13 to 15: over the bar", from: 13, to: 15, days: four, opt: 4, note: "Slow negatives teach you the way through, and the drill teaches the timing. No full attempts yet, not even one." },
            { n: "Week 16: your attempts", from: 16, to: 16, days: three, note: "Two easy days and a full rest day. Then up to three attempts, 3 minutes apart." }
        ],
        guide: [
            ["Where to start", ["Fewer than 10 strict pull-ups? Start at week 1.", "Can you do 2 sets of 10 strict pull-ups, 10 dips and 2 sets of 12 knee raises? Start at week 9.", "Finishing Made for Marco counts as your build-up. Take the week 8 test here, and if you pass, go to week 9."]],
            ["Running it with other programs", ["Run this instead of Made for Marco, not on top of it. Together they're too much pulling for your elbows.", "Day 4 is an optional leg day, so your legs and glutes keep working.", "Walking and easy jogging are fine. Do them after lifting or on rest days."]],
            ["Your week", ["Monday, Wednesday and Friday, with at least a day between them.", "The optional leg day fits on Saturday.", "Skill work always comes first, while you're fresh."]],
            ["The three parts", ["The pull: from a dead hang until the bar is at your lower chest. That's higher than a normal pull-up, and it has to be fast.", "Getting over: your wrists roll and your chest leans over the bar. It takes half a second, and it's where most people get stuck.", "The press: a deep dip on top of the bar.", "The bar can't move, so you go around it. Keep it close to your body the whole way."]],
            ["Four rules", ["Height first. Until your chest reaches the bar, don't work on getting over it.", "Attempts are a test, not a workout. Three at most, only in week 16, only when you're fresh.", "Listen to your elbows. If pain changes how you move, go back a step.", "Write down how high the bar reached. A note on the exercise is a good place."]],
            ["Rest and effort", ["Rest the full 3 minutes on fast pulls. Short rests turn power work into endurance work.", "Stop every set with 2 or 3 good reps left. The moment your height drops, the set is over."]],
            ["Your grip", ["Hands at shoulder width or a little closer, thumbs around the bar. A wide grip makes getting over harder.", "If one elbow goes over before the other, you need more height. Film yourself from the side once a week, because you can't feel it."]],
            ["Using a band", ["You don't need one. If you have one, use it for chest-to-bar reps you can't reach yet, or swap it in for the kipping drill.", "Move to a lighter band as soon as every set is clean."]],
            ["When you're stuck", ["High pulls stopped going up? Rest longer, and do one less set of chest-to-bar for a week.", "Falling through your negatives? Lower only until your chest reaches the bar, hold 2 seconds, then step down. Go a little lower each week.", "Only works with a big swing? Practice the lean on a low bar you can stand under.", "Sore elbows? Drop the negatives first and shorten your straight-bar dips."]],
            ["After your attempts", ["It went over: stop for the day. Next week, do 3 sets of 1 slow rep, twice a week. Build up to 3 sets of 3.", "Your chest reached the bar but you got stuck: do weeks 13 to 16 again, with an extra week of 5-second negatives.", "Your chest never reached the bar: go back to week 11."]],
            ["Abs", ["You train them every day: raises for the lower part, twists for your sides, and hollow holds and L-sits for bracing.", "The hollow hold is the shape you want under the bar. It keeps your legs from swinging as you go over."]],
            ["What was left out", ["The 24-week plan has you try full muscle-ups every week from the start. THYMOS says to wait, because missed attempts teach the miss and wear on your elbows. This follows THYMOS.", "THYMOS also has an eight-week plan for rings. That comes after your first one on the bar."]]
        ]
    });
})();
