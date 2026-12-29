/* Jeff Nippard's Upper Lower, the 4 and 6 day versions. They share exercises, so both are built from the same list.
   Sets, reps, effort and rest follow the programs. The form cues are written for this app, not copied from them.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, the program's own video when it isn't the library's, which max its % goes by ]
    var MOVES = {
        squat: ["Squat", ["Hack Squat", "Smith Machine Squat", "Leg Press"], "Sit down between your hips, toes out a little, knees pushed outward. Use safeties.", "", "squat"],
        sldl: ["Stiff-Leg Deadlift", ["Barbell RDL", "Rack Pull"], "Take 4 seconds to lower. Hips stay high. Switch to an RDL if pulling from the floor feels off.", "https://youtu.be/_oyxCn2iSjU?t=47"],
        lunge: ["Walking Lunge", ["DB Step-Up", "Bulgarian Split Squat"], "Count reps for each leg."],
        seatedcurl: ["Seated Leg Curl", ["Lying Leg Curl", "Sliding Leg Curl"], "Squeeze your hamstrings at the bottom of every rep."],
        pullthrough: ["Cable Pull-Through", ["Barbell RDL", "Machine Glute Kickback"], "Push your hips back, then squeeze your glutes to stand."],
        calf66: ["Standing Calf Raise", ["Seated Calf Raise", "Leg Press Toe Press"], "Lower for 3 seconds on the first 6 reps. Do the last 6 without stopping."],
        crunch: ["Cable Crunch", ["Crunch", "V-Up", "Bicycle Crunch"], "Curl your spine as you come down."],
        bench: ["Bench Press", ["DB Bench Press", "Machine Chest Press", "Smith Machine Bench Press"], "Elbows at about 45 degrees, shoulder blades pinched, body tight. Use a spotter or safeties.", "", "bench"],
        pulldown: ["Lat Pulldown", ["Pull-Up", "Underhand Lat Pulldown"], "Drive your elbows down toward your sides."],
        ohp: ["Overhead Press", ["Seated Barbell Shoulder Press"], "Squeeze your glutes so you don't lean back.", "https://youtu.be/_RlRDWO2jfg?t=121"],
        press: ["Overhead Press", ["Seated Barbell Shoulder Press"], "Squeeze your glutes so you don't lean back.", "https://youtu.be/_RlRDWO2jfg?t=121", "press"],
        tbar: ["T-Bar Row", ["Chest-Supported Machine Row", "Kneeling 1-Arm Cable Row"], "The book uses a seated T-bar machine. Pinch your shoulder blades at the top and stay in control."],
        pauseincline: ["Incline DB Press", ["Incline Barbell Bench Press", "Deficit Push-Up"], "Hold the bottom for 3 seconds on every rep, whichever exercise you pick."],
        skull: ["Floor Skull Crusher", ["Skull Crusher", "Barbell Floor Press", "Smith Machine JM Press"], "Rest 5 seconds at each plus sign, then do 2 more. Same weight all the way."],
        deadlift: ["Deadlift", ["Sumo Deadlift"], "Lats tight, chest up. Pull the slack out of the bar before it leaves the floor.", "", "deadlift"],
        thrust: ["Barbell Hip Thrust", ["Barbell Glute Bridge", "45° Hyperextension"], "Squeeze hard at the top."],
        slowext: ["Leg Extension", ["Single-Leg Leg Extension"], "Lift with both legs, lower with one. 12 for each leg.", "https://youtu.be/7Pep2_4nhgE?t=578"],
        curl20: ["Lying Leg Curl", ["Seated Leg Curl", "Sliding Leg Curl"], "Smooth reps with no rest at the top or bottom."],
        pullup: ["Pull-Up", ["Lat Pulldown", "Neutral-Grip Pull-Up"], "Wide grip. Bring your chest to the bar.", "https://youtu.be/Hdc7Mw6BIEE?t=155"],
        incline: ["Incline Barbell Bench Press", ["Incline DB Press", "Incline Machine Press"], "Let your elbows flare a bit more than on flat bench.", "https://youtu.be/k1S_Any3NIA?t=475"],
        rows: ["Pendlay Row + Barbell Row", ["Cable Seated Row", "T-Bar Row"], "10 from a dead stop on the floor, then 10 regular bent-over rows with the same bar."],
        fly21: ["Cable Fly 21's", ["Mid Cable Fly", "DB Flye", "Pec Deck"], "7 in the top half, 7 in the bottom half, then 7 full reps."],
        facepull: ["Face Pull", ["Reverse Cable Flye", "Reverse Pec Deck"], "Pinch your shoulder blades together."],
        lateral: ["Machine Lateral Raise", ["DB Lateral Raise", "Cable Lateral Raise"], "After 12, cut the weight and do 12 more right away.", "https://www.youtube.com/watch?v=0o07iGKUarI"],
        dbcurl: ["DB Curl", ["Concentration Curl", "DB Preacher Curl"], "Turn your pinkies up as you curl."],
        deficit: ["Deficit Deadlift", ["Rack Pull"], "Stand on something about 2 inches high, like two 35 lb plates.", "", "deadlift"],
        legpress: ["Leg Press", ["Goblet Squat", "Walking Lunge"], "Feet low on the platform. Set the safety stops."],
        legpress20: ["Leg Press", ["Goblet Squat", "Walking Lunge"], "Keep moving. No pause between reps. Set the safety stops."],
        seatedcalf: ["Seated Calf Raise", ["Standing Calf Raise", "Leg Press Toe Press"], "Keep moving, and push up onto your toes."],
        legraise: ["Hanging Leg Raise", ["Hanging Knee Raise", "Lying Leg Raise"], "Curl your hips up at the top.", "https://youtu.be/2RrGnjxSsiA?t=247"],
        slowrow: ["Close-Grip Seated Cable Row", ["Wide-Grip Cable Row", "Single-Arm DB Row"], "Take 2 seconds to let the weight back.", "https://youtu.be/FbWfA_s0XL8?t=273"],
        closerow: ["Close-Grip Seated Cable Row", ["Wide-Grip Cable Row", "Single-Arm DB Row"], "Think elbows down and in, to hit your lats.", "https://youtu.be/FbWfA_s0XL8?t=273"],
        chestpress: ["Machine Chest Press", ["DB Bench Press", "Push-Up"], "Squeeze your chest on every rep."],
        kickback: ["Single-Arm Cable Kickback", ["Triceps Pressdown"], "Lock out and squeeze."],
        bulgarian: ["Bulgarian Split Squat", ["Smith Machine Lunge", "Walking Lunge"], "Back foot about a foot off the floor. Count reps for each leg."],
        ext: ["Leg Extension", ["Sissy Squat", "Goblet Squat"], "Tense your quads at the top."],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction"], "Squeeze your glutes at the widest point.", "https://youtu.be/zfUWbpdjczg"],
        dbrow: ["Single-Arm DB Row", ["Kneeling 1-Arm Cable Row", "Incline Chest-Supported DB Row"], "Brace on a bench. Keep your elbow close to your side."],
        pecdeck: ["Pec Deck", ["Mid Cable Fly", "DB Flye"], "Squeeze your chest as your arms meet."],
        revfly: ["Bent-Over Reverse DB Flye", ["Reverse Pec Deck", "Reverse Cable Flye"], "Lead with your elbows and pinch your shoulder blades."],
        raises: ["DB Front Raise + Lateral Raise", ["DB Lateral Raise"], "15 to the front, then 15 out to the sides."],
        curl21: ["EZ-Bar Curl 21's", ["EZ-Bar Curl", "DB Curl 21's", "Cable Curl 21's"], "7 in the bottom half, 7 in the top half, then 7 full reps."],
        bandpress: ["Knee-Banded Leg Press", ["Leg Press"], "Band just above your knees. Push your knees out against it."],
        slide: ["Sliding Leg Curl", ["Lying Leg Curl", "Seated Leg Curl"], "Heels on sliders or a towel, hips up the whole time."],
        calf: ["Standing Calf Raise", ["Seated Calf Raise", "Leg Press Toe Press"], "Full stretch, then all the way up onto your toes."],
        plank: ["Plank", ["Pallof Press"], "Brace your abs. Put your seconds in the Reps box.", "https://youtu.be/1G0y8D5rFDc?t=111"],
        underpull: ["Underhand Lat Pulldown", ["Chin-Up", "Lat Pulldown"], "Pull your elbows in tight to your sides."],
        highrow: ["Machine High Row", ["Incline Chest-Supported DB Row", "Cable Seated Row"], "Let your lats stretch fully at the top."],
        pushup: ["Push-Up", ["Machine Chest Press"], "As many as you can with 2 left in the tank.", "https://youtu.be/-MRNjTr6xrE?t=715"],
        ropeext: ["Overhead Cable Triceps Extension", ["Triceps Pressdown"], "One arm at a time. Help with your free hand going up, then lower slowly without it."],
        stepup: ["DB Step-Up", ["Walking Lunge", "Single-Leg Leg Press"], "Box high enough that your thigh is about level. Count reps for each leg."],
        hyper: ["Reverse Hyper", ["Glute-Ham Raise", "Cable Pull-Through", "Machine Glute Kickback"], "Squeeze your glutes at the top."],
        oneext: ["Single-Leg Leg Extension", ["Leg Extension"], "12 for each leg."],
        cableabduct: ["Cable Hip Abduction", ["Machine Hip Abduction"], "Stand tall and squeeze your glute. Count reps for each leg."],
        row: ["Barbell Row", ["Cable Seated Row", "T-Bar Row"], "Pull the bar to your upper abs."],
        floorpress: ["Barbell Floor Press", ["DB Bench Press", "Machine Chest Press"], "Squeeze your chest. Use safeties or a spotter."],
        bandpull: ["Band Pull-Apart", ["Face Pull", "Reverse Pec Deck"], "Pinch your shoulder blades. Leave weight blank."],
        arnold: ["Standing DB Arnold Press", ["Seated DB Shoulder Press", "Machine Shoulder Press"], "Start with palms facing you and turn them forward as you press."],
        hammer: ["Hammer Curl", ["Reverse Barbell Curl", "Rope Hammer Curl"], "Take 3 seconds to lower.", "https://youtu.be/Kd3tbUnbueU"],
        goodmorning: ["Good Morning", ["Barbell RDL", "Reverse Hyper", "Glute-Ham Raise"], "Start light. Push your hips back and keep your back flat.", "https://youtu.be/f23vXjoG2e8?t=119"],
        shoulder: ["Machine Shoulder Press", ["Seated DB Shoulder Press"], "Don't pause between reps."],
        front: ["Front Squat", ["Goblet Squat"], "Stay as upright as you can."],
        closegrip: ["Close-Grip Bench Press", ["Barbell Floor Press"], "Hands about shoulder width apart. Use a spotter or safeties.", "https://youtu.be/xGfUcV11x5g"],
        bandrow: ["Chest-Supported Machine Row", ["Incline Chest-Supported DB Row"], "Loop a band around the handles if you have one. Pinch at the top.", "https://www.youtube.com/watch?v=9B-5irFdB3c&t=388s"],
        platecrunch: ["Plate-Weighted Crunch", ["Cable Crunch"], "Curl your spine as you come up.", "https://youtu.be/2RrGnjxSsiA?t=124"],
        neutral: ["Neutral-Grip Pull-Up", ["Neutral-Grip Lat Pulldown", "Chin-Up"], "When you hit the effort target, add 2 reps where you only lower yourself, slowly. Log the full reps.", "https://youtu.be/Zr8hHd2Q2Eo?t=17"],
        dip: ["Dip", ["Seated Dip Machine", "Close-Grip Bench Press"], "Lean forward a little, elbows at about 45 degrees.", "https://youtu.be/yN6Q1UI_xkE?t=75"],
        bandtbar: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row"], "Add a band if you have one. Pull your shoulder blades all the way back."],
        underrow: ["Underhand Barbell Row", ["Barbell Row", "Underhand Lat Pulldown"], "Palms up, elbows sweeping back past your sides."],
        pushpress: ["Push Press", ["Overhead Press", "Machine Shoulder Press"], "Use a small knee dip to start it, then lower under control.", "https://www.youtube.com/watch?v=ep30avTSMB0&t=177s"],
        upright: ["Cable Upright Row", ["Machine Lateral Raise", "Face Pull"], "The book does these lying down."],
        hyper45: ["45° Hyperextension", ["Reverse Hyper", "Glute-Ham Raise"], "The book holds a barbell for these. Keep your back flat."],
        onepull: ["1-Arm Cable Pulldown", ["1-Arm Half Kneeling Lat Pulldown"], "Lean away for the stretch, then crunch toward the working arm."],
        california: ["California Press", ["Smith Machine JM Press", "Skull Crusher"], "Press up like a close-grip bench, lower like a skull crusher."]
    };
    // The slot you fill with your own weak point: [ body part, [ [ exercise, how to do it ] ] ]
    var UPPER = [
        ["Chest", [["Mid Cable Fly", "Turn the last part of each set into a drop set."], ["Cable Fly 21's", "7 top half, 7 bottom half, 7 full."]]],
        ["Lats", [["Lat Pulldown", "8 overhand, then 8 underhand."], ["Cable Lat Pullover", "Finish each set with a drop set."], ["Cable Seated Row", "8 with elbows out, then 8 with elbows in."]]],
        ["Biceps", [["Alternating DB Curl", "Hold the dumbbell off-center so it wants to turn your palm down, and fight it."], ["EZ-Bar Curl", "8 palms down, then 8 palms up."], ["DB Curl", "Help the weight up with your other hand, then lower it slowly on your own."]]],
        ["Triceps", [["Single-Arm Cable Kickback", "As 21's: 7 top half, 7 bottom half, 7 full."], ["California Press", "Press up like a close-grip bench, lower like a skull crusher."], ["Skull Crusher", "Have a partner push gently as you lower it. On your own, just lower it slowly."]]],
        ["Shoulders", [["Cable Lateral Raise", "As 21's: 7 top half, 7 bottom half, 7 full."], ["DB Shrug", "Go straight from shrugs into lateral raises."], ["DB Lateral Raise", "Front, side, then bent-over raises with no rest."]]],
        ["Traps", [["Barbell Shrug", "Pause at the top."], ["Chest-Supported DB Y-Raise", "Mix three arm paths: T, Y and straight overhead."], ["Face Pull", "Go straight from face pulls into elbows-out rows."]]],
        ["Forearms", [["Hammer Curl"], ["Reverse Barbell Curl", "An EZ-bar is easier on your wrists."], ["DB Wrist Curl"], ["Farmer's Walk", "Walk until your grip is nearly gone."]]],
        ["Neck", [["Plate Neck Curl", "Start very light. Slow reps, and stop if anything hurts."], ["Side Neck Raise", "Start very light. Slow reps, and stop if anything hurts."]]]
    ];
    var LOWER = [
        ["Quads", [["Leg Extension"], ["Single-Leg Leg Press"], ["Sissy Squat"], ["Goblet Squat", "Keep moving, with no pause at the top."]]],
        ["Hamstrings", [["Lying Leg Curl"], ["Glute-Ham Raise"], ["Exercise Ball Leg Curl"], ["Seated Leg Curl", "Lift with both legs, lower with one."]]],
        ["Glutes", [["Barbell Hip Thrust", "Add a band, or keep moving with no pause."], ["Walking Lunge"], ["Machine Hip Abduction", "Finish each set with a drop set."]]],
        ["Calves", [["Standing Calf Raise"], ["Seated Calf Raise"]]],
        ["Abs", [["Bicycle Crunch"], ["Hanging Leg Raise"], ["V-Up"]]]
    ];
    /* Each program has 3 waves, each wave its workouts, each workout its exercises:
         short name | warm-up sets | sets | reps | effort (RPE, or % of your max) | rest in minutes
       Commas give the 3 weeks of a wave. ">" means go straight to the next exercise. */
    var FOUR = [
        [   // weeks 1 to 3
            ["squat|3|4|4,5,6|75%|3–4", "sldl|2|3|10|7,8,9|2–3", "lunge|0|3|15|8,8,9|2–3", ">seatedcurl|0|3|15|9|0", "pullthrough|0|3|15|9|1–2", "calf66|0|4|6+6|8,8,9|1–2", "crunch|0|4|30|8,8,9|1–2"],
            ["bench|3|4|6,7,8|70%|2–3", "pulldown|2|3|10|8,8,9|2–3", "ohp|2|3,4,4|10|7,7,8|2–3", "tbar|1|3|12|8|2–3", "pauseincline|1|3|8|7,8,9|2–3", "skull|1|3|8+2+2|9|1–2", "upper|0|3|15–20|9|1–2"],
            ["deadlift|3|2,3,4|5|80%|3–5", "squat|3|3|8|70%|3–4", "thrust|2|4|12|8,8,9|2–3", "slowext|0|3|12|8|1–2", "curl20|0|3|20|8,8,10|1–2", "lower|0|3|15–20|9|1–2"],
            ["pullup|1|3,4,5|6|7,8,9|2–3", "incline|2|4|8|7–8|2–3", "rows|1|3|10+10|8,9,9|2–3", ">fly21|0|3|7+7+7|8,8,9|0", "facepull|0|3|15|8,8,9|1–2", "lateral|1|3,3,4|12|9|1–2", "dbcurl|0|3|15|8,9,9|1–2", "upper|0|3|15–20|9|1–2"]
        ],
        [   // weeks 4 to 6
            ["squat|3|4|4,5,6|77.5%|3–4", "deficit|2|2|6|70%|2–3", "legpress|2|4|10|7,8,8|2–3", ">seatedcurl|0|2|12|9|0", "pullthrough|0|2|12|9|1–2", "seatedcalf|0|2|20|8,9,9|1–2", "legraise|0|4|12|8,8,9|1–2"],
            ["bench|3|4|6|72.5%|2–3", "pulldown|2|3|8|8|2–3", "ohp|2|3,4,4|8|7,7,8|2–3", "slowrow|0|3|15|8,9,9|2–3", "chestpress|1|3|15|7,8,8|2–3", "kickback|1|3|15|9|1–2", "upper|0|3|15–20|9|1–2"],
            ["deadlift|3|2,3,4|5|82.5%|3–5", "squat|3|3|8|72.5%|3–4", "bulgarian|2|3|15|8|2–3", ">ext|0|3|20|8,8,10|0", "curl20|0|2|20|8|1–2", "abduct|0|3|15|8,8,9|1–2", "lower|0|3|15–20|9|1–2"],
            ["pullup|1|3,4,5|6|7,8,9|2–3", "incline|2|4|8|7–8|2–3", "dbrow|1|3|12|8,8,9|1–2", "pecdeck|0|3|15|8,8,9|1–2", "revfly|0|3|15|8,8,9|1–2", "raises|1|3,3,4|15+15|9|1–2", "curl21|0|3|7+7+7|8,9,10|1–2", "upper|0|3|15–20|9|1–2"]
        ],
        [   // weeks 7 to 9
            ["squat|3|4|4,5,6|80%|3–4", "thrust|2|3|10|8|2–3", "bandpress|2|3|20|8|2–3", "slide|0|2|15|8|1–2", "lunge|0|3|15|8|2–3", "calf|1|3|10|8|1–2", "plank|0|4|30 sec|7,7,8|1–2"],
            ["bench|3|4|6,7,8|75%|2–3", "underpull|2|3|12|8|2–3", "ohp|2|3,4,4|6|7,7,8|2–3", "highrow|0|2|12|8|2–3", "pushup|0|3|AMRAP|8|1–2", "ropeext|1|4|10|9|1–2", "upper|0|3|15–20|9|1–2"],
            ["deadlift|3|2,3,4|5|85%|3–5", "squat|3|3|8|75%|3–4", ">stepup|2|3|12|9|0", "hyper|0|3|15|9|1–2", "oneext|0|2|12|8|1–2", "cableabduct|1|3|10|8|1–2", "lower|0|3|15–20|9|1–2"],
            ["pullup|1|3,4,5|6|7|2–3", "incline|2|4|8|7–8|2–3", "row|1|3|10|8|2–3", "floorpress|1|3|10|7|2–3", "bandpull|0|2|30|8|1–2", "arnold|1|3,3,4|15|8|1–2", "hammer|0|3|10|8|1–2", "upper|0|3|15–20|9|1–2"]
        ]
    ];
    var SIX = [
        [   // weeks 1 to 3
            ["squat|3|3|4,5,6|75%|3–4", "sldl|2|3|10|7,8,9|2–3", "legpress20|1|2|20|8,8,9|2–3", "goodmorning|2|3|8|7,8,8|1–2", "calf66|0|4|6+6|8,9,9|1–2", "crunch|0|3|30|8,8,9|1–2"],
            ["bench|3|3|6,7,8|70%|2–3", "pulldown|2|3|10|8,8,9|2–3", "pauseincline|1|3|8|7,8,9|2–3", "rows|1|3|10+10|8,9,9|2–3", "shoulder|1|2|12|8,9,9|1–2", "lateral|1|3|12|9|1–2", "upper|0|2–3|15–20|9,9,10|1–2"],
            ["deadlift|3|2,3,4|5|80%|3–5", "front|3|3|8,9,10|6–7|3–4", "thrust|2|3|12|8,8,9|2–3", "curl20|0|3|20|8,8,10|1–2", "slowext|0|3|12|8|1–2", "lower|0|2–3|15–20|9|1–2"],
            ["press|3|2,3,4|4|75%|2–3", "pullup|1|3,4,5|6|7,8,9|2–3", "closegrip|2|3|10,11,12|7–8|2–3", "closerow|1|3|15|8,9,9|2–3", "fly21|0|3|7+7+7|8,8,9|1–2", "bandrow|0|2|20|8,8,9|1–2", "dbcurl|0|3|15|8,9,10|1–2", "upper|0|2–3|15–20|9,9,10|1–2"],
            ["squat|3|3|8|70%|3–4", "lunge|0|3|15|8,8,9|2–3", ">seatedcurl|0|3|15|9|0", "pullthrough|0|3|15|9|1–2", "abduct|0|3|15|8,8,9|1–2", "platecrunch|0|3|10|7,7,8|1–2"],
            ["incline|2|3|8|7–8|2–3", "neutral|1|3|AMRAP|8,8,10|2–3", "dip|1|3|10|8,8,9|2–3", "tbar|1|3|12|8,8,9|2–3", "ohp|2|3|12|8|1–2", "skull|1|3|8+2+2|9|1–2", "upper|0|2–3|15–20|9,9,10|1–2"]
        ],
        [   // weeks 4 to 6
            ["squat|3|3|4,5,6|77.5%|3–4", "deficit|2|2|6|70%,8,70%|2–3", ">legpress|2|2|15|8,8,9|0", "ext|0|2,2,3|15|8|1–2", "seatedcalf|0|2|20|8,9,9|1–2", "legraise|0|3|12|8,8,9|1–2"],
            ["bench|3|3|6,7,8|72.5%|2–3", "pulldown|2|3|10|8,8,9|2–3", "chestpress|1|3|15|7,8,8|2–3", "slowrow|0|3|15|8,9,9|2–3", "shoulder|1|2|12|8,9,9|1–2", "raises|1|3|15+15|9|1–2", "upper|0|2–3|15–20|9,9,10|1–2"],
            ["deadlift|3|2,3,4|5|82.5%|3–5", "front|3|3|8,9,10|6–7|3–4", "bulgarian|2|3|15|8,8,9|2–3", ">ext|0|3|20|8,8,10|0", "curl20|0|3|20|8|1–2", "lower|0|2–3|15–20|9,9,10|1–2"],
            ["press|3|2,3,4|4|77.5%|2–3", "pullup|1|3,4,5|6|7,8,9|2–3", "closegrip|2|3|10,11,12|7–8|2–3", "bandtbar|1|3|12|8,9,9|2–3", "pecdeck|0|3|15|8,8,9|1–2", "dbrow|1|2|12|8,8,9|1–2", "curl21|0|3|7+7+7|8,9,10|1–2", "upper|0|2–3|15–20|9,9,10|1–2"],
            ["squat|3|3|8|72.5%|3–4", "lunge|0|3|15|8,8,9|2–3", ">seatedcurl|0|3|15|9|0", "pullthrough|0|3|15|9|1–2", "abduct|0|3|15|8,8,9|1–2", "platecrunch|0|3|10|7,7,8|1–2"],
            ["incline|2|3|8|7–8|2–3", "neutral|1|3|AMRAP|8,8,10|2–3", "dip|1|3|10|8,8,9|2–3", "underrow|1|3|15|8,8,9|2–3", "pushpress|1|3|6|8|1–2", "kickback|1|3|15|9|1–2", "upper|0|2–3|15–20|9,9,10|1–2"]
        ],
        [   // weeks 7 to 9
            ["squat|3|3|4,5,6|80%|3–4", "thrust|2|2|10|8|2–3", "legpress|2|2|15|8|2–3", "hyper45|0|3|10|8|1–2", "calf|1|3|10|8|1–2", "legraise|0|3|12|8|1–2"],
            ["bench|3|3|6,7,8|75%|2–3", "underpull|2|3|12|8|2–3", "floorpress|1|3|10|7|2–3", "highrow|0|3|12|8|2–3", "arnold|1|2|15|8|1–2", "upright|0|3|20|9|1–2", "upper|0|2–3|15–20|9|1–2"],
            ["deadlift|3|2,3,4|5|85%|3–5", "front|3|3|8,9,10|6–7|3–4", "bandpress|2|3|20|8|2–3", "oneext|0|3|12|8|1–2", "slide|0|3|15|8|1–2", "lower|0|2–3|15–20|9|1–2"],
            ["press|3|2,3,4|4|80%|2–3", "pullup|1|3,4,5|6|7|2–3", "closegrip|2|3|10,11,11|7–8|2–3", "row|1|3|10|8|2–3", "pushup|0|2|AMRAP|8|1–2", "bandpull|0|2|30|8|1–2", "hammer|0|3|10|8|1–2", "upper|0|2–3|15–20|9|1–2"],
            ["squat|3|3|8|75%|3–4", "lunge|0|3|15|8|2–3", ">stepup|2|3|12|9|0", "hyper|0|3|15|9|1–2", "cableabduct|1|3|10|8|1–2", "plank|0|3|30 sec|7|1–2"],
            ["incline|2|3|8|7–8|2–3", "onepull|1|3|12|8|2–3", "california|1|3|10|8|2–3", "closerow|1|3|20|8|2–3", "ohp|2|3|10|8|1–2", "ropeext|1|3|10|9|1–2", "upper|0|2–3|15–20|9|1–2"]
        ]
    ];

    var REST = { "1–2": 120, "2–3": 180, "3–4": 240, "3–5": 240 };
    function at(cell, i) { var c = cell.split(","); return c.length > 1 ? c[i] : cell; }
    function weak(upper) {
        var list = upper ? UPPER : LOWER, names = [], tips = {};
        list.forEach(function (g) { g[1].forEach(function (x) { names.push(x[0]); if (x[1]) { tips[x[0]] = x[1]; } }); });
        return { n: upper ? "Upper Body Weak Point" : "Lower Body Weak Point", u: names, tips: tips, pick: "Choose your weak point",
            groups: list.map(function (g) { return [g[0], g[1].map(function (x) { return x[0]; })]; }),
            c: "Pick one exercise for a muscle that lags behind, and keep it for all 9 weeks. Focus on feeling that muscle work." };
    }
    function exercise(row, i, all, week) {
        var r = row.split("|"), key = r[0].replace(">", ""), m = MOVES[key], ex, s = [], k;
        var sets = at(r[2], week), reps = at(r[3], week), effort = at(r[4], week), rest = at(r[5], week);
        if (m) { ex = { n: m[0], u: m[1], c: m[2], v: m[3], max: /%/.test(effort) ? m[4] : "" }; } else { ex = weak(key === "upper"); }
        if (r[1] !== "0") { s.push(["warm", r[1] + (r[1] === "1" ? " set" : " sets")]); }
        for (k = 1; k <= +sets.slice(-1); k++) {
            s.push(["work", reps, /%/.test(effort) ? effort + " of max" : "RPE " + effort + (k > parseInt(sets, 10) ? ", optional" : "")]);
            if (key === "lateral") { s.push(["drop", "12", "", undefined, 0.6]); }
        }
        ex.s = s; ex.t = REST[rest] || 120;
        if (rest === "0") { ex.t = REST[at(all[i + 1].split("|")[5], week)]; ex["with"] = ["first", MOVES[all[i + 1].split("|")[0]][0]]; } else { ex.tt = rest; }
        if (i && all[i - 1].charAt(0) === ">") { ex["with"] = ["second", MOVES[all[i - 1].split("|")[0].slice(1)][0]]; }
        return ex;
    }
    function days(waves, names) {   // "d1-4" is day 1 in week 4
        var out = {};
        waves.forEach(function (wave, w) {
            wave.forEach(function (day, d) {
                for (var i = 0; i < 3; i++) {
                    (function (i) { out["d" + (d + 1) + "-" + (w * 3 + i + 1)] = { n: names[d], ex: day.map(function (row, x) { return exercise(row, x, day, i); }) }; })(i);
                }
            });
        });
        return out;
    }
    function program(id, name, sub, about, waves, names, max, week) {
        var keys = names.map(function (x, i) { return "d" + (i + 1); });
        return {
            id: id, n: name, sub: sub, by: "Jeff Nippard", about: about, days: days(waves, names), max: max, warmFor: "5 to 10 min",
            note: id === "ul6" ? "The 6-day version doesn't say how many warm-up sets to do for most exercises, so those come from the 4-day version." : "",
            warm: ["5 to 10 minutes of easy cardio, enough to break a light sweat", "2 to 3 minutes of foam rolling, if you have a roller", "Lower days: leg swings front to back and side to side, 12 each way, and two 15-second glute squeezes", "Upper days: cable external and internal rotations, 15 each side, and 15 light overhead shrugs"],
            phases: [
                { n: "Weeks 1 to 3", from: 1, to: 3, days: keys, note: "Week 1 is meant to feel easy. Week 3 is hard." },
                { n: "Weeks 4 to 6", from: 4, to: 6, days: keys, note: "New exercises, and your main lifts go up 2.5% of your max. Week 4 eases off again." },
                { n: "Weeks 7 to 9", from: 7, to: 9, days: keys, note: "New exercises again, and another 2.5%. Week 7 is the easier one." }
            ],
            guide: [
                ["Your week", week],
                ["Is it for you?", ["It suits you best after 2 to 5 years of serious training.", "It's built to follow Ultimate PPL, but you can run them in either order."]],
                ["Your main lifts", ["These use a percentage of your one-rep max, rounded to the nearest 5 lb.", "In each 3-week stretch the weight mostly stays the same while you add a rep or a set. Then the weight goes up.", "Don't go heavier just because an easy week feels easy. It sets up the hard ones.", "Keep every rep of these clean. Push yourself on the smaller exercises instead."]],
                ["Finding your max", ["You don't have to test it. Take a recent hard set of 6 reps or fewer and use the calculator above.", "If you do test, use a spotter, and rest at least 2 days before week 1."]],
                ["Everything else", ["RPE 8 means 2 reps left, RPE 9 means 1, and RPE 10 means none.", "Lower every rep under control and use the full range.", "A little momentum is fine on small exercises, as long as you control the way down."]],
                ["Weak points", ["Choose 2 or 3 muscles before you start, and stick with them for all 9 weeks.", "Do one exercise for one muscle each time, not the whole list.", "Your pick carries over to later workouts until you change it."]],
                ["Special sets", ["Plus signs mean parts of one set. 10+10 is two exercises back to back.", "21's: 7 half reps, 7 of the other half, then 7 full reps.", "Drop set (D): cut the weight and keep going with no rest.", "Superset: go straight to the next exercise, then rest."]],
                ["Soreness and swaps", ["Being a little sore is fine. Warm up longer.", "If pain stops you moving fully, skip that exercise and make up the sets later in the week.", "The arrows by an exercise's name show replacements."]],
                ["Eating and cardio", ["You'll grow best eating slightly above maintenance.", "Get 0.8 to 1 gram of protein per pound of body weight.", "To lose fat, start with food. Keep cardio to 1 to 4 easy sessions of 20 to 30 minutes, with hard intervals once or twice a week at most."]],
                ["After week 9", ["Work out new maxes and run it again, or switch to Ultimate PPL."]]
            ]
        };
    }
    var ABOUT = "Builds size and strength over 9 weeks. Squats, bench and deadlifts follow a set percentage of your max, and effort rises and falls every 3 weeks so you can recover.";
    var last = window.PLANS.length - 1;   // the once-a-week chest day stays at the end
    window.PLANS.splice(last, 0,
        program("ul4", "Upper Lower, 4 days", "9 weeks, 4 workouts a week", ABOUT, FOUR, ["Lower 1", "Upper 1", "Lower 2", "Upper 2"], ["squat", "bench", "deadlift"],
            ["Lower, upper, lower, upper, in that order.", "The program doesn't set rest days. A common way is two days on, one off, two on, two off."]),
        program("ul6", "Upper Lower, 6 days", "9 weeks, 6 workouts a week", ABOUT.replace("Squats, bench and deadlifts follow", "Squats, bench, deadlifts and overhead press follow"), SIX, ["Lower 1", "Upper 1", "Lower 2", "Upper 2", "Lower 3", "Upper 3"], ["squat", "bench", "deadlift", "press"],
            ["Lower and upper days take turns, 3 of each.", "Rest on day 7. One extra rest day won't set you back."]));
})();
