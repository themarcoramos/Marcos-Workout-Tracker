/* Jeff Nippard's Pure Bodybuilding Program, Phase 2: 10 weeks, with 4 full-body days and an arms and weak points day.
   Sets, reps, effort, rest and swaps follow the program. The form cues are written for this app, not copied from it.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    var HALF = "Bottom half of the rep only, on every set. ", LEGS = " Reps are for each leg.";
    // short name: [ exercise, swaps, cue, the program's own video ]
    var MOVES = {
        pullup: ["Pull-Up", ["Machine Pulldown", "Lat Pulldown"], "Wide overhand grip, about 1.5 times shoulder width. Lower for 2 to 3 seconds and pause for a moment at the bottom. Use assistance or add weight to fit the reps.", "yGnp0HU8BnA"],
        press: ["Machine Chest Press", ["DB Bench Press", "Bench Press"], "Pause for a second at the bottom without relaxing.", "zDecGJLyVm8"],
        ghr: ["Glute-Ham Raise", ["Single-Leg Hip Thrust", "DB RDL"], "Skip the top quarter of the rep, where the tension drops off. Pull yourself up with your hamstrings.", "9ksG-O0ZUto"],
        ext: ["Leg Extension", ["Reverse Nordic", "Sissy Squat"], "Seat back as far as is comfortable. Pull yourself down into it with the handles, and lower for 2 to 3 seconds.", "uFbNtqP966A"],
        meadows: ["Lying Incline DB Lateral Raise", ["Behind-the-Back Cable Lateral Raise", "DB Lateral Raise"], "On your side on a 30-degree bench. Start in front of you, lift to level, lower behind you, then come back. That's 2 reps. Don't pause.", "XR5eA4ALDZE"],
        calf: ["Standing Calf Raise", ["Leg Press Toe Press", "Seated Calf Raise"], "Pause 1 to 2 seconds at the bottom, then roll up over the balls of your feet.", "KEDmNgu-uKU"],
        legcurl: ["Seated Leg Curl", ["Lying Leg Curl", "Nordic Ham Curl"], "Lean forward over the machine for a bigger stretch.", "yv0aAY7M1mk"],
        smith: ["Bottom-Half Smith Machine Squat", ["Bottom-Half DB Bulgarian Split Squat", "Squat"], HALF + "Feet 3 to 6 inches in front of you, so you lean back into the bar. Heels lifting? Move them forward. Slipping, or your back rounding? Bring them back.", "tEyxsEIgWAE"],
        row: ["Chest-Supported Machine Row", ["Chest-Supported T-Bar Row", "Incline Chest-Supported DB Row"], "Set the pad so you get a deep stretch.", "ijsSiWSzYw0"],
        cablefly: ["Bottom-Half Seated Cable Fly", ["Bottom-Half DB Flye", "Bottom-Half Pec Deck"], HALF + "Feel the stretch across your chest.", "tsJMV9Gxw-o"],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction", "Banded Lateral Walk"], "Lean forward and hold the rails. Pads outside your knees give you more range, if you have them.", "pozooPg6PBE"],
        overhead: ["Overhead Cable Triceps Extension", ["Overhead Cable Triceps Extension (Rope)", "DB Skull Crusher"], "Use a bar. Lower slowly and pause for a second in the stretch.", "9_I1PqZAjdA"],
        smithrow: ["Smith Machine Deficit Row", ["Deficit Pendlay Row", "Helms Row"], "Stand on something for a bigger stretch, and touch your body with the bar every rep.", "aaDD8tYM070"],
        lowincline: ["Bottom-Half Low Incline DB Press", ["Bottom-Half Low Incline Smith Machine Press", "Bottom-Half Low Incline Barbell Press"], HALF + "Bench at about 15 degrees. Pause for a second at the bottom.", "iKnpomy2fKU"],
        smithlunge: ["Smith Machine Lunge", ["DB Reverse Lunge", "Walking Lunge"], "Step back, and let the front leg and glute do the work." + LEGS, "D0KZo_gBsw0"],
        cuffed: ["Cuffed High-Cable Lateral Raise", ["High-Cable Lateral Raise", "DB Lateral Raise"], "Cuff on your wrist, so your grip can't get in the way. Lift with the side of your shoulder.", "8m2jNHBP580"],
        halfcalf: ["Bottom-Half Standing Calf Raise", ["Seated Calf Raise", "Donkey Calf Raise"], HALF + "Pause 1 to 2 seconds in the stretch.", "DagEZqpeAv0"],
        ezpreacher: ["Bottom-Half EZ-Bar Preacher Curl", ["Bottom-Half Preacher Curl", "Bottom-Half Machine Preacher Curl"], HALF + "Upper arms stay on the pad, and don't pause anywhere.", "vBxwU26FuYg"],
        rdl: ["Barbell RDL", ["DB RDL", "Deadlift"], "This is meant to feel easy, because it makes your hamstrings very sore. Stay in the bottom three quarters of the rep.", "ggFtGGYobE4"],
        legpress: ["Leg Press", ["Single-Leg Leg Press", "Squat"], "Feet low, and go as deep as you can before your back rounds. Pause a moment at the bottom. Set the safety stops.", "ir9wMH7r7vQ"],
        neutral: ["Neutral-Grip Lat Pulldown", ["Neutral-Grip Pull-Up", "Cross-Body Lat Pull-Around"], "Keep the handle out in front of you, partway to a pullover. On every set, switch between one full rep and one half rep at the top. Count both.", "lA4_1F9EAFU"],
        shoulder: ["Machine Shoulder Press", ["Seated Smith Machine Shoulder Press", "Seated DB Shoulder Press"], "Don't relax at the bottom.", "SCQVmN1gYsk"],
        adduct: ["Machine Hip Adduction", ["Cable Hip Adduction", "Copenhagen Hip Adduction"], "Squeeze with your inner thighs, and push these hard.", "FMSCZYu1JhE"],
        reardelt: ["1-Arm Reverse Pec Deck", ["Bent-Over Reverse DB Flye", "Reverse Cable Flye"], "Sit sideways and reach across your body to start each rep stretched. Weaker arm first. Reps are for each arm.", "mLAySMWAk90"],
        cablecurl: ["Cable Curl", ["EZ-Bar Curl", "DB Curl"], "EZ-bar handle, cable at the lowest setting. Slow, with no slack.", "ck1zjNTnFew"],
        skull: ["Skull Crusher", ["DB Skull Crusher", "Overhead Cable Triceps Extension (Rope)"], "EZ-bar. Lower slowly and pause for a second in the stretch.", "oDKGCsTjAk8"],
        halfincline: ["Bottom-Half Incline DB Curl", ["Bottom-Half Bayesian Curl", "Incline DB Curl"], HALF + "Go light, and keep your upper back on the bench.", "AF03Jj-BJZs"],
        pressdown: ["Triceps Pressdown", ["Rope Pushdown", "DB Triceps Kickback"], "Use a bar. Squeeze your triceps to move it.", "o4eazahiXQw"],
        legraise: ["Roman Chair Leg Raise", ["Machine Crunch", "Cable Crunch"], "Let your lower back round as you curl your legs up. Stop 1 rep short of failure, wherever that lands.", "irOzFVqJ0IE"],
        pulldown: ["Lat Pulldown", ["Pull-Up", "Machine Pulldown"], "Wide grip. Think elbows down and in.", "IYXRrYXfVLc"],
        smithbench: ["Smith Machine Bench Press", ["DB Bench Press", "Bench Press"], "Pause for a second on your chest without relaxing. Set the stops.", "LgfwlDMVKnk"],
        thrust: ["Single-Leg Hip Thrust", ["Glute-Ham Raise", "Reverse Hyper"], "Hold a dumbbell on your hip. Lower for 2 to 3 seconds, drive up fast and squeeze." + LEGS, "V8uasBf-Es8"],
        hack: ["Bottom-Half Hack Squat", ["Bottom-Half DB Bulgarian Split Squat", "Squat"], HALF + "Let your knees travel past your toes. Set the safety stops.", "gt8rRkyjaak"],
        elbowsout: ["Dual-Handle Elbows-Out Cable Row", ["Arm-Out Single-Arm DB Row", "Chest-Supported Machine Row"], "Elbows out at about 45 degrees. Smooth reps.", "qryIQcx4cTg"],
        pecdeck: ["Bottom-Half Pec Deck", ["Bottom-Half DB Flye", "Bottom-Half Seated Cable Fly"], HALF + "Feel the stretch across your chest.", "NREhZ8eRDZ0"],
        pendlay: ["Deficit Pendlay Row", ["Smith Machine Deficit Row", "Single-Arm DB Row"], "Stand on a plate for a bigger stretch, and touch your body with the bar every rep.", "MmuyHKYCLps"],
        bulgarian: ["Bulgarian Split Squat", ["DB Static Lunge", "Smith Machine Lunge"], "Weaker leg first. Go deep." + LEGS, "Z1uu0uHYl20"],
        ropehammer: ["Rope Hammer Curl", ["Hammer Curl", "Cable Curl"], "Squeeze the rope hard the whole way up. For the cable curl, use a straight bar.", "TTgICSfj1hY"],
        dbrdl: ["DB RDL", ["Barbell RDL", "Deadlift"], "This is meant to feel easy, because it makes your hamstrings very sore. Stay in the bottom three quarters of the rep.", "TZAmthQJkh8"],
        belt: ["Belt Squat", ["Leg Press", "Front Squat"], "As deep as you can without your back rounding, with a short pause at the bottom.", "JvAc3k4Jdqw"],
        onearm: ["1-Arm Cable Pulldown", ["Neutral-Grip Pull-Up", "Neutral-Grip Lat Pulldown"], "Elbow close to your side. On every set, switch between one full rep and one half rep at the top. Count both. Reps are for each arm.", "w5TnMeos5Z4"],
        dbpress: ["Seated DB Shoulder Press", ["Machine Shoulder Press", "Seated Smith Machine Shoulder Press"], "Turn the dumbbells in a little as you lower, and flare your elbows as you press.", "B8PB5RPhTWQ"],
        machpreacher: ["Bottom-Half Machine Preacher Curl", ["Bottom-Half EZ-Bar Preacher Curl", "Bottom-Half Preacher Curl"], HALF + "Smooth and controlled.", "_4Qy5oIgjmY"],
        diverging: ["Diverging Triceps Pressdown", ["Rope Pushdown", "DB Triceps Kickback"], "Two ropes, or one long one. Lean forward a little, elbows slightly out, and squeeze hard with your arms back by your sides.", "20tbMlP71Nc"],
        zottman: ["Inverse Zottman Curl", ["Hammer Curl", "Reverse DB Curl"], "Hammer curl up, turn your palms up at the top, then lower slowly.", "jBIvbpyb99M"],
        pushup: ["Close-Grip Push-Up", ["Diamond Push-Up", "Dip"], "As many as you can until you hit the effort target. Hands about shoulder width, elbows close.", "z7Fx-RY4kXw"],
        abwheel: ["Ab Wheel Rollout", ["Exercise Ball Rollout", "LLPT Plank"], "Lower with your abs, not just by bending at your hips. Go a little farther each week. For the plank, put your seconds in the Reps box.", "gGTgyCU9gcg"]
    };
    // Your weak point: [ body part, first exercise choices, second exercise choices ]
    var WEAK = [
        ["Shoulders", ["Lying Incline DB Lateral Raise", "Machine Lateral Raise", "Machine Shoulder Press"], ["Reverse Pec Deck", "1-Arm Cable Face Pull", "Reverse Cable Flye"]],
        ["Lats", ["Moto Row", "DB Pullover", "Machine Pullover"], ["Pull-Up", "Machine Pulldown", "Helms Row"]],
        ["Quads", ["Sissy Squat", "Reverse Nordic", "Leg Extension"], ["Single-Leg Leg Press", "Bulgarian Split Squat", "Walking Lunge"]],
        ["Glutes", ["Machine Hip Abduction", "Cable Hip Abduction", "Cable Pull-Through"], ["Bulgarian Split Squat", "Single-Leg Hip Thrust", "Machine Hip Thrust"]],
        ["Chest", ["DB Flye", "Pec Deck", "Press-Around"], ["Machine Chest Press", "DB Bench Press", "Deficit Push-Up"]],
        ["Neck", ["Head Harness Neck Curl", "Plate Neck Curl"], ["Head Harness Neck Extension", "Plate Neck Extension"]],
        ["Hamstrings", ["Seated Leg Curl", "Nordic Ham Curl", "Standing Cable Leg Curl"], ["Lying Leg Curl", "Exercise Ball Leg Curl", "Sliding Leg Curl"]],
        ["Calves", ["Leg Press Toe Press", "Seated Calf Raise"], ["Single-Leg DB Calf Raise", "Standing Calf Raise", "Calf Raise Machine"]],
        ["Middle back", ["Kroc Row", "T-Bar Row", "Pendlay Row"], ["Single-Arm DB Row", "Smith Machine Row", "Meadows Row"]],
        ["Upper traps", ["Seated DB Shrug", "Machine Shrug", "Cable Shrug-In"], ["Barbell Shrug", "Trap Bar Shrug", "Smith Machine Shrug"]],
        ["Abs", ["Modified Candlestick", "Lying Leg Raise", "Hanging Leg Raise"], ["Machine Crunch", "Cable Crunch", "Exercise Ball Crunch"]],
        ["Forearms", ["DB Wrist Curl", "Reverse Barbell Curl", "Wrist Roller"], ["DB Wrist Extension", "Hand Gripper", "Plate Pinch"]]
    ];
    var NECK = "Start very light. Slow reps, and stop if anything hurts.", ANGLE = "Use an incline if your upper chest lags, flat if it's your whole chest.";
    var TIPS = { "Head Harness Neck Curl": NECK, "Plate Neck Curl": NECK, "Head Harness Neck Extension": NECK, "Plate Neck Extension": NECK, "Machine Chest Press": ANGLE, "DB Bench Press": ANGLE, "Reverse Barbell Curl": "The program uses an EZ-bar.", "Pull-Up": "Add weight or use assistance to stay in the rep range." };
    /* Each exercise: short name | warm-up sets | reps | rest in minutes | easy week | the 4 weeks after it.
       A week is sets : effort until the last set : effort on the last set : how the last set ends. A comma in warm-ups or rest splits easy, hard.
         P half reps in the stretch   D drop set   H 30-second hold in the stretch   Q quad stretch, 30 seconds a leg */
    var BLOCKS = [
        [["pullup|2–3|8–10|2–3|2:7:9|3:8–9:9–10:P", "press|2–3|8–10|3–5|2:7:9|3:8–9:9–10:P", "ghr|1–2|10–12|2–3|2:7:9|3:7–8:8–9", "ext|1–2|10–12|1–2|2:7–8:9|3:9:10:P", "meadows|1|10–12|1–2|3:7–8:9|3:9:10", "calf|1|15–20|1–2|3:7–8:9|3:9:10:H"],
         ["legcurl|1–2|8–10|1–2|2:7–8:9|3:8–9:10:P", "smith|2–4|6–8|3–5|2:7:8|3:7–8:8–9", "row|2|8–10|2–3|2:7:9|3:8–9:9–10:P", "cablefly|2|8–10|2–3|2:7–8:9|2:8–9:10", "abduct|1–2|12–15|1–2|2:7–8:9|3:9:10", "overhead|1|12–15|1–2|2:7–8:9|2:8–9:10:D"],
         ["smithrow|2–3|8–10|3–4|2:7:9|3:8–9:9–10:P", "lowincline|2–3|10–12|2–3|2:7:9|3:8–9:9–10", "smithlunge|2–3|10–12|2–3|2:7:9|2:8–9:9–10:Q", "cuffed|1|12–15|1–2|3:7–8:9|3:9:10:P", "halfcalf|1|10–12|1–2|3:7–8:9|3:9:10", "ezpreacher|1–2,1|12–15|1–2|3:7–8:9|3:9:10"],
         ["rdl|2–3|8–10|3–5|2:5:5–6|3:6:6–7", "legpress|2–4|8–10|3–5|2:7:8|3:7–8:8–9", "neutral|2|8–10|2–3|2:7:9|3:8–9:9–10", "shoulder|2–3|10–12|2–3|2:7:9|3:8–9:9–10", "adduct|1–2|12–15|1–2|2:7–8:9|3:9:10", "reardelt|1|12–15|1–2|2:7–8:9|3:9:10"],
         ["weak1|1–3|8–12|1–3|2:7–8:9|3:9:9–10", "weak2|1–3|8–12|1–3|2:7–8:9|3:9:9–10", "cablecurl|1|10–12|1–2|2:7–8:9|3:9:10", "skull|1|10–12|1–2|2:7–8:9|3:9:10", "halfincline|1|12–15|1–2|2:7–8:9|2:9:10", "pressdown|1|12–15|1–2|2:7–8:9|2:9:10", "legraise|1|10–20|1–2|3:7–8:9|3:9:9–10"]],
        [["pulldown|2–3|10–12|2–3|2:7:9|3:8–9:9–10:P", "smithbench|2–3|10–12|3–5|2:7:9|3:8–9:9–10:P", "thrust|1–2|8–10|2–3|2:7:8|3:7–8:8–9", "ext|1–2|8–10|1–2|2:7–8:9|3:9:10:P", "meadows|1|12–15|1–2|3:7–8:9|3:9:10", "calf|1|12–15|1–2|3:7–8:9|4:9:10:H"],
         ["legcurl|1–2|10–12|1–2|2:7–8:9|3:8–9:10:P", "hack|2–4|8–10|3–5|2:7:8|3:7–8:8–9", "elbowsout|2|10–12|2–3|2:7:9|3:8–9:9–10:P", "pecdeck|2|8–10|2–3|2:7–8:9|2:8–9:10", "abduct|1–2|10–12|1–2|2:7–8:9|3:9:10", "overhead|1|10–12|1–2|2:7–8:9|2:8–9:10:D"],
         ["pendlay|2–3|10–12|3–4|2:7:9|3:8–9:9–10:P", "lowincline|2–3|8–10|2–3|2:7:9|3:8–9:9–10", "bulgarian|1–2,2–3|6–8|2–3|2:7:8|2:8–9:9–10:Q", "cuffed|1|10–12|1–2|3:7–8:9|3:9:10:P", "halfcalf|1|12–15|1–2|3:7–8:9|4:9:10", "ropehammer|1|10–12|1–2|2:7–8:9|3:9:10:P"],
         ["dbrdl|2–3|10–12|3–5|2:5:5–6|3:6:6–7", "belt|2–4|6–8|3–5|2:7:8|3:7–8:8–9", "onearm|2|10–12|2–3,1–2|2:7:9|3:8–9:9–10", "dbpress|2–3|8–10|2–3|2:7:9|3:8–9:9–10", "adduct|1–2|10–12|1–2|2:7–8:9|3:9:10", "reardelt|1|12–15|1–2|2:7–8:9|3:9:10"],
         ["weak1|1–3|8–12|1–3|2:7–8:9|3:9:9–10", "weak2|1–3|8–12|1–3|2:7–8:9|3:9:9–10", "machpreacher|1|10–12|1–2|2:7–8:9|3:9:10", "diverging|1|10–12|1–2|2:7–8:9|3:9:10", "zottman|1|12–15|1–2|2:7–8:9|2:9:10", "pushup|1|AMRAP|1–2|2:7–8:9|2:9:10", "abwheel|1|12–15|1–2|3:7–8:9|3:9:9–10"]]
    ];
    var REST = { "1–2": 120, "1–3": 120, "2–3": 180, "3–4": 240, "3–5": 240 };
    var END = { P: ["partial"], D: ["drop", "", "", undefined, 0.75], H: ["hold", "30s hold", "At the bottom", 30], Q: ["hold", "30s stretch", "Quads, each leg", 30] };
    var FINISH = { P: " On the last set, keep going with half reps in the stretched part.", D: " After the last set, drop about 25% and go to failure again.", H: " After your last rep, hold the stretch for 30 seconds.", Q: " Then stretch each quad for 30 seconds." };
    function weak(n) {
        return { n: "Weak Point " + n, u: [].concat.apply([], WEAK.map(function (w) { return w[n]; })), groups: WEAK.map(function (w) { return [w[0], w[n]]; }), tips: TIPS, pick: n === 1 ? "Choose your weak point" : "Same muscle, second pick",
            c: n === 1 ? "Optional. Pick one exercise for a muscle that lags behind, and stick with it." : "Optional. Same muscle as Weak Point 1. Skip it this week if that muscle still feels sore or tired." };
    }
    function exercise(row, hard) {
        var r = row.split("|"), w = r[hard ? 5 : 4].split(":"), m = MOVES[r[0]], s = [], k, some = !m;
        function at(cell) { var c = cell.split(","); return c[hard ? c.length - 1 : 0]; }
        var warm = at(r[1]), rest = at(r[3]), ex = m ? { n: m[0], u: m[1], c: m[2] + (w[3] ? FINISH[w[3]] : ""), v: "https://youtu.be/" + m[3] } : weak(+r[0].slice(-1));
        s.push(["warm", warm + (warm === "1" ? " set" : " sets")]);
        for (k = 1; k <= +w[0]; k++) { s.push(["work", r[2], "RPE " + (k < +w[0] ? w[1] : w[2]) + (some ? ", optional" : "")]); }
        if (w[3]) { s.push(END[w[3]]); }
        ex.s = s; ex.t = REST[rest]; ex.tt = rest;
        return ex;
    }
    var days = {}, NAMES = ["Full body 1", "Full body 2", "Full body 3", "Full body 4", "Arms and weak points"];
    BLOCKS.forEach(function (block, b) {   // "b1e-d2" is day 2 of block 1's easy week, "b1h-d2" of its hard weeks
        block.forEach(function (day, d) { [0, 1].forEach(function (h) { days["b" + (b + 1) + "eh".charAt(h) + "d" + (d + 1)] = { n: NAMES[d], ex: day.map(function (row) { return exercise(row, h); }) }; }); });
    });
    function keys(k) { return NAMES.map(function (n, d) { return k + "d" + (d + 1); }); }
    window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
        id: "pure2", n: "Pure Bodybuilding, Phase 2", sub: "10 weeks, 5 days a week", by: "Jeff Nippard", days: days, easy: [1, 6], warmFor: "5 to 10 min",
        about: "All about size. Every muscle gets worked several times a week, with lots of reps in the stretched half and most last sets taken to failure.",
        note: "The PDF is the workouts only. It sends you to a separate Hypertrophy Handbook for how to progress and pick a weak point, so those tips here are general ones.",
        warm: ["5 to 10 minutes of easy cardio", "Arm swings and arm circles: 10 each side", "Leg swings front to back and side to side: 10 each side", "Optional: cable external rotations, 15 each side"],
        phases: [
            { n: "Week 1: ease in", from: 1, to: 1, days: keys("b1e"), note: "Fewer sets, with 1 to 3 reps left in the tank. Use it to find your weights." },
            { n: "Weeks 2 to 5: climb", from: 2, to: 5, days: keys("b1h"), note: "More sets, and most last sets go to failure or within a rep of it." },
            { n: "Week 6: ease in again", from: 6, to: 6, days: keys("b2e"), note: "New exercises, fewer sets, and a break before the last stretch." },
            { n: "Weeks 7 to 10: grind", from: 7, to: 10, days: keys("b2h"), note: "The hardest part. The same workouts for 4 weeks, so you can beat your numbers." }
        ],
        guide: [
            ["Your week", ["4 full-body days, then arms and weak points.", "The PDF doesn't set rest days. A common way is two days on, one off, then three on, one off."]],
            ["Early sets and last sets", ["The sets before your last one should feel a little easier. The last one is the hard one.", "RPE 8 means 2 reps left, RPE 9 means 1, and RPE 10 means none.", "Romanian deadlifts stay easy on purpose, at RPE 5 to 7."]],
            ["How last sets end", ["Half reps (P): when you can't get another full rep, keep going with short ones in the stretched part.", "Drop set (D): cut the weight by about a quarter and go to failure again.", "Hold (H): stay in the stretch for 30 seconds, still holding the weight on calf raises."]],
            ["Bottom-half exercises", ["Some exercises are done only in the stretched half, for the whole set. They have their own names here, so their weights stay separate from your full reps.", "Start lighter than you think."]],
            ["Weak points", ["Choose one muscle that lags behind. Do one exercise from the first list, and one from the second if you're recovered.", "Biceps and triceps aren't on the list, because this day already trains them.", "Your pick carries over to later weeks. Skip both if you like, and the day still counts as done."]],
            ["Getting stronger on it", ["Add reps until every set hits the top of the range, then add a little weight.", "Miss the big barbell lifts? Bench, squat and deadlift are in the swaps. Do them for 3 to 6 reps if you want."]],
            ["Eating for it", ["On the Food page, Match my program gives you the advice from the booklet that goes with this program."]],
            ["After week 10", ["Take an easy week, then run it again or switch to something with heavier lifting, like Powerbuilding 3.0."]]
        ]
    });
})();
