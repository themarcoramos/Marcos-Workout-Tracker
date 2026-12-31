/* Jeff Nippard's Powerbuilding Phase 3.0, the 5-day version: 10 weeks that build up to a test on squat, bench and deadlift.
   Sets, reps, percentages, effort and rest follow the program. The form cues are written for this app, not copied from it.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, the program's own video when it isn't the library's, which max its % goes by ]
    var MOVES = {
        squat: ["Squat", ["Hack Squat", "Smith Machine Squat", "Leg Press"], "Sit back and down, with your upper back tight against the bar. Set the safeties. If you swap to leg press, add 15 back extensions.", "", "squat"],
        ohp: ["Overhead Press", ["Seated Barbell Shoulder Press"], "Light on purpose, so your shoulders are fresh for bench. Glutes tight, press up and slightly back.", "https://youtu.be/_RlRDWO2jfg?t=121", "press"],
        ohp5: ["Overhead Press", ["Seated Barbell Shoulder Press"], "Press up and back, and pause briefly on your chest between reps.", "https://youtu.be/_RlRDWO2jfg?t=121"],
        good: ["Pin Good Morning", ["45° Hyperextension", "Barbell RDL"], "Set the pins high for a short range. Bar low on your back, hips back, shins straight up and down. A back extension works just as well."],
        row: ["Chest-Supported Machine Row", ["Incline Chest-Supported DB Row", "Chest-Supported T-Bar Row", "Single-Arm Cable Row"], "Use a machine, or lie on a bench with dumbbells. Don't swing.", "https://youtu.be/qVek72z3F1U?t=956"],
        strict: ["Paused Bench Press", ["Bench Press", "DB Bench Press", "Machine Chest Press", "Smith Machine Bench Press"], "Hold the bar still on your chest for a full second. Use a spotter or safeties. Swap this one only if you have to.", "https://www.youtube.com/watch?v=vcBig73ojpE", "bench"],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press", "Smith Machine Bench Press"], "A comfortable arch, a quick pause on your chest, then drive up fast. Use a spotter or safeties.", "", "bench"],
        legcurl: ["Seated Leg Curl", ["Lying Leg Curl", "Sliding Leg Curl"], "Squeeze your hamstrings to move the weight."],
        curl: ["Strict Curl", ["DB Curl", "EZ-Bar Curl", "Barbell Curl"], "Barbell or EZ-bar. Keep your head, back and hips against a wall and your elbows at your sides."],
        face: ["Face Pull", ["Reverse Cable Flye", "Bent-Over Reverse DB Flye", "Reverse Pec Deck"], "Sit down for these. Go light and feel your rear delts.", "https://youtu.be/x0WLWRbNdWM"],
        calf: ["Standing Calf Raise", ["Seated Calf Raise", "Leg Press Toe Press"], "Push every set hard."],
        legraise: ["Hanging Leg Raise", ["Hanging Knee Raise", "Reverse Crunch"], "Knees to your chest, no swinging. Straighten your legs to make it harder.", "https://youtu.be/2RrGnjxSsiA?t=247"],
        anderson: ["Anderson Squat", ["Barbell Box Squat"], "Every rep starts and ends with the bar on the pins, just above parallel. Get tight before you push."],
        box: ["Barbell Box Squat", ["Front Squat", "Goblet Squat"], "Sit all the way back onto the box and relax your thighs, then stand. Try not to rock. Any stance that feels good."],
        close: ["Close-Grip Bench Press", ["Hex Press", "Dip", "Seated Dip Machine"], "Hands shoulder width apart, elbows tucked in. Use a spotter or safeties.", "https://www.youtube.com/watch?v=xGfUcV11x5g"],
        pin: ["Barbell Pin Bench Press", ["Spoto Press", "Paused Bench Press", "DB Bench Press"], "Pins just above your chest. Let the bar rest on them, then press up fast.", "", "bench"],
        pull: ["Neutral-Grip Lat Pulldown", ["Neutral-Grip Pull-Up", "Underhand Lat Pulldown"], "Pull your elbows down against your sides.", "https://youtu.be/O94yEoGXtBY?t=298"],
        skull: ["DB Skull Crusher", ["Skull Crusher", "Barbell Floor Press", "Barbell Pin Press", "Smith Machine JM Press"], "Lower the dumbbells in an arc behind your head. Keep the tension on your triceps."],
        dead: ["Deadlift", ["Sumo Deadlift", "Trap Bar Deadlift"], "Lats tight, chest tall. Take the slack out of the bar before you pull.", "", "deadlift"],
        reset: ["Deadlift", ["Sumo Deadlift", "Trap Bar Deadlift"], "Light practice. Stand up and set up again before every rep, like 3 separate singles.", "", "deadlift"],
        pause: ["Pause Deadlift", ["Deficit Deadlift", "Sumo Deadlift"], "Hold for 1 second just after the plates leave the floor.", "", "deadlift"],
        touch: ["Touch-and-Go Deadlift", ["Deadlift"], "Tap the floor lightly, don't bounce. Find a rhythm, and breathe and brace at the top.", "", "deadlift"],
        lateral: ["DB Lateral Raise", ["Machine Lateral Raise", "Cable Lateral Raise"], "Feel your shoulders move the weight. Don't let your form slip at the end of a set."],
        apart: ["Band Pull-Apart", ["Bent-Over Reverse DB Flye", "Reverse Cable Flye"], "Feel it in your rear delts. Leave weight blank.", "https://youtu.be/bN_lGBqZURw"],
        pullover: ["Cable Lat Pullover", ["DB Pullover"], "Lean forward a little for a big stretch at the top. Keep the tension on your lats. A band works too.", "https://youtu.be/9B-5irFdB3c?t=320"],
        hammer: ["Hammer Curl", ["Reverse Barbell Curl", "Rope Hammer Curl"], "Elbows locked in place. Squeeze the handle hard.", "https://youtu.be/Kd3tbUnbueU"],
        helms: ["Helms Row", ["Incline Chest-Supported DB Row", "Chest-Supported T-Bar Row"], "Go light and don't cheat, so your lower back stays fresh."],
        abduct: ["Machine Hip Abduction", ["Banded Lateral Walk", "Standing Plate Abduction"], "Machine, band or plate. Squeeze for 1 second at the widest point of every rep.", "https://youtu.be/zfUWbpdjczg"]
    };
    /* Days are "d<day>-<week>". Each exercise: short name | warm-up sets | sets | rest in minutes.
       "3x5@75–77.5:7–8" is 3 sets of 5 at 75 to 77.5% of your max, RPE 7 to 8. "?" marks an optional set.
       Week 10 is the rep test. "10max" is the same week with a one-rep max test instead. */
    var DAYS = {
        "d1-1": ["squat|4|1x1@85–87.5:6–8, 3x5@75–77.5:7–8|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|4x8–10:9|1–2"],
        "d2-1": ["strict|4|1x1@87.5–90:7–8|3–5", "bench|0|3x3@82.5:7–8|3–5", "legcurl|1|3x10–12:8|1–2", "curl|1|4x6–8:10|1–2", "face|0|3x15–20:9|1–2", "calf|1|3x10–12:10|1–2", "legraise|0|3x6–8:8|1–2"],
        "d3-1": ["anderson|3|3x8:6|2–4", "close|3|3x8:6|2–4", "pull|1|4x6–8:9|2–3", "skull|1|3x8–10:10|1–2"],
        "d4-1": ["dead|4|1x4@85:8–9|3–5", "pause|0|2x4@67.5:7|2–4", "lateral|0|4x15–20:9|1–2", "apart|1|4x15–20:9|1–2", "pullover|1|3x15–20:7|1–2", "hammer|1|4x8–10:9|1–2"],
        "d5-1": ["squat|4|4x6@70:7–8|3–5", "bench|4|4x6@72.5:7–8|3–5", "helms|1|3x10–12:8|2–3", "abduct|0|3x12–15:8|1–2"],
        "d1-2": ["squat|4|1x1@85–87.5:6–8, 3x5@75–77.5:7–8|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|4x8–10:9|1–2"],
        "d2-2": ["strict|4|1x1@87.5–90:7–8|3–5", "bench|0|3x3@82.5–85:7–8|3–5", "legcurl|1|3x10–12:8|1–2", "curl|1|4x6–8:10|1–2", "face|0|3x15–20:9|1–2", "calf|1|3x10–12:9|1–2", "legraise|0|3x6–8:8|1–2"],
        "d3-2": ["box|3|3x8:6|2–4", "pin|3|3x8@70–75:6|2–4", "pull|1|4x6–8:9|2–3", "skull|1|3x8–10:10|1–2"],
        "d4-2": ["dead|4|1x2@90:8–9|3–5", "touch|0|2x8@65–70:7|2–4", "lateral|0|4x15–20:9|1–2", "apart|1|4x15–20:9|1–2", "pullover|1|3x15–20:7|1–2", "hammer|1|4x8–10:9|1–2"],
        "d5-2": ["squat|4|3x6@72.5:7–8|3–5", "bench|4|3x6@75:7–8|3–5", "helms|1|3x10–12:8|2–3", "abduct|0|3x12–15:8|1–2"],
        "d1-3": ["squat|4|1x1@87.5–90:7–9, 2x4@77.5–80:7–8|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|4x8–10:9|1–2"],
        "d2-3": ["strict|4|1x1@90–92.5:7–9|3–5", "bench|0|3x2@85–87.5:7–8|3–5", "legcurl|1|3x10–12:8|1–2", "curl|1|4x6–8:10|1–2", "face|0|3x15–20:9|1–2", "calf|1|3x10–12:9|1–2", "legraise|0|3x6–8:8|1–2"],
        "d3-3": ["anderson|3|3x8:6|2–4", "close|3|3x8:6|2–4", "pull|1|4x6–8:9|2–3", "skull|1|3x8–10:10|1–2"],
        "d4-3": ["dead|4|1x2–4@90:8–9|3–5", "pause|0|2x4@70:7|2–4", "lateral|0|4x15–20:9|1–2", "apart|1|4x15–20:9|1–2", "pullover|1|3x15–20:7|1–2", "hammer|1|4x8–10:9|1–2"],
        "d5-3": ["squat|4|2x6@75:7–8|3–5", "bench|4|3x6@77.5:7–8|3–5", "helms|1|3x10–12:8|1–2", "abduct|0|3x12–15:8|1–2"],
        "d1-4": ["squat|4|1x1@87.5–90:7–9, 3x4@77.5–80:7–8|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|4x8–10:9|1–2"],
        "d2-4": ["strict|4|1x1@90–95:7–9|3–5", "bench|0|3x2@85–90:7–8|3–5", "legcurl|1|3x10–12:8|1–2", "curl|1|4x6–8:10|1–2", "face|0|3x15–20:9|1–2", "calf|1|3x10–12:9|1–2", "legraise|0|3x6–8:8|1–2"],
        "d3-4": ["box|3|3x8:6|2–4", "pin|3|3x8@70–75:6|2–4", "pull|1|4x6–8:9|2–3", "skull|1|3x8–10:10|1–2"],
        "d4-4": ["dead|4|1x1@92.5–95:8–9|3–5", "touch|0|2x8@65–75:7|2–4", "lateral|0|4x15–20:9|1–2", "apart|1|4x15–20:9|1–2", "pullover|1|3x15–20:7|1–2", "hammer|1|4x8–10:9|1–2"],
        "d5-4": ["squat|4|2x6@77.5:7–8|3–5", "bench|4|1x6@80:7–8|3–5", "helms|1|3x10–12:8|2–3", "abduct|0|3x12–15:8|1–2"],
        "d1-5": ["squat|4|2x5@75–77.5:5–7|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|3x8–10:9|1–2"],
        "d2-5": ["bench|4|3x3@85:7–8|3–5", "legcurl|1|3x10–12:8|1–2", "curl|1|3x6–8:9|1–2", "face|0|3x15–20:9|1–2", "calf|1|3x10–12:9|1–2", "legraise|0|3x6–8:8|1–2"],
        "d3-5": ["anderson|3|2x6:6|2–4", "close|3|2x8:6|2–4", "pull|1|3x6–8:9|2–3", "skull|1|3x8–10:9|2–3"],
        "d4-5": ["dead|4|1x3@85:7–8|3–5", "pause|0|2x4@67.5:7|2–4", "lateral|0|3x15–20:9|1–2", "apart|1|3x15–20:9|1–2", "pullover|1|3x15–20:7|1–2", "hammer|1|3x8–10:9|1–2"],
        "d5-5": ["squat|4|2x6@70:7–8|3–5", "bench|4|2x6@72.5:7–8|3–5", "helms|1|3x10–12:8|2–3", "abduct|0|3x12–15:8|1–2"],
        "d1-6": ["squat|4|1x1@87.5–90:7–9, 3x3@80–85:8–9|3–5", "ohp|3|2x8@70:6|2–3", "good|2|2x8–10:6|2–3", "row|1|3x8–10:9|1–2"],
        "d2-6": ["strict|4|1x1@90–95:7–9|3–5", "bench|0|3x2@87.5–90:8–9|3–5", "legcurl|1|2x10–12:8|1–2", "curl|1|4x6–8:10|1–2", "face|0|2x15–20:9|1–2", "calf|1|2x10–12:9|1–2", "legraise|0|2x6–8:8|1–2"],
        "d3-6": ["box|3|2x8:6|2–4", "pin|3|2x8@70–80:6|2–4", "pull|1|3x6–8:9|2–3", "skull|1|2x8–10:10|1–2"],
        "d4-6": ["dead|4|1x2@92.5–95:8–9|3–5", "touch|0|2x8@65–75:7|2–4", "lateral|0|3x15–20:9|1–2", "apart|1|3x15–20:9|1–2", "pullover|1|2x15–20:7|1–2", "hammer|1|3x8–10:9|1–2"],
        "d5-6": ["squat|4|3x4@77.5:7–8|3–5", "bench|4|3x5@77.5:7–8|3–5", "helms|1|2x10–12:8|2–3", "abduct|0|2x12–15:8|1–2"],
        "d1-7": ["squat|4|1x1@90–92.5:8–9, 2x3@82.5–87.5:8–9|3–5", "ohp|3|2x8@70:6|2–3", "good|2|1x8–10:6|2–3", "row|1|3x8–10:9|1–2"],
        "d2-7": ["strict|4|1x1@92.5–97.5:8–9|3–5", "bench|0|3x1@90–95:8–9|3–5", "legcurl|1|2x10–12:8|1–2", "curl|1|3x6–8:10|1–2", "face|0|2x15–20:9|1–2", "calf|1|2x10–12:9|1–2", "legraise|0|2x6–8:8|1–2"],
        "d3-7": ["anderson|3|2x8:6|2–4", "close|3|2x8:6|2–4", "pull|1|3x6–8:9|2–3", "skull|1|2x8–10:10|1–2"],
        "d4-7": ["dead|4|1x3@90–92.5:9|3–5", "pause|0|2x4@72.5:7|2–4", "lateral|0|3x15–20:9|1–2", "apart|1|3x15–20:9|1–2", "pullover|1|2x15–20:7|1–2", "hammer|1|3x8–10:9|1–2"],
        "d5-7": ["squat|4|2x4@80:7–8|3–5", "bench|4|2x5@80:7–8|3–5", "helms|1|2x10–12:8|2–3", "abduct|0|2x12–15:8|1–2"],
        "d1-8": ["squat|4|1x1@90–95:8–9, 1x3@85–90:8–9|3–5", "ohp|3|2x8@70:6|2–3", "good|2|1x8–10:6|2–3", "row|1|3x8–10:9|1–2"],
        "d2-8": ["strict|4|1x1@92.5–97.5:9|3–5", "bench|0|1x2@95:9|3–5", "legcurl|1|2x10–12:8|1–2", "curl|1|3x6–8:10|1–2", "face|0|2x15–20:9|1–2", "calf|1|2x10–12:9|1–2", "legraise|0|2x6–8:8|1–2"],
        "d3-8": ["box|3|3x8:6|2–4", "pin|3|3x8@70–80:6|2–4", "pull|1|3x6–8:9|2–3", "skull|1|2x8–10:10|1–2"],
        "d4-8": ["dead|4|1x1@95–97.5:9|3–5", "touch|0|2x8@65–75:7|2–4", "lateral|0|3x15–20:9|1–2", "apart|1|3x15–20:9|1–2", "pullover|1|2x15–20:7|1–2", "hammer|1|3x8–10:9|1–2"],
        "d5-8": ["squat|4|2x4@82.5:7–8|3–5", "bench|4|1x5@82.5:7–8|3–5", "helms|1|2x10–12:8|2–3", "abduct|0|2x12–15:8|1–2"],
        "d1-9": ["squat|4|1x1@90:7–8|3–5", "strict|4|1x4@75:5–6|3–5", "reset|4|2x3@65:4–5|3–5", "row|1|4x6–8:8|1–2"],
        "d2-9": ["dead|4|1x1@90:7–8|3–5", "ohp|3|2x8@70:6|2–3", "anderson|3|2x5:5|2–4", "curl|1|4x6–8:6|1–2"],
        "d3-9": ["strict|4|1x1@92.5:8–9|3–5", "squat|4|2x5@75:5–6|3–5", "legcurl|1|4x6–8:10|1–2", "face|0|4x12–15:10|1–2"],
        "d1-10": ["squat|5|1xAMRAP@90:9.5–10|4–6", "legcurl|1|2x10:7|1–2", "lateral|1|2x15–20:7|1–2"],
        "d2-10": ["bench|5|1xAMRAP@90:9.5–10|4–6", "curl|3|1x3:10|1–2", "ohp5|1|2x5:7|2–3"],
        "d3-10": ["dead|5|1xAMRAP@90:9.5–10|4–6", "row|1|3x10–12:7|1–2", "skull|1|2x12–15:7|1–2"],
        "d1-10max": ["squat|5|1x1@100:9.5–10, 1?x1@102.5:9.5–10, 1?x1@105:9.5–10|4–6", "legcurl|1|2x10:7|1–2", "lateral|1|2x15–20:7|1–2"],
        "d2-10max": ["bench|5|1x1@100:9.5–10, 1?x1@102.5:9.5–10, 1?x1@105:9.5–10|4–6", "curl|3|1x3:10|1–2", "ohp5|1|2x5:7|2–3"],
        "d3-10max": ["dead|5|1x1@100:9.5–10, 1?x1@102.5:9.5–10, 1?x1@105:9.5–10|4–6", "row|1|3x10–12:7|1–2", "skull|1|2x12–15:7|1–2"]
    };
    var NAMES = ["Heavy squat", "Heavy bench", "Easier squat and bench", "Deadlift", "Squat and bench volume"], TAPER = ["Squat single", "Deadlift single", "Bench single"], TEST = ["Squat test", "Bench test", "Deadlift test"];
    var REST = { "1–2": 120, "2–3": 180, "2–4": 180, "3–5": 240, "4–6": 300 };
    function exercise(text, week, max) {
        var part = text.split("|"), m = MOVES[part[0]], warm = +part[1], s = [], c = m[2], main = /^(squat|strict|bench|dead)$/.test(part[0]);
        if (warm) { s.push(["warm", warm + (warm > 1 ? " sets" : " set")]); }
        part[2].split(", ").forEach(function (t) {
            var x = /^(\d)(\??)x([\d–]+|AMRAP)(?:@([\d.–]+))?:([\d.–]+)$/.exec(t), k;
            for (k = 0; k < +x[1]; k++) {   // a range like 75–77.5% suggests the low end
                s.push(x[4] ? ["work", x[3], x[4] + "%, " + (x[2] ? "optional" : "RPE\u00a0" + x[5].replace("–", "–\u2060")), undefined, undefined, { pct: parseFloat(x[4]), rpe: x[5] }] : ["work", x[3], "RPE " + x[5]]);
            }
        });
        if (week === 10 && main) { c = (max ? "Go for a new max. Each attempt goes up about 2.5%. Stop at the first rep you couldn't repeat with good form. " : "As many good reps as you can. Aim for 3 to 5. ") + (part[0] === "dead" ? "Skip it if anything hurts." : "Have a spotter and use safeties. Skip it if anything hurts."); }
        else if (week === 9 && main && /1x1@/.test(part[2])) { c = "One fast, clean single. Stay calm and set up the way you always do. " + m[2]; }
        else if (/, /.test(part[2])) { c = "Start with one heavy single, clean and fast. Then do the lighter sets. " + m[2]; }
        return { n: m[0], u: m[1], c: c, v: m[3], max: /@/.test(part[2]) ? m[4] : "", t: REST[part[3]], tt: part[3], s: s };
    }
    var days = {};
    Object.keys(DAYS).forEach(function (k) {
        var at = /^d(\d)-(\d+)(max)?$/.exec(k), w = +at[2], day = { n: (w < 9 ? NAMES : w === 9 ? TAPER : TEST)[at[1] - 1], ex: DAYS[k].map(function (t) { return exercise(t, w, !!at[3]); }) };
        if (at[3]) { days["d" + at[1] + "-10"].alt = day; } else { days[k] = day; }
    });
    var five = ["d1", "d2", "d3", "d4", "d5"], three = five.slice(0, 3);
    window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
        id: "pb35", n: "Powerbuilding 3.0", sub: "10 weeks, 5 days a week", by: "Jeff Nippard", nomix: true, days: days, max: ["squat", "bench", "deadlift", "press"], warmFor: "10 to 20 min",
        about: "Peaks your strength on squat, bench and deadlift, with enough other work to keep building muscle. Weights climb as sets drop, then you test.",
        maxnote: "The most you could lift once today, in pounds, not an old record. Your main lifts are worked out from these.",
        note: "This is the 5-day version. On touch-and-go deadlifts in weeks 4, 6 and 8, the program repeats the note for pause deadlifts. This uses its week 2 note instead.",
        ramp: { 3: [[0, 10], [0.55, 5], [0.78, 3]], 4: [[0, 15], [0.5, 5], [0.7, 3], [0.85, 2]], 5: [[0, 15], [0.5, 5], [0.65, 3], [0.8, 2], [0.9, 1]] },
        test: { week: 10, say: "Do one or the other, not both. Reps suit building muscle and all-round strength. A one-rep max is for people who compete in powerlifting.", on: [["reps", "Reps at 90%"], ["max", "One-rep max"]] },
        warm: ["5 to 10 minutes of easy cardio, with your heart rate at 100 to 135", "2 to 3 minutes of foam rolling: quads, lats and calves", "Leg swings: 12 front to back and 12 side to side, each leg", "Standing glute squeeze, as hard as you can: 15 seconds", "Prone trap raise: 15, feeling your mid back", "Optional: cable external and internal rotations, 15 each side, and 15 light overhead shrugs"],
        phases: [
            { n: "Weeks 1 to 4: heavy singles", from: 1, to: 4, days: five, note: "One heavy single on squat and bench each week. It shouldn't feel like a max." },
            { n: "Week 5: lighter", from: 5, to: 5, days: five, note: "Fewer sets and no singles. Stay away from failure and work on your form." },
            { n: "Weeks 6 to 8: heaviest", from: 6, to: 8, days: five, note: "The weights keep climbing while the sets drop." },
            { n: "Week 9: taper", from: 9, to: 9, days: three, note: "3 short days with a rest day after each one, and 2 after the last." },
            { n: "Week 10: test", from: 10, to: 10, days: three, note: "Achy, tired or sleeping badly? Take another day or two off first. Rest a day between tests." }
        ],
        guide: [
            ["Your week", ["5 full-body days. Rest after day 3 and after day 5.", "You squat 3 times, bench 3 times and deadlift once. Day 1 and day 2 are the hard ones, and day 3 is easier on purpose.", "You'll train some muscles two days in a row. That's part of the plan."]],
            ["Is it for you?", ["It suits you after about 2 to 5 years of serious training, if you want bigger numbers on all three lifts.", "It's the last part of a 3-part system. The first two build more size, but you can start here if strength is your goal.", "Can't do one of the three? Dips, dumbbell or machine presses can replace bench. Hip thrusts or back extensions can replace deadlifts. Front squats, hack squats or leg press can replace squats."]],
            ["Your maxes", ["Use what you could lift today. An old record will make every week too heavy.", "You don't have to test. Take a recent hard set of 6 reps or fewer and use the calculator above.", "If you do test, stop at a rep you're sure of, and rest at least 2 days before week 1."]],
            ["Picking a weight", ["A range like 85–87.5% is a choice. The app suggests the low end.", "Decide while you warm up. If the bar moves fast, go toward the top. If it feels heavy, or you slept badly or you're stressed, stay low.", "The low end on a bad day is a good workout. Don't go over the top of the range.", "Singles too easy every week? Add 10 to 15 lb to that max. Always too hard? Lower it."]],
            ["How hard to push", ["RPE 9 means 1 rep left, RPE 8 means 2, and RPE 7 means 3. The target is for your last set, so the first ones should feel easier.", "For the heavy singles, a little over or under the target is fine.", "Don't go to failure on the big lifts. RPE 10 is only for small ones like curls."]],
            ["Everything else", ["Add reps with the same weight until you reach the top of the range. Then add a little weight and start again at the bottom.", "Can't add anything this week? Slower reps or a harder squeeze count too."]],
            ["Test week", ["Pick your test on the week 10 page.", "Use a spotter, and safeties on squat and bench. Don't test if you have joint pain, feel run down or have no spotter.", "You don't need to fail a rep. Stop when you couldn't get another with good form.", "Then put your new numbers in at the top of this page."]],
            ["What to expect", ["Most people with a few years behind them add 2.5 to 7.5% to a lift. Earlier on it can be 5 to 10%. Very advanced lifters might get 1 to 2.5%.", "Going by the program, that's about a quarter to half a pound of muscle a month, and about half that for women."]],
            ["Sore or worn out", ["A bit sore is fine. Warm up longer.", "Too sore to move fully? Skip that exercise and make it up later in the week.", "Getting weaker, sleeping badly, achy joints and no drive to train mean you need more rest. An extra day off won't set you back."]],
            ["Eating and cardio", ["Finish any fat loss first if you can. Eat at maintenance or above. On the Food page, Match my program gives you this program's own advice.", "Keep cardio light: 1 to 4 easy sessions of 20 to 30 minutes a week. Hard intervals once or twice at most."]],
            ["After week 10", ["Go back to a program with more sets and less heavy weight for a while, then come back to this one."]]
        ]
    });
})();
