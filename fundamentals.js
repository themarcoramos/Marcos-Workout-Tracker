/* Jeff Nippard's Fundamentals Hypertrophy Program: 8 weeks, in 3 versions. Full body 3 days a week, lower and upper 4 days, or one or two body parts a day for 5.
   Sets, reps, effort, rest and swaps follow the program. The form cues are written for this app, not copied from it.
   Weeks 1 to 4 are all the same, and so are weeks 5 to 8. The only change is the weight you use.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps the program lists, cue, body part (the first one of each in a workout gets warm-up sets) ]
    var MOVES = {
        squat: ["Squat", ["Leg Press"], "Sit back and down, knees out. Doing leg press instead? Add 15 back extensions a set.", "legs"],
        dead: ["Deadlift", ["Barbell Hip Thrust"], "Chest tall, and take the slack out before you pull. Doing hip thrusts instead? Add 15 back extensions a set.", "legs"],
        rdl: ["Barbell RDL", ["Glute-Ham Raise"], "Push your hips back and keep your back flat.", "legs"],
        lunge: ["Walking Lunge", ["Single-Leg Hip Thrust"], "Reps are for each leg. Medium steps, leaning forward a little.", "legs"],
        thrust: ["Barbell Hip Thrust", ["Leg Extension Machine Hip Thrust"], "Chin tucked, ribs down, and only your hips move. Use a pad.", "legs"],
        onethrust: ["Single-Leg Hip Thrust", [], "Rest a dumbbell on the thigh that's working. Reps are for each leg.", "legs"],
        goblet: ["Goblet Squat", [], "Dumbbell right under your chin. Sit down and push your knees out.", "legs"],
        press: ["Leg Press", [], "Feet in the middle of the platform. Don't let your lower back round.", "legs"],
        ext: ["Leg Extension", [], "Squeeze your quads to move the weight. If these bother your knees, skip them. You don't need them to grow.", "legs"],
        oneext: ["Single-Leg Leg Extension", [], "Squeeze your quad to move the weight. Reps are for each leg.", "legs"],
        curl: ["Lying Leg Curl", ["DB Hamstring Curl"], "Squeeze your hamstrings to move the weight.", "legs"],
        onecurl: ["Single-Leg Lying Leg Curl", [], "Squeeze your hamstring to move the weight. Reps are for each leg.", "legs"],
        seated: ["Seated Leg Curl", [], "Squeeze your hamstrings to move the weight.", "legs"],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction", "Standing Plate Abduction"], "Stay down in the seat and let your glutes do the work.", "legs"],
        calf: ["Standing Calf Raise", ["DB Standing Calf Raise"], "All the way up, a full stretch at the bottom, and no bouncing."],
        crunch: ["Crunch", [], "Curl your spine up. Don't pull on your head."],
        bike: ["Bicycle Crunch", [], "Curl and twist, elbow to the opposite knee."],
        plank: ["Plank", [], "Squeeze your glutes and keep your hips low. Put your seconds in the Reps box."],
        raise: ["Hanging Leg Raise", [], "Curl your hips up at the top. A captain's chair works well for these."],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press"], "Shoulder blades squeezed, elbows at about 45 degrees. Use a spotter or safeties.", "chest"],
        close: ["Close-Grip Bench Press", [], "Hands at shoulder width, elbows close to your sides. Use a spotter or safeties.", "chest"],
        incline: ["Incline DB Press", ["Incline Hammer Strength Press"], "Keep your shoulder blades back and down.", "chest"],
        mincline: ["Incline Machine Press", [], "Keep your shoulder blades back and down.", "chest"],
        fly: ["Mid Cable Fly", ["DB Flye", "Pec Deck"], "Shoulder blades back. Bring your elbows together, not your hands.", "chest"],
        pec: ["Pec Deck", [], "Shoulder blades back. Bring your elbows together, not your hands.", "chest"],
        dip: ["Dip", ["Decline DB Press", "Decline Barbell Press", "Decline Hammer Strength Press"], "Use the assist machine or a band so you can reach the reps. Lean forward a little, elbows at about 45 degrees.", "chest"],
        ohp: ["Overhead Press", ["Standing DB Shoulder Press"], "Squeeze your glutes. Press up and slightly back, past your face.", "shoulders"],
        dbohp: ["Seated DB Shoulder Press", [], "Bring the dumbbells all the way down to your shoulders. Stay upright.", "shoulders"],
        lateral: ["DB Lateral Raise", [], "Tilt the dumbbells so your pinkies lead.", "shoulders"],
        clateral: ["Cable Lateral Raise", [], "Lean away from the machine and lift straight out to the side. Reps are for each arm.", "shoulders"],
        rear: ["Reverse Pec Deck", [], "Sweep the handles out and back, with your shoulder blades spread.", "shoulders"],
        crear: ["Reverse Cable Flye", [], "Sweep the cables out and back, with your shoulder blades spread.", "shoulders"],
        bent: ["Bent-Over Reverse DB Flye", [], "Chest close to parallel with the floor. Lift straight out to the sides.", "shoulders"],
        face: ["Face Pull", [], "Sit down for these. Pull back and out.", "shoulders"],
        pull: ["Lat Pulldown", [], "Hands about one and a half times shoulder width. Drive your elbows out and down.", "back"],
        under: ["Underhand Lat Pulldown", ["Chin-Up"], "Palms facing you, at shoulder width. Pull your elbows down against your sides.", "back"],
        onepull: ["1-Arm Cable Pulldown", [], "Start with your weaker arm, then match those reps with the other. Reps are for each arm.", "back"],
        neutral: ["Neutral-Grip Lat Pulldown", [], "Palms facing each other. Pull your elbows down against your sides.", "back"],
        tbar: ["Chest-Supported T-Bar Row", ["Incline Chest-Supported DB Row"], "Squeeze your shoulder blades as you pull, and let them spread on the way down.", "back"],
        cable: ["Cable Seated Row", ["Single-Arm DB Row"], "Use a V-bar. Let your shoulder blades spread as you reach forward.", "back"],
        dbrow: ["Single-Arm DB Row", [], "Brace on a bench and pull your elbow in to your side. Reps are for each arm.", "back"],
        row: ["Barbell Row", [], "Lean over about 45 degrees, back flat, palms down.", "back"],
        dbcurl: ["DB Curl", [], "Turn your palm up as you curl, pushing your pinky into the handle."],
        ez: ["EZ-Bar Curl", [], "Push your pinkies into the bar as you curl."],
        hammer: ["Hammer Curl", [], "Palms facing each other. Keep your upper arms still."],
        ccurl: ["Bayesian Curl", [], "Face away from the cable with your arm behind you. Reps are for each arm."],
        skull: ["DB Skull Crusher", [], "Lower the dumbbells level with the top of your head. Only your forearms move."],
        rope: ["Single-Arm Triceps Pressdown", [], "Use one end of a rope. Keep your upper arm still, a little behind you. Reps are for each arm."],
        kick: ["Cable Rope Kickback", [], "Elbows behind you, upper arms still."],
        floor: ["DB Floor Press", [], "Elbows close to your sides, to put the work on your triceps."]
    };
    /* Each workout's exercises: short name, sets, reps, RPE, rest in minutes. The first list is weeks 1 to 4, the second is weeks 5 to 8. */
    var BOOK = {
        3: [{ "Full body 1": "squat 3 6 7 3-4;bench 3 8 7 3-4;pull 3 10 8 2-3;rdl 3 10 7 2-3;dip 3 8 7 1-2;calf 3 10 8 1-2;dbcurl 3 10 8 1-2",
              "Full body 2": "dead 3 5 7 3-4;ohp 3 8 8 3-4;tbar 3 12 8 2-3;ext 3 12 8 1-2;fly 3 12 8 1-2;crunch 3 12 7 1-2;skull 3 12 8 1-2",
              "Full body 3": "lunge 3 10 8 2-3;incline 3 8 7 2-3;under 3 10 8 2-3;thrust 3 12 8 2-3;face 3 12 8 1-2;lateral 3 10 8 1-2;curl 3 10 8 1-2" },
            { "Full body 1": "squat 3 8 8 3-4;dbohp 3 10 8 3-4;onepull 3 12 9 2-3;thrust 3 8 9 2-3;pec 3 15 9 1-2;rear 3 15 9 1-2;clateral 3 12 9 1-2",
              "Full body 2": "dead 3 3 8 3-4;close 3 5 7 3-4;dbrow 3 12 8 2-3;lunge 3 12 8 1-2;dip 3 12 8 1-2;bike 3 10 7 1-2;ccurl 3 12 8 1-2",
              "Full body 3": "squat 3 5 8 2-3;bench 3 10 8 2-3;neutral 3 15 8 2-3;curl 3 12 8 2-3;face 3 15 8 1-2;rope 3 12 8 1-2;calf 3 10 8 1-2" }],
        4: [{ "Lower 1": "squat 3 6 7 3-4;rdl 3 10 7 2-3;thrust 3 12 8 2-3;ext 3 12 9 1-2;curl 3 12 9 1-2;abduct 3 6 7 1-2;crunch 3 12 7 1-2",
              "Upper 1": "bench 3 5 7 3-4;pull 3 10 8 2-3;ohp 3 10 7 3-4;tbar 3 12 8 2-3;fly 3 12 8 1-2;dbcurl 3 10 8 1-2;rope 3 12 8 1-2",
              "Lower 2": "dead 3 8 7 3-4;lunge 3 10 8 2-3;oneext 3 15 8 1-2;onecurl 3 15 8 1-2;abduct 3 15 9 1-2;calf 3 12 8 1-2;plank 3 20s 8 1-2",
              "Upper 2": "incline 3 8 8 2-3;under 3 8 8 2-3;dip 3 10 7 2-3;row 3 12 7 2-3;lateral 3 15 8 1-2;face 3 15 8 1-2;hammer 3 8 9 1-2" },
            { "Lower 1": "dead 3 5 8 3-4;goblet 3 12 8 2-3;onethrust 3 10 9 2-3;press 3 12 8 1-2;curl 3 15 9 1-2;calf 3 8 8 1-2;bike 3 12 8 1-2",
              "Upper 1": "bench 3 8 8 3-4;onepull 3 8 8 2-3;dbohp 3 12 7 2-3;dbrow 3 12 8 2-3;dip 3 6 8 1-2;face 3 15 9 1-2;ez 3 12 9 1-2",
              "Lower 2": "squat 3 8 8 3-4;thrust 3 8 8 2-3;rdl 3 12 8 2-3;seated 3 8 9 1-2;calf 3 6 9 1-2;raise 3 6 8 1-2;abduct 3 20 9 1-2",
              "Upper 2": "ohp 3 6 8 3-4;neutral 3 6 8 3-4;incline 3 8 8 2-3;cable 3 8 9 2-3;clateral 3 12 8 1-2;rear 3 12 8 1-2;ccurl 3 15 9 1-2" }],
        5: [{ "Chest and triceps": "bench 3 6 7 3-4;incline 3 8 8 2-3;fly 3 12 8 1-2;dip 3 10 7 1-2;skull 3 12 8 1-2",
              "Legs and abs 1": "squat 3 6 7 3-4;rdl 3 8 7 2-3;thrust 3 12 8 2-3;ext 3 12 8 1-2;curl 3 12 8 1-2;calf 2 8 7 1-2;crunch 2 12 7 1-2",
              "Back and biceps": "under 3 8 8 2-3;cable 3 10 8 2-3;tbar 3 12 8 2-3;face 3 15 8 1-2;dbcurl 3 12 8 1-2",
              "Legs and abs 2": "dead 3 5 7 3-4;lunge 3 10 8 2-3;oneext 2 15 8 1-2;onecurl 2 15 8 1-2;abduct 3 15 7 1-2;calf 2 12 8 1-2;plank 3 20s 8 1-2",
              "Shoulders and arms": "ohp 3 6 7 3-4;lateral 3 12 8 1-2;crear 3 15 8 1-2;rope 2 12 8 1-2;ccurl 2 12 8 1-2" },
            { "Chest and triceps": "bench 3 8 8 3-4;mincline 3 12 8 2-3;pec 3 12 8 1-2;dip 3 6 8 1-2;kick 3 15 8 1-2",
              "Legs and abs 1": "dead 3 5 8 3-4;goblet 3 12 8 2-3;onethrust 3 10 9 2-3;press 3 12 8 1-2;curl 3 15 9 1-2;calf 3 8 8 1-2;bike 3 12 8 1-2",
              "Back and biceps": "pull 3 6 8 2-3;dbrow 3 12 8 2-3;row 3 12 8 2-3;rear 3 15 8 1-2;ez 3 15 8 1-2",
              "Legs and abs 2": "squat 3 8 8 3-4;thrust 3 8 8 2-3;rdl 3 12 8 2-3;seated 3 8 9 1-2;calf 3 6 9 1-2;raise 3 6 8 1-2;abduct 3 20 9 1-2",
              "Shoulders and arms": "dbohp 3 10 8 3-4;clateral 3 10 8 1-2;bent 3 12 8 1-2;floor 2 15 8 1-2;hammer 2 8 8 1-2" }]
    };
    var REST = { "1-2": 120, "2-3": 180, "3-4": 240 };
    function workout(name, text) {
        var warm = {};
        return { n: name, ex: text.split(";").map(function (row) {
            var r = row.split(" "), m = MOVES[r[0]], s = [], k;
            if (m[3] && !warm[m[3]]) { warm[m[3]] = true; s.push(["warm", "1–3 sets"]); }
            for (k = 0; k < +r[1]; k++) { s.push(["work", r[2].replace("s", " sec"), "RPE " + r[3]]); }
            return { n: m[0], u: m[1], c: m[2], t: REST[r[4]], tt: r[4].replace("-", "–"), s: s };
        }) };
    }
    var WHAT = {
        3: ["Full body workouts.", "Full body, with a rest day between workouts. Monday, Wednesday and Friday works well."],
        4: ["Two lower days and two upper days.", "Lower, upper, rest, lower, upper, rest, rest."],
        5: ["One or two body parts a day.", "Chest and triceps, legs and abs, back and biceps, rest, legs and abs, shoulders and arms, rest. Or do all 5 in a row and take the weekend off."]
    };
    [3, 4, 5].forEach(function (n) {
        var days = {}, keys = [[], []];
        BOOK[n].forEach(function (block, b) { Object.keys(block).forEach(function (name, d) { var k = "ab".charAt(b) + (d + 1); keys[b].push(k); days[k] = workout(name, block[name]); }); });
        window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
            id: "fund" + n, n: "Fundamentals, " + n + " days", sub: "8 weeks, " + n + " days a week", by: "Jeff Nippard", nomix: true, days: days, warmFor: "10 to 15 min",
            group: { id: "fund", key: "fund", n: "Fundamentals Program", days: n, sub: "8 weeks, 3 to 5 days a week" },
            about: WHAT[n][0] + " It builds a strength base with the basic lifts, and most sets stop 2 or 3 reps short of failure.",
            warm: ["5 to 10 minutes of easy cardio on any machine, with your heart rate at 100 to 135", "2 to 3 minutes of foam rolling: quads, lats and calves. A lacrosse ball works for chest, shoulders and hamstrings", "Leg swings, front to back: 2 sets of 12 each leg", "Leg swings, side to side: 2 sets of 12 each leg", "Standing glute squeeze, as hard as you can: 2 sets of 15 seconds", "Prone trap raise: 2 sets of 15, feeling your mid back", "Cable external rotation: 2 sets of 15 each side", "Cable internal rotation: 2 sets of 15 each side", "Overhead shrug: 2 sets of 15, with a light squeeze at the top"],
            phases: [
                { n: "Weeks 1 to 4: strength base", from: 1, to: 4, days: keys[0], note: "Every week is the same, so you can see your weights go up." },
                { n: "Weeks 5 to 8: new exercises", from: 5, to: 8, days: keys[1], note: "Squat, bench and deadlift stay. Most other exercises change, and most sets get a little harder." }
            ],
            guide: [
                ["3, 4 or 5 days", ["All three have a similar amount of work, so pick the one you'll stick with. The author suggests 4 days if you can't decide.", WHAT[n][1], "How you space out the rest days matters much less than doing every workout."]],
                ["Getting stronger", ["New to lifting: keep the same weight for 3 weeks and work on your form.", "Lifting for 3 to 9 months: add a little every week. Even 5 pounds on the bar adds up fast.", "Longer than that: add weight when the same set feels a full RPE point easier than when you started with it."]],
                ["How hard to push", ["RPE 10 is failure. RPE 9 leaves 1 or 2 reps, and RPE 8 leaves 2 or 3.", "Brand new to lifting? Stay around RPE 5 to 7 until your form is solid."]],
                ["Warm-up sets", ["The first leg, chest, back and shoulder exercise of each workout gets 1 to 3 light sets, a bit heavier each time.", "If your arms still feel cold when you get to them, do one there too."]],
                ["Feel the muscle", ["On squats, deadlifts and overhead presses, think about doing the whole lift well.", "On the smaller exercises, think about squeezing the muscle you're working."]],
                ["Swaps", ["Only the exercises people most often need to change have swaps listed. You can still pick anything from the library.", "Keep the same sets, reps and rest when you swap."]],
                ["After week 8", ["Run it again, or do one of the other two versions."]]
            ]
        });
    });
})();
