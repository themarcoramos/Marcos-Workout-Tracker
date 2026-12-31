/* What each muscle does, how to train it, and which exercises work it. Used by the Muscles page (anatomy.js).
   The training advice comes from the programs and books in this app, reworded, with its source beside it.
   goal is hard sets a week for someone past their first year of lifting, from The Muscle Ladder.
   all: true counts sets that work the muscle as a helper, like squats for glutes. Without it, only its own exercises count. */
(function () {
    "use strict";
    var LADDER = "The Muscle Ladder", BTS = "Bodybuilding Transformation System", CHEST = "Chris Bumstead's chest guide", POWER = "Powerbuilding 3.0", ESS = "The Essentials Program", FUND = "The Fundamentals Program";
    var LIST = [
        { id: "chest", n: "Chest", goal: [8, 15], all: true, does: "Brings your arms forward and across your body, like pushing a door or giving a hug.",
          parts: [["Upper chest", "The part that starts at your collarbone.", "Incline presses and low-to-high flyes."],
                  ["Middle and lower chest", "The bigger part, from your breastbone and ribs.", "Flat presses, push-ups, dips and flyes."]],
          tips: [["Presses do most of the work. Flyes and the pec deck are a useful extra, not a must.", LADDER], ["If your upper chest lags, put the bench on a slight incline.", CHEST], ["Lower the weight over 2 to 4 seconds and get a real stretch at the bottom.", BTS]] },
        { id: "shoulders", n: "Shoulders", goal: [10, 20], does: "Lifts your arms in front of you, out to the sides and behind you.",
          parts: [["Front", "Lifts your arm forward and helps on every press.", "Chest and shoulder presses are usually enough."],
                  ["Side", "Lifts your arm out to the side. It's what makes shoulders look wide.", "Lateral raises and upright rows."],
                  ["Rear", "Pulls your arm back. Presses miss it.", "Reverse flyes, face pulls and pull-aparts."]],
          tips: [["Put your extra sets into the side and rear. Bench and overhead presses already cover the front.", LADDER], ["On lateral raises, reach out to the sides instead of up.", ESS], ["Rows work your rear delts, but bigger back muscles tend to take over. Give them an exercise of their own.", BTS]] },
        { id: "biceps", n: "Biceps", goal: [6, 10], only: "Only curls count toward this. Rows and pull-ups work your biceps too.", does: "Bends your elbow and turns your palm up, like picking up a grocery bag.",
          parts: [["Biceps", "Two heads that cross both your elbow and your shoulder.", "Palms-up curls, with your arms in different positions."],
                  ["Brachialis and brachioradialis", "One sits under the biceps, the other runs along the top of your forearm.", "Hammer curls and reverse curls."]],
          tips: [["Change your arm position between exercises: behind you on incline and Bayesian curls, at your sides standing, in front on a preacher bench.", LADDER], ["Rows and pull-ups are enough for a beginner. The longer you've trained, the more curls you need.", LADDER]] },
        { id: "triceps", n: "Triceps", goal: [6, 10], only: "Only triceps exercises count toward this. Every press works them too.", does: "Straightens your elbow, like pushing yourself up out of a chair.",
          parts: [["Long head", "The biggest one, along the back of your arm. It also crosses your shoulder.", "Overhead extensions, which stretch it, and skull crushers lowered behind your head."],
                  ["Side and inner heads", "The rest of the back of your arm. They only cross your elbow.", "Pushdowns, kickbacks, close-grip presses and dips."]],
          tips: [["Do both kinds: something overhead for the long head, plus a pushdown or kickback.", LADDER], ["Presses hit them hard too, so your own count will look low.", POWER]] },
        { id: "forearms", n: "Forearms", goal: [3, 8], does: "Closes your hand and bends your wrist, like hanging from a bar or opening a jar.",
          parts: [["Palm side", "Grips, and curls your wrist toward you.", "Wrist curls, dead hangs and carries."],
                  ["Top side", "Opens your hand and bends your wrist back.", "Wrist extensions, reverse curls and hammer curls."]],
          tips: [["Deadlifts, rows, curls and pull-ups already train your grip, so most people need little extra.", LADDER], ["If you want them bigger, train both sides, not just wrist curls.", LADDER]] },
        { id: "abs", n: "Abs", goal: [6, 10], does: "Curls your ribs toward your hips, twists you, and keeps your middle stiff under a heavy bar.",
          parts: [["Crunching down", "Your ribs move toward your hips, which works the upper part a little more.", "Cable, machine and weighted crunches."],
                  ["Curling up", "Your hips move toward your ribs, which works the lower part a little more.", "Leg raises and reverse crunches."],
                  ["Sides and bracing", "The obliques on your sides, and the deep layer that holds you still.", "Planks, side planks, wood choppers and Pallof presses."]],
          tips: [["Squats and deadlifts barely work them, so train them on their own.", LADDER], ["Do one of each: a weighted crunch and a leg raise.", LADDER], ["Split them over two days: crunches on one, a plank or leg raise on the other.", FUND], ["Whether they show depends mostly on body fat and genetics.", LADDER]] },
        { id: "lats", n: "Lats", goal: [10, 20], all: true, does: "Pulls your arms down and back, like climbing or starting a lawn mower.",
          parts: [["With your arms bent", "Your elbows drive down to your sides. Your biceps and upper back help.", "Pull-ups, chin-ups and pulldowns."],
                  ["With your arms straight", "Takes your biceps out of it.", "Pullovers and straight-arm pulldowns."]],
          tips: [["Rows work almost all of your back, lats included. Pullovers are the way to train lats alone.", LADDER], ["Think about driving your elbows down and in, not pulling with your hands.", ESS]] },
        { id: "upperback", n: "Upper back and traps", goal: [10, 20], all: true, does: "Pulls your shoulder blades back and up, like standing tall or shrugging.",
          parts: [["Middle back", "The middle and lower traps and the rhomboids. They squeeze your shoulder blades together.", "Rows of every kind and Kelso shrugs."],
                  ["Upper traps", "From your neck to your shoulders. They lift your shoulders up.", "Shrugs and upright rows."],
                  ["Neck", "Not counted in your sets here.", "Neck curls and side raises, if you want a thicker neck."]],
          tips: [["Upper traps get some work from deadlifts, rows and lateral raises. To really grow them, add shrugs.", LADDER], ["Start each row by squeezing your shoulder blades, then pull.", ESS], ["Shrug up and in, not straight up. That lines up better with your upper traps.", BTS], ["For a thicker neck, 3 sets of neck curls and 3 of extensions, once or twice a week, is enough to start.", BTS]] },
        { id: "lowerback", n: "Lower back", goal: null, all: true, does: "Holds your spine straight and brings you back up from a bend.",
          parts: [["Spinal erectors", "Two long columns, one on each side of your spine.", "Deadlifts, squats, Romanian deadlifts and 45° back extensions."]],
          tips: [["It works hard to keep you braced on squats and hip hinges, so most programs don't give it its own day.", LADDER], ["On Romanian deadlifts, push your hips back and keep your lower back flat.", ESS]] },
        { id: "glutes", n: "Glutes", goal: [10, 20], all: true, does: "Pushes your hips forward and your leg back or out, like climbing stairs or standing up.",
          parts: [["Gluteus maximus", "The big one. It straightens your hips.", "Squats, lunges, deadlifts, hip thrusts and glute bridges."],
                  ["Medius and minimus", "Smaller, on the upper side of your hip. They move your leg out and keep your hips level on one leg.", "Hip abductions, and one-leg work like split squats."],
                  ["Inner thighs", "Your adductors pull your legs together. They help on squats and lunges, and aren't counted here.", "The hip adduction machine."]],
          tips: [["Build on a squat and a hinge. Then add hip thrusts, which are hardest at the top, where squats are easiest.", LADDER], ["The upper side grows better with hip abductions than with squats and hinges.", LADDER]] },
        { id: "quads", n: "Quads", goal: [10, 15], all: true, does: "Straightens your knee, like standing up or kicking a ball.",
          parts: [["The three vasti", "The outer sweep, the teardrop by your knee, and the deep one between them.", "Squats, leg presses and lunges."],
                  ["Rectus femoris", "Down the middle of your thigh. It crosses your hip too, so squats don't train it well.", "Leg extensions, sissy squats and reverse Nordics."]],
          tips: [["Squats cover most of your quads. Add leg extensions, leaning back 20 to 45 degrees, for the rectus femoris.", LADDER], ["Go as deep as you can with good form. The stretched part counts most.", BTS]] },
        { id: "hams", n: "Hamstrings", goal: [8, 12], all: true, does: "Bends your knee and pushes your hips forward, like running or picking something up off the floor.",
          parts: [["Bending your knee", "Works all four heads. The short head only gets trained this way.", "Seated, lying and Nordic leg curls."],
                  ["Hinging at your hips", "Works the three longer heads in a deep stretch.", "Romanian and stiff-leg deadlifts, and good mornings."]],
          tips: [["Do a curl and a hinge. Hinges alone leave the short head out.", LADDER], ["In a 2021 study, seated leg curls grew hamstrings more than lying ones.", LADDER], ["They recover slowly. Most people struggle past 12 to 15 sets a week.", LADDER]] },
        { id: "calves", n: "Calves", goal: [6, 10], does: "Pushes you up onto your toes, like jumping or walking upstairs.",
          parts: [["Gastrocnemius", "The two bulges you can see. It crosses your knee, so your leg has to be straight.", "Standing calf raises and toe presses."],
                  ["Soleus", "Flat and wide, underneath. It takes over when your knee is bent.", "Seated calf raises."]],
          tips: [["Straight-leg raises hit both. Seated raises shift the work to the soleus.", LADDER], ["They grow slowly for most people. Training them regularly is what works.", LADDER], ["All the way up, a full stretch at the bottom, and no bouncing.", ESS]] }
    ];
    // Main muscle, its part (from 0), and the muscles that help: the exercises. Every library exercise is here once.
    var MAP = {
        "chest 0 shoulders triceps": "Bottom-Half Low Incline DB Press;Bottom-Half Low Incline Smith Machine Press;Bottom-Half Low Incline Barbell Press;Close-Grip Barbell Incline Press;Close-Grip DB Incline Press;High-Incline Smith Machine Press;Incline Barbell Bench Press;Incline DB Press;Incline Hammer Strength Press;Incline Machine Press;Incline Smith Machine Press;Landmine Chest Press;Low Incline DB Press;Low Incline Machine Press;Low Incline Smith Machine Press;Upper-Chest Cable Press;Decline Push-Up",
        "chest 0": "Incline Cable Fly;Incline DB Flye;Low-to-High Cable Fly;Flat-To-Incline DB Flye",
        "chest 1 shoulders triceps": "Straight-Bar Dip;Hindu Push-Up;Barbell Pin Bench Press;Barbell Floor Press;Bench Press;Close-Grip Machine Press;Close-Grip Push-Up;DB Bench Press;DB Bench Press (No Leg Drive);DB Floor Press;Decline Barbell Press;Decline DB Press;Decline Hammer Strength Press;Deficit Push-Up;Diamond Push-Up;Dip;Hex Press;Incline Push-Up;Kneeling Modified Push-Up;Larsen Press;Machine Chest Press;Machine Chest Press (No Leg Drive);Med-Ball Close Grip Push-Up;Mid-Chest Cable Press;Push-Up;Spoto Press;Smith Machine Bench Press;Weighted Dip;Paused Bench Press;Speed Bench Press;Paused Wide-Grip Bench Press",
        "chest 1": "Bottom-Half Seated Cable Fly;Bottom-Half DB Flye;Bottom-Half Pec Deck;Cable Crossover;Cable Crossover Ladder;Cable Fly 21's;DB Flye;High-to-Low Cable Fly;Mid Cable Fly;Pec Deck;Press-Around",
        "chest 1 lats": "DB Pullover",
        "shoulders 0 triceps": "Seated Smith Machine Shoulder Press;Cable Shoulder Press;Machine Shoulder Press;Overhead Press;Push Press;Seated Barbell Shoulder Press;Seated DB Shoulder Press;Standing DB Arnold Press;Pike Push-Up;Standing DB Shoulder Press",
        "shoulders 0": "Plate Front Raise",
        "shoulders 1": "Behind-the-Back Cable Lateral Raise;Cuffed High-Cable Lateral Raise;Band Lateral Raise;Cable Lateral Raise;Cable Y-Raise;Chest-Supported DB Lateral Raise;Chest-Supported DB Y-Raise;Constant-Tension Cable Lateral Raise;Constant-Tension Machine Lateral Raise;Cross-Body Cable Y-Raise;DB Front Raise + Lateral Raise;DB Lateral Raise;Hand-Height Cable Lateral Raise;High-Cable Lateral Raise;Incline DB Y-Raise;Lean-In Constant Tension DB Lateral Raise;Lying Incline DB Lateral Raise;Machine Lateral Raise",
        "shoulders 1 upperback": "Barbell Upright Row;Cable Upright Row;DB Upright Row",
        "shoulders 2": "1-Arm 45° Cable Rear Delt Flye;1-Arm Reverse Pec Deck;Bent-Over Reverse DB Flye;Lying Reverse DB Flye;Reverse Cable Flye;Reverse Pec Deck",
        "shoulders 2 upperback": "1-Arm Cable Face Pull;Band Pull-Apart;Face Pull;Omni-Direction Face Pull",
        "biceps 0": "Concentration Cable Curl;Seated Super-Bayesian High Cable Curl;Bottom-Half EZ-Bar Preacher Curl;Bottom-Half Machine Preacher Curl;Bottom-Half Incline DB Curl;Self-Resisted Curl;Backpack Curl;Band Curl;Alternating DB Curl;Barbell Curl;Bayesian Curl;Bottom-Half Bayesian Curl;Bottom-Half Preacher Curl;Bottom-Half Spider Curl;Cable Curl;Cable Curl 21's;Concentration Curl;DB Curl;DB Curl 21's;DB Preacher Curl;EZ-Bar Curl;EZ-Bar Curl 21's;EZ-Bar Modified Bicep 21's;EZ-Bar Preacher Curl;Incline DB Curl;Machine Preacher Curl;Seated DB Curl;Spider Curl;Strict Curl",
        "biceps 1 forearms": "Reverse DB Curl;Hammer Cheat Curl;Hammer Curl;Inverse Zottman Curl;Modified Zottman Curl;Preacher Hammer Curl;Reverse Barbell Curl;Rope Hammer Curl;Zottman Curl",
        "triceps 0": "Katana Triceps Extension;Overhead Cable Triceps Extension (Rope);Sphinx Push-Up;Band Overhead Triceps Extension;DB Floor Skull Crusher;DB French Press;DB Skull Crusher;Floor Skull Crusher;Overhead Cable Triceps Extension;Overhead DB Triceps Extension;Single-Arm DB Overhead Extension;Skull Crusher;Triceps Pressdown + Overhead Triceps Extension",
        "triceps 1": "Diverging Triceps Pressdown;Band Pushdown;Cross-Cable Triceps Extension;DB Triceps Kickback;Cable Rope Kickback;N1 Cross-Body Triceps Ext;Rope Pushdown;Single-Arm Cable Kickback;Single-Arm Triceps Pressdown;Triceps Pressdown",
        "triceps 1 chest shoulders": "Bench Dip;California Press;Close-Grip Bench Press;Close-Grip Dip;Seated Dip Machine;Barbell Pin Press;Smith Machine JM Press",
        "forearms 0": "Wrist Roller;Hand Gripper;Plate Pinch;Cable Wrist Curl;DB Wrist Curl;Dead Hang",
        "forearms 1": "Cable Wrist Extension;DB Wrist Extension",
        "abs 0": "Exercise Ball Crunch;Bicycle Crunch;Cable Crunch;Crunch;Decline Plate Crunch;Decline Sit-Up;Plate-Weighted Decline Sit-Up;Elbow-to-Knee Crunch;Machine Crunch;Plate-Weighted Crunch;Sit-Up;V-Up;GHR Sit-Up",
        "abs 1": "Modified Candlestick;Roman Chair Leg Raise;Bent-Knee Dragon Flag;Dragon Flag;Hanging Knee Raise;Hanging Leg Raise;Lying Leg Raise;Reverse Crunch;Roman Chair Crunch",
        "abs 2 shoulders": "Plank Shoulder Tap",
        "abs 2": "Hollow Hold;L-Sit;Exercise Ball Rollout;Ab Wheel Rollout;Cable Wood Chopper;DB Wood Chopper;LLPT Plank;Pallof Press;Plank;Russian Twist;Side Plank",
        "lats 0 upperback biceps": "Lean-Back Lat Pulldown;Lean-Back Machine Pulldown;Dual-Handle Lat Pulldown;Cross-Body Lat Pull-Around;Moto Row;1-Arm Cable Pulldown;1-Arm Half Kneeling Lat Pulldown;1-Arm Lat Pull-In;Chin-Up;Close-Grip Lat Pulldown;Close-Grip Pull-Up;Lat Pulldown;Machine Pulldown;Neutral-Grip Lat Pulldown;Neutral-Grip Pull-Up;Omni-Grip Lat Pulldown;Omni-Grip Pull-Up;Pull-Up;Underhand Lat Pulldown;Weighted Chin-Up;Weighted Pull-Up;Chest-to-Bar Pull-Up;Explosive High Pull-Up;Negative Pull-Up;Band-Assisted Pull-Up",
        "lats 0 upperback chest triceps": "Muscle-Up;Negative Muscle-Up;Kipping Muscle-Up Drill;Band-Assisted Muscle-Up",
        "lats 0 upperback lowerback": "Superman Lat Pulldown",
        "lats 1": "DB Lat Pullover;Machine Pullover;Bottom-Half DB Lat Pullover;Cable Lat Pullover;Straight-Arm Pulldown",
        "upperback 0 lats biceps": "Dual-Handle Elbows-Out Cable Row;Arm-Out Single-Arm DB Row;Cable Seated Row;Chest-Supported Machine Row;Chest-Supported T-Bar Row;Close-Grip Seated Cable Row;Helms Row;Incline Chest-Supported DB Row;Kneeling 1-Arm Cable Row;Kroc Row;Machine High Row;Machine Low Row;Meadows Row;OmniGrip Machine Row;Single-Arm DB Row;Single-Arm Cable Row;Wide-Grip Cable Row;Wide-Grip Machine Row;Inverted Row",
        "upperback 0 lats biceps lowerback": "Smith Machine Deficit Row;Deficit Pendlay Row;Backpack Row;Band Row;Barbell Row;DB Bent-Over Row;Pendlay Row;Pendlay Row + Barbell Row;Smith Machine Row;T-Bar Row;Underhand Barbell Row;Wide-Grip T-Bar Row",
        "upperback 0 shoulders": "Back Widow;Prone Y Raise;Reverse Snow Angel",
        "upperback 0": "Scapular Pull-Up;Incline DB Kelso Shrug;Kelso Shrug;Seated Cable Kelso Shrug",
        "upperback 1": "Wide-Grip Barbell Shrug;Seated DB Shrug;Trap Bar Shrug;Barbell Shrug;Cable Shrug-In;DB Shrug;Machine Shrug;Plate Shrug;Smith Machine Shrug",
        "upperback 2": "Head Harness Neck Curl;Head Harness Neck Extension;Plate Neck Extension;Plate Neck Curl;Side Neck Raise",
        "lowerback 0 glutes upperback": "Rack Pull",
        "lowerback 0 glutes": "Alternating Superman",
        "glutes 0": "Single-Leg Glute Bridge;Barbell Glute Bridge;Barbell Hip Thrust;Knee-Banded Hip Thrust;Cable Glute Kickback;Glute Bridge;Machine Glute Kickback;Machine Hip Thrust;Leg Extension Machine Hip Thrust;Single-Leg Hip Thrust",
        "glutes 0 hams": "Cable Pull-Through",
        "glutes 0 hams lowerback": "45° Hyperextension;Reverse Hyper;Seated Cable Deadlift",
        "glutes 0 hams lowerback upperback": "Deadlift;Deficit Deadlift;Pause Deadlift;Touch-and-Go Deadlift",
        "glutes 0 quads hams lowerback upperback": "Sumo Deadlift;Trap Bar Deadlift;Sumo Block Pull;Sumo Deficit Deadlift",
        "glutes 1": "Cable Hip Abduction;Banded Lateral Walk;Machine Hip Abduction;Standing Plate Abduction",
        "glutes 2": "Cable Hip Adduction;Copenhagen Hip Adduction;Machine Hip Adduction",
        "quads 0 glutes": "Smith Machine Static Lunge;Front-Foot Elevated Smith Lunge;Bottom-Half Smith Machine Squat;Bottom-Half Hack Squat;Bottom-Half DB Bulgarian Split Squat;Belt Squat;DB Static Lunge;Bodyweight Split Squat;Barbell Lunge;Bodyweight Reverse Lunge;Bodyweight Squat;Bulgarian Split Squat;DB Lunge;DB Reverse Lunge;DB Step-Up;Goblet Squat;Hack Squat;Heels-Elevated Squat;Knee-Banded Leg Press;Leg Press;Machine Squat;Pause DB Bulgarian Split Squat;Pause Hack Squat;Pendulum Squat;Pistol Squat;Single-Leg Leg Press;Smith Machine Lunge;Smith Machine Squat;Walking Lunge",
        "quads 0 glutes lowerback": "Anderson Squat;Barbell Box Squat;Front Squat;High-Bar Box Squat;Pause Squat;Squat",
        "quads 0": "Wall Sit",
        "quads 1": "Banded Leg Extension;Cable Leg Extension;Leg Extension;Reverse Nordic;Single-Leg Leg Extension;Sissy Squat",
        "hams 0 glutes": "Glute Bridge Walkout",
        "hams 0": "Standing Cable Leg Curl;DB Hamstring Curl;Exercise Ball Leg Curl;Glute-Ham Raise;Lying Leg Curl;Nordic Ham Curl;Seated Leg Curl;Single-Leg Seated Leg Curl;Single-Leg Lying Leg Curl;Single-Leg Exercise Ball Curl;Sliding Leg Curl;SLOW Seated Leg Curl (3 up, 3 down)",
        "hams 1 glutes lowerback": "Snatch-Grip RDL;Bodyweight Single-Leg RDL;Barbell RDL;DB RDL;Good Morning;Single-Leg DB RDL;Pin Good Morning;Stiff-Leg Deadlift;Trap Bar RDL",
        "calves 0": "Bottom-Half Standing Calf Raise;Single-Leg DB Calf Raise;DB Standing Calf Raise;Calf Raise Machine;Donkey Calf Raise;Leg Press Toe Press;Standing Barbell Calf Raise;Standing Calf Raise",
        "calves 1": "Seated Calf Raise",
        "none 0": "Bear Crawl;Box Jump;Burpee", "none 0 abs": "Mountain Climber", "none 0 forearms upperback": "Farmer's Walk", "none 0 glutes hams": "Kettlebell Swing", "none 0 quads glutes": "Squat Jump"
    };
    var UNCOUNTED = { "upperback 2": 1, "glutes 2": 1 };   // neck and inner thighs
    var BY = {}, ALIAS = {};
    Object.keys(MAP).forEach(function (k) {
        var w = k.split(" ");
        MAP[k].split(";").forEach(function (n) { BY[n.toLowerCase()] = { m: w[0] === "none" ? "" : w[0], p: +w[1], also: w.slice(2), skip: !!UNCOUNTED[w[0] + " " + w[1]] }; });
    });
    (window.EXERCISE_LIBRARY || []).forEach(function (e) { ALIAS[e.n.toLowerCase()] = e.n; (e.a || []).forEach(function (a) { ALIAS[a.toLowerCase()] = ALIAS[a.toLowerCase()] || e.n; }); });
    ALIAS["squat or machine squat"] = "Squat";   // how one Ultimate PPL day words it
    function real(name) { var n = window.WK.lift(name); return ALIAS[n.toLowerCase()] || n; }   // the library's spelling
    var WHOLE = { Chest: "chest", Shoulders: "shoulders", Biceps: "biceps", Triceps: "triceps", Forearms: "forearms", Quads: "quads", Calves: "calves", Core: "abs" };
    // Exercises you added yourself only have a muscle group, so for the two mixed ones go by the name.
    function works(name) {
        var hit = BY[real(name).toLowerCase()], g;
        if (hit) { return hit; }
        g = window.LIFT.info(name).g;
        g = g === "Back" ? (/pull-?up|chin-?up|pull-?down|pull-?over|\blats?\b/i.test(name) ? "lats" : "upperback") : g === "Hams & Glutes" ? (/curl|rdl|romanian|stiff|good morning|\bham/i.test(name) ? "hams" : "glutes") : WHOLE[g] || "";
        return { m: g, p: -1, also: [], skip: false };
    }
    function find(id) { return LIST.filter(function (m) { return m.id === id; })[0] || null; }
    // sets: { exercise: how many }. Returns { muscle: { own, help, n } }, where n is what counts toward the goal.
    function count(sets) {
        var out = {};
        LIST.forEach(function (m) { out[m.id] = { own: 0, help: 0, n: 0 }; });
        Object.keys(sets).forEach(function (x) {
            var w = works(x);
            if (w.m && !w.skip) { out[w.m].own += sets[x]; }
            w.also.forEach(function (a) { out[a].help += sets[x]; });
        });
        LIST.forEach(function (m) { var o = out[m.id]; o.n = o.own + (m.all ? o.help : 0); });
        return out;
    }
    window.MUSCLES = { list: LIST, find: find, works: works, real: real, count: count };
})();
