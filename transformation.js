/* Jeff Nippard's Bodybuilding Transformation System: 12 weeks, 5 days a week, in 2 versions, beginner and intermediate to advanced.
   Sets, reps, effort, rest and swaps follow the program. The form cues are written for this app, not copied from it.
   Weeks 1 to 5 share their exercises, and so do weeks 6 to 12. Only the sets and effort change inside each part.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, swaps, cue, the program's own video ]
    var MOVES = {
        incline: ["Incline Barbell Bench Press", ["Incline DB Press", "Incline Machine Press"], "Bench at 45 degrees. Pause for a second at the bottom without relaxing. Use a spotter or safeties.", "vqQ9ok0dEgk"],
        ladder: ["Cable Crossover Ladder", ["Pec Deck", "Bottom-Half DB Flye"], "One set with the cables low, one in the middle, one high. Doing fewer than three sets? Pick the heights you like best.", "0TP9kVcWGic"],
        pullup: ["Pull-Up", ["Lat Pulldown", "Dual-Handle Lat Pulldown"], "Wide overhand grip, about 1.5 times shoulder width. Lower for 2 to 3 seconds. Use assistance or add weight to fit the reps.", "yGnp0HU8BnA"],
        raise: ["High-Cable Lateral Raise", ["Cuffed High-Cable Lateral Raise", "Lean-In Constant Tension DB Lateral Raise"], "Lift with the side of your shoulder, not your grip or traps.", "MnMux3Wc0Ac"],
        pendlay: ["Deficit Pendlay Row", ["Smith Machine Row", "Single-Arm DB Row"], "Stand on a bumper plate for a bigger stretch, and touch your body with the bar every rep.", "MmuyHKYCLps"],
        over: ["Overhead Cable Triceps Extension", ["Overhead Cable Triceps Extension (Rope)", "DB Skull Crusher"], "Use a bar. You can pause for up to a second in the stretch.", "9_I1PqZAjdA"],
        bayes: ["Bayesian Curl", ["Seated Super-Bayesian High Cable Curl", "Incline DB Curl"], "Both arms at once. If one arm is smaller, go one at a time, weaker arm first, then match its reps with the other.", "CWH5J_7kzjM"],
        lying: ["Lying Leg Curl", ["Seated Leg Curl", "Nordic Ham Curl"], "Set the machine for the biggest stretch you can get. Keep your hips down.", "sX4tGtcc62k"],
        smith: ["Smith Machine Squat", ["Bulgarian Split Squat", "Squat"], "Feet 3 to 6 inches in front of you, so you lean back into the bar. Heels lifting? Move them forward. Slipping, or your back rounding? Bring them back. Set the stops.", "J2D2J7RO_tA"],
        rdl: ["Barbell RDL", ["DB RDL", "Snatch-Grip RDL"], "Stay in the bottom three quarters of the rep to keep the tension on. The set is over if your back starts to round.", "3fJwfg51cv0"],
        ext: ["Leg Extension", ["Reverse Nordic", "Sissy Squat"], "Seat back as far as is comfortable. Pull yourself down into it with the handles, and lower for 2 to 3 seconds.", "uFbNtqP966A"],
        calf: ["Standing Calf Raise", ["Seated Calf Raise", "Leg Press Toe Press"], "Pause 1 to 2 seconds at the bottom, then roll up over the balls of your feet.", "6lR2JdxUh7w"],
        crunch: ["Cable Crunch", ["Decline Plate Crunch", "Machine Crunch"], "Round your lower back as you crunch. Pull with your abs.", "epBrpaGHMcg"],
        neutral: ["Neutral-Grip Lat Pulldown", ["Neutral-Grip Pull-Up", "Dual-Handle Lat Pulldown"], "Keep the handle out in front of you, partway to a pullover. Feeling your lats matters more than the weight.", "lA4_1F9EAFU"],
        row: ["Chest-Supported Machine Row", ["Chest-Supported T-Bar Row", "Incline Chest-Supported DB Row"], "Elbows out at about 45 degrees. Squeeze your shoulder blades hard at the top.", "ijsSiWSzYw0"],
        rear: ["1-Arm 45° Cable Rear Delt Flye", ["Face Pull", "Reverse Pec Deck"], "Hold the squeeze for 1 to 2 seconds every rep. Reps are for each arm.", "6G5DmVaocGM"],
        shrug: ["Machine Shrug", ["Cable Shrug-In", "DB Shrug"], "Shoulders up to your ears, with a short pause at the top and the bottom.", "ua0XuKwKQ9M"],
        curl: ["Cable Curl", ["EZ-Bar Curl", "DB Curl"], "EZ-bar handle, cable at the lowest setting. Slow, with no slack.", "ck1zjNTnFew"],
        preacher: ["Machine Preacher Curl", ["EZ-Bar Preacher Curl", "DB Preacher Curl"], "Smooth and slow, upper arms on the pad.", "R2iUnBxFtis"],
        bench: ["Bench Press", ["Machine Chest Press", "DB Bench Press"], "Small arch, a quick pause on your chest, then press hard. Use a spotter or safeties.", "nQL5ieH39sw"],
        shoulder: ["Machine Shoulder Press", ["Cable Shoulder Press", "Seated DB Shoulder Press"], "Lower until your elbows bend at least 90 degrees. Smooth reps.", "SCQVmN1gYsk"],
        flye: ["Bottom-Half DB Flye", ["Bottom-Half Seated Cable Fly", "Low-to-High Cable Fly"], "Bottom half of the rep only, on every set. Go for a deep stretch across your chest.", "qJzc-iHKGdg"],
        kick: ["Single-Arm Cable Kickback", ["DB Triceps Kickback", "Bench Dip"], "Upright or bent over, whichever feels better. Your upper arm should end up behind your body. Reps are for each arm.", "oRxTKRtP8RE"],
        legraise: ["Lying Leg Raise", ["Hanging Leg Raise", "Modified Candlestick"], "Slow, with your lower back pressed into the floor. Leave the weight blank.", "w86Ph4iQgBM"],
        press: ["Leg Press", ["Smith Machine Static Lunge", "Walking Lunge"], "Feet low for more quads. Go as deep as you can before your back rounds, and pause a moment at the bottom.", "1yKAQLVV_XI"],
        seated: ["Seated Leg Curl", ["Lying Leg Curl", "Nordic Ham Curl"], "Lean forward over the machine for the biggest stretch.", "yv0aAY7M1mk"],
        lunge: ["Walking Lunge", ["DB Step-Up", "Goblet Squat"], "Medium steps. Don't push off your back leg. Reps are for each leg.", "BC_eDtrB-M4"],
        abduct: ["Machine Hip Abduction", ["Cable Hip Abduction", "Banded Lateral Walk"], "Lean forward and hold the rails. Pads outside your knees give you more range, if you have them.", "pozooPg6PBE"],
        dbincline: ["Incline DB Press", ["Incline Barbell Bench Press", "Incline Machine Press"], "Bench at 45 degrees. Pause for a second at the bottom without relaxing.", "p2t9daxLpB8"],
        pec: ["Pec Deck", ["Cable Crossover Ladder", "Bottom-Half DB Flye"], "Bring your elbows together, not your hands.", "CI88L1VNvEs"],
        dual: ["Dual-Handle Lat Pulldown", ["Lat Pulldown", "Pull-Up"], "Lean back about 15 degrees, drive your elbows down and squeeze your shoulder blades together.", "NwQ5Ch5t5Vk"],
        smithrow: ["Smith Machine Row", ["Deficit Pendlay Row", "Single-Arm DB Row"], "Elbows at about 45 degrees. Squeeze your shoulder blades together.", "Wmivm40AV3Q"],
        split: ["Front-Foot Elevated Smith Lunge", ["Bulgarian Split Squat", "Squat"], "Front foot on a small box. Don't push off your back leg. Set the stops. Reps are for each leg.", "GOqHdmshRKY"],
        hyper: ["45° Hyperextension", ["Glute-Ham Raise", "Cable Pull-Through"], "Slow on the way down, drive up, and squeeze your glutes hard at the top.", "lEeCPhlFZig"],
        toe: ["Leg Press Toe Press", ["Seated Calf Raise", "Standing Calf Raise"], "Legs straight. Pause 1 to 2 seconds at the bottom, then roll up over the balls of your feet.", "S6DTPNZ_-F4"],
        mcrunch: ["Machine Crunch", ["Decline Plate Crunch", "Cable Crunch"], "Round your lower back as you crunch. Pull with your abs.", "K2yKEoazT3g"],
        lean: ["Lean-Back Lat Pulldown", ["Lean-Back Machine Pulldown", "Pull-Up"], "Start upright, then lean back 15 to 30 degrees as you pull. Touch your chest lightly, and stay in control.", "Zjzt4MRbAlc"],
        tbar: ["Chest-Supported T-Bar Row", ["Chest-Supported Machine Row", "Incline Chest-Supported DB Row"], "Elbows out at about 45 degrees. Squeeze your shoulder blades hard at the top.", "q8qlHwcuOtc"],
        shrugin: ["Cable Shrug-In", ["Machine Shrug", "DB Shrug"], "Shrug up and in. Pause 1 to 2 seconds at the top, then again at the bottom.", "Hy6f1Lz_PiA"],
        hammer: ["Rope Hammer Curl", ["Hammer Curl", "Preacher Hammer Curl"], "Squeeze the rope hard as you curl. Smooth reps.", "TTgICSfj1hY"],
        conc: ["Concentration Curl", ["Concentration Cable Curl", "DB Preacher Curl"], "Smooth and slow. Think about your biceps. Reps are for each arm.", "Oq7gJuAuJh0"],
        chest: ["Machine Chest Press", ["Bench Press", "DB Bench Press"], "Pause for a second at the bottom without relaxing.", "zDecGJLyVm8"],
        dbpress: ["Seated DB Shoulder Press", ["Cable Shoulder Press", "Machine Shoulder Press"], "Lower until your elbows bend at least 90 degrees. Smooth reps.", "B8PB5RPhTWQ"],
        cablefly: ["Bottom-Half Seated Cable Fly", ["Bottom-Half DB Flye", "Low-to-High Cable Fly"], "Bottom half of the rep only, on every set. Go for a deep stretch across your chest.", "tsJMV9Gxw-o"],
        skull: ["Skull Crusher", ["DB Skull Crusher", "Katana Triceps Extension"], "EZ-bar. You can pause for up to a second in the stretch.", "oDKGCsTjAk8"],
        pressdown: ["Triceps Pressdown", ["Rope Pushdown", "DB Triceps Kickback"], "Use a bar. Squeeze your triceps to move it.", "o4eazahiXQw"],
        wheel: ["Ab Wheel Rollout", ["Exercise Ball Rollout", "LLPT Plank"], "Lower with your abs, not just by bending at your hips. Go a little farther each week. For the plank, put your seconds in the Reps box.", "gGTgyCU9gcg"],
        hack: ["Hack Squat", ["Leg Press", "Walking Lunge"], "Lower under control, then drive up hard. Set the safety stops.", "TWUnnDK8rck"],
        lunge2: ["Walking Lunge", ["Smith Machine Static Lunge", "DB Static Lunge"], "Medium steps. Don't push off your back leg. Reps are for each leg.", "BC_eDtrB-M4"],
        cablerow: ["Cable Seated Row", ["Helms Row", "Meadows Row"], "Neutral-grip handle. Drive your elbows down and back, and squeeze your shoulder blades together.", "hM7XHxQgvLk"],
        roman: ["Roman Chair Leg Raise", ["Hanging Leg Raise", "Modified Candlestick"], "Let your lower back round as you curl your legs up. The rep range is wide on purpose, so go until you hit the effort target.", "irOzFVqJ0IE"],
        bulgarian: ["Bulgarian Split Squat", ["DB Step-Up", "Goblet Squat"], "Go down until your front thigh is level with the floor, and push through your front heel. Reps are for each leg.", "htDXu61MPio"],
        adduct: ["Machine Hip Adduction", ["Cable Hip Adduction", "Copenhagen Hip Adduction"], "Squeeze with your inner thighs, and push these hard.", "FMSCZYu1JhE"],
        elbowsout: ["Dual-Handle Elbows-Out Cable Row", ["Arm-Out Single-Arm DB Row", "Meadows Row"], "Elbows out at about 45 degrees. Smooth reps.", "qryIQcx4cTg"]
    };
    /* Two parts, 5 days each. An exercise is: short name | warm-up sets | reps | rest in minutes | then one cell for each stage of that part.
       A cell is sets : effort until the last set : effort on the last set : how the last set ends.
         P half reps in the stretch   M myo-reps   S 30-second calf stretch */
    var BOOK = {
        adv: [
            [["incline|2–3|6–8|3–5|2:6–7:7–8|3:8–9:10", "ladder|1–2|8–10|1–2|2:7–8:8–9|2:8–9:10", "pullup|1–2|8–10|2–3|2:6–7:7–8|3:8–9:10", "raise|1–2|8–10|1–2|2:7–8:8–9|2:8–9:10", "pendlay|1–2|6–8|2–3|2:7–8:8–9|2:8–9:10:P", "over|1|8–10|1–2|2:7–8:8–9|2:8–9:10", "bayes|1|8–10|1–2|2:7–8:8–9|2:8–9:10"],
             ["lying|2|8–10|1–2|2:7–8:8–9|2:8–9:10:P", "smith|2–4|6–8|3–5|2:6–7:7–8|3:8–9:10", "rdl|2–4|6–8|2–3|2:6–7:7–8|3:8–9:10", "ext|1–2|8–10|1–2|2:7–8:8–9|2:8–9:10", "calf|1–2|6–8|1–2|2:7–8:8–9|2:8–9:10:S", "crunch|1|8–10|1–2|2:7–8:8–9|2:8–9:10"],
             ["neutral|2–3|8–10|2–3|2:6–7:7–8|2:8–9:10", "row|2–3|8–10|2–3|2:6–7:7–8|3:8–9:10", "cablerow|1–2|10–12|2–3|2:7–8:8–9|2:8–9:10:P", "rear|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10:M", "shrug|2–3|10–12|1–2|2:7–8:8–9|2:8–9:10", "curl|1|10–12|1–2|2:7–8:8–9|2:8–9:10", "preacher|1|12–15|1–2|1::8–9|1::10:M"],
             ["bench|2–4|8–10|3–5|2:6–7:7–8|3:8–9:10", "shoulder|2–3|8–10|2–3|2:6–7:7–8|2:8–9:10", "flye|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10", "raise|1|10–12|1–2|2:7–8:8–9|2:8–9:10:M", "over|1|10–12|1–2|2:7–8:8–9|2:8–9:10", "kick|1|12–15|1–2|1::8–9|1::10:M", "roman|1–2|10–20|1–2|2:7–8:8–9|2:8–9:10"],
             ["press|2–4|8–10|2–3|2:6–7:7–8|3:8–9:10", "seated|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10:P", "bulgarian|2–3|8–10|2–3|2:6–7:7–8|2:8–9:10", "ext|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10:M", "adduct|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10", "abduct|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10", "calf|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10:S"]],
            [["dbincline|2–3|8–10|3–5|2:6–7:7–8|3:8–9:10|3:8–9:10|4:8–9:10", "pec|1–2|10–12|1–2|2:7–8:8–9|3:8–9:10|3:8–9:10|3:8–9:10", "dual|1–2|10–12|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|3:8–9:10", "raise|1–2|10–12|1–2|2:7–8:8–9|2:8–9:10|2:8–9:10|3:8–9:10", "smithrow|1–2|8–10|2–3|2:7–8:8–9|3:8–9:10:P|3:8–9:10:P|3:8–9:10:P", "over|1|10–12|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10", "bayes|1|10–12|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10"],
             ["lying|2|10–12|1–2|2:7–8:8–9|2:8–9:10:P|3:8–9:10:P|3:8–9:10:P", "split|2–4|8–10|3–5|2:6–7:7–8|3:8–9:10|3:8–9:10|3:8–9:10", "hyper|2–4|8–10|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|4:8–9:10", "ext|1–2|10–12|1–2|2:7–8:8–9|3:8–9:10|3:8–9:10|3:8–9:10", "toe|1–2|8–10|1–2|2:7–8:8–9|3:8–9:10:S|3:8–9:10:S|4:8–9:10:S", "mcrunch|1|10–12|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10"],
             ["lean|2–3|10–12|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|3:8–9:10", "tbar|2–3|10–12|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|4:8–9:10", "elbowsout|1–2|12–15|2–3|2:7–8:8–9|2:8–9:10:P|3:8–9:10:P|3:8–9:10:P", "rear|1–2|12–15|1–2|2:7–8:8–9|3:8–9:10:M|3:8–9:10:M|3:8–9:10:M", "shrugin|2–3|12–15|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10", "hammer|1|12–15|1–2|2:7–8:8–9|3:8–9:10|3:8–9:10|3:8–9:10", "conc|1|15–20|1–2|1::8–9|2:8–9:10:M|2:8–9:10:M|3:8–9:10:M"],
             ["chest|2–4|10–12|3–5|2:6–7:7–8|3:8–9:10|3:8–9:10|4:8–9:10", "dbpress|2–3|10–12|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|3:8–9:10", "cablefly|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10", "raise|1|12–15|1–2|2:7–8:8–9|2:8–9:10:M|3:8–9:10:M|3:8–9:10:M", "skull|1|12–15|1–2|2:7–8:8–9|3:8–9:10|3:8–9:10|3:8–9:10", "pressdown|1|15–20|1–2|1::8–9|2:8–9:10:M|2:8–9:10:M|3:8–9:10:M", "wheel|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10"],
             ["hack|2–4|10–12|2–3|2:6–7:7–8|3:8–9:10|3:8–9:10|4:8–9:10", "seated|1–2|12–15|1–2|2:7–8:8–9|3:8–9:10:P|3:8–9:10:P|4:8–9:10:P", "lunge2|2–3|10–12|2–3|2:6–7:7–8|2:8–9:10|2:8–9:10|2:8–9:10", "ext|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10:M|3:8–9:10:M|3:8–9:10:M", "adduct|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10", "abduct|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10|3:8–9:10|3:8–9:10", "calf|1–2|12–15|1–2|2:7–8:8–9|2:8–9:10:S|3:8–9:10:S|3:8–9:10:S"]]
        ],
        beg: [
            [["incline|2–3|6–8|3–5|1::6|1::7|2:7:7", "ladder|1–2|8–10|1–2|1::7|1::8|2:7:8", "pullup|1–2|8–10|2–3|1::6|1::7|2:7:7", "raise|1–2|8–10|1–2|1::6|1::8|2:7:8", "pendlay|1–2|6–8|2–3|1::6|1::7|2:7:7", "over|1|8–10|1–2|1::7|1::8|2:7:8", "bayes|1|8–10|1–2|1::7|1::8|2:7:8"],
             ["lying|2|8–10|1–2|1::7|1::8|2:7:8", "smith|2–4|6–8|3–5|1::6|1::7|2:7:7", "rdl|2–4|6–8|2–3|1::6|1::7|2:7:7", "ext|1–2|8–10|1–2|1::7|1::8|2:7:8", "calf|1–2|6–8|1–2|1::7|1::8|2:7:8", "crunch|1|8–10|1–2|1::7|1::8|2:7:8"],
             ["neutral|2–3|8–10|2–3|1::6|1::7|2:7:7", "row|2–3|8–10|2–3|1::6|1::7|2:7:7", "rear|1–2|10–12|1–2|1::7|1::8|2:7:8", "shrug|2–3|10–12|1–2|1::6|1::7|2:7:7", "curl|1|10–12|1–2|1::7|1::8|2:7:8", "preacher|1|12–15|1–2|1::7|1::8|2:7:8"],
             ["bench|2–4|8–10|3–5|1::6|1::7|2:7:7", "shoulder|2–3|8–10|2–3|1::6|1::7|2:7:7", "flye|1–2|10–12|1–2|1::7|1::8|2:7:8", "raise|1|10–12|1–2|1::7|1::8|2:7:8", "over|1|10–12|1–2|1::7|1::8|2:7:8", "kick|1|12–15|1–2|1::7|1::8|2:7:8", "legraise|1–2|10–20|1–2|1::7|1::8|2:7:8"],
             ["press|2–4|8–10|2–3|1::6|1::7|2:7:7", "seated|1–2|10–12|1–2|1::7|1::8|2:7:8", "lunge|2–3|8–10|2–3|1::6|1::7|2:7:7", "abduct|1–2|10–12|1–2|1::7|1::8|2:7:8", "calf|1–2|10–12|1–2|1::7|1::8|2:7:8"]],
            [["dbincline|2–3|8–10|3–5|1::6|3:7–8:7–8", "pec|1–2|10–12|1–2|1::7|2:7–8:8–9", "dual|1–2|10–12|2–3|1::6|3:7–8:7–8", "raise|1–2|10–12|1–2|1::6|2:8–9:10", "smithrow|1–2|8–10|2–3|1::6|2:7–8:7–8", "over|1|10–12|1–2|1::7|2:8–9:10", "bayes|1|10–12|1–2|1::7|2:8–9:10"],
             ["lying|2|10–12|1–2|1::7|2:7–8:8–9", "split|2–4|8–10|3–5|1::6|3:7–8:7–8", "hyper|2–4|8–10|2–3|1::6|3:7–8:7–8", "ext|1–2|10–12|1–2|1::7|2:8–9:10", "toe|1–2|8–10|1–2|1::7|2:8–9:10", "mcrunch|1|10–12|1–2|1::7|2:8–9:10"],
             ["lean|2–3|10–12|2–3|1::6|2:7–8:7–8", "tbar|2–3|10–12|2–3|1::6|3:8–9:10", "rear|1–2|12–15|1–2|1::7|2:8–9:10", "shrugin|2–3|12–15|1–2|1::6|2:7:8–9", "hammer|1|12–15|1–2|1::7|3:7:8–9", "conc|1|15–20|1–2|1::7|2:8–9:10"],
             ["chest|2–4|10–12|3–5|1::6|3:7–8:7–8", "dbpress|2–3|10–12|2–3|1::6|2:7–8:7–8", "cablefly|1–2|12–15|1–2|1::7|2:8–9:10", "raise|1|12–15|1–2|1::7|2:8–9:10", "skull|1|12–15|1–2|1::7|3:7–8:8–9", "pressdown|1|15–20|1–2|1::7|2:8–9:10", "wheel|1–2|12–15|1–2|1::7|2:8–9:10"],
             ["hack|2–4|10–12|2–3|1::6|3:7–8:7–8", "seated|1–2|12–15|1–2|1::7|2:8–9:10", "lunge2|2–3|10–12|2–3|1::6|2:7–8:7–8", "abduct|1–2|12–15|1–2|1::7|2:8–9:10", "calf|1–2|12–15|1–2|1::7|3:8–9:10"]]
        ]
    };
    // The stages of each part: [ first week, last week, name, note ]
    var STAGES = {
        adv: [
            [[1, 1, "Week 1: ease in", "2 sets of most exercises, with 1 to 3 reps left in the tank. Use it to find your weights."],
             [2, 5, "Weeks 2 to 5: foundation", "The last set of every exercise goes to failure. The same workouts for 4 weeks, so you can beat your numbers."]],
            [[6, 6, "Week 6: ease in again", "Mostly new exercises and higher reps, with an easier week to learn them."],
             [7, 8, "Weeks 7 and 8: ramp up", "More sets, and every last set goes to failure again."],
             [9, 10, "Weeks 9 and 10: more sets", "Most of the smaller exercises go up to 3 sets."],
             [11, 12, "Weeks 11 and 12: the peak", "The most sets of the program. Some lifts go up to 4."]]
        ],
        beg: [
            [[1, 1, "Week 1: learn the lifts", "1 set of each exercise, with 3 or 4 reps left. It'll feel short, and that's fine. Work on your form."],
             [2, 2, "Week 2: a bit harder", "Still 1 set of each, with 2 or 3 reps left."],
             [3, 5, "Weeks 3 to 5: foundation", "2 sets of everything, still with 2 or 3 reps left."]],
            [[6, 6, "Week 6: ease in again", "Mostly new exercises and higher reps. Back to 1 set each while you learn them."],
             [7, 12, "Weeks 7 to 12: ramp up", "2 or 3 sets of each, and the last set of about half the exercises goes to failure."]]
        ]
    };
    var REST = { "1–2": 120, "2–3": 180, "3–5": 240 };
    var END = { P: ["partial"], M: ["myo", "3–4", "5 sec between"], S: ["hold", "30s stretch", "Each calf", 30] };
    var FINISH = { P: " On the last set, keep going with half reps in the stretched part.", M: " After your last set, rest 5 seconds and do 3 or 4 more. Repeat until you can't get 3, and log the total.", S: " After your last set, stretch each calf for 30 seconds." };
    var NAMES = ["Upper, strength focus", "Lower, strength focus", "Pull, size focus", "Push, size focus", "Legs, size focus"];
    function exercise(text, stage) {
        var r = text.split("|"), w = r[4 + stage].split(":"), m = MOVES[r[0]], s = [["warm", r[1] + (r[1] === "1" ? " set" : " sets")]], k;
        for (k = 1; k <= +w[0]; k++) { s.push(["work", r[2], "RPE " + (k < +w[0] ? w[1] : w[2])]); }
        if (w[3]) { s.push(END[w[3]].slice()); }
        return { n: m[0], u: m[1], c: m[2] + (w[3] ? FINISH[w[3]] : ""), v: "https://youtu.be/" + m[3], t: REST[r[3]], tt: r[3], s: s };
    }
    // The advanced version comes first, so it's the one the tile opens to start with.
    [["adv", "Intermediate to advanced"], ["beg", "Beginner"]].forEach(function (v) {
        var adv = v[0] === "adv", days = {}, phases = [];
        STAGES[v[0]].forEach(function (part, b) {
            part.forEach(function (stage, i) {   // "p1s2d3" is part 1, stage 2, day 3
                var keys = NAMES.map(function (n, d) { return "p" + (b + 1) + "s" + (i + 1) + "d" + (d + 1); });
                keys.forEach(function (k, d) { days[k] = { n: NAMES[d], ex: BOOK[v[0]][b][d].map(function (row) { return exercise(row, i); }) }; });
                phases.push({ n: stage[2], from: stage[0], to: stage[1], days: keys, note: stage[3] });
            });
        });
        window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
            id: "bts" + v[0], n: "Transformation, " + v[1].toLowerCase(), sub: "12 weeks, 5 days a week", by: "Jeff Nippard", nomix: true, days: days, phases: phases, easy: [1, 6], warmFor: "5 to 10 min",
            group: { id: "bts", key: "bts", n: "Bodybuilding Transformation", days: 5, kind: v[1], ask: "Your level", sub: "12 weeks, 5 days a week" },
            ramp: { 1: [[0.6, 8]], 2: [[0.5, 8], [0.7, 5]], 3: [[0.45, 8], [0.65, 5], [0.85, 3]], 4: [[0.45, 8], [0.6, 5], [0.75, 4], [0.85, 3]] },
            about: adv ? "All about size. Upper, lower, pull, push and legs, with the last set of every exercise taken to failure and more sets as the weeks go on."
                : "All about size. Upper, lower, pull, push and legs. It starts with 1 easy set of each exercise and builds slowly while you learn the lifts.",
            warm: ["5 to 10 minutes of easy cardio on any machine", "Arm swings: 10 each side", "Arm circles: 10 each side", "Leg swings, front to back: 10 each side", "Leg swings, side to side: 10 each side", "Optional: cable external rotation, 15 each side"],
            guide: [
                ["Which level?", ["The two have nearly the same exercises. The difference is how hard and how much.", "Beginner stops most sets 2 or 3 reps early and tops out at 3 sets. Intermediate to advanced takes every last set to failure, adds legs and back work, and builds up to 4 sets.", "You can switch any time. Each one keeps its own log."]],
                ["Your week", ["Upper, lower, rest, pull, push, legs, rest.", "You can swap pull and push if you like.", "Only have 4 days? Do the workouts in order and let the leftover one start your next week."]],
                ["Every rep", ["Lower the weight over 2 to 4 seconds, then lift it with force.", "The stretched part matters most, so go deep every time.", "Keep your form the same from week to week. Swinging the weight up isn't progress."]],
                ["How hard to push", ["RPE 10 is failure: you tried another rep and couldn't get it. RPE 9 leaves 1 rep, RPE 8 leaves 2 and RPE 7 leaves 3.", "Being off by 1 is normal.", adv ? "The sets before your last one stop 1 or 2 reps short. The last one goes all the way." : "In weeks 7 to 12, about half the exercises go to failure on the last set. That's how you learn what your limit feels like."]],
                adv ? ["How last sets end", ["Half reps (P): when you can't get another full rep, keep going with short ones in the stretched part until you can't do those either.", "Myo-reps (M): rest 5 seconds, do 3 or 4 more, and repeat until you can't get 3.", "Calf stretch (H): stretch each calf for 30 seconds."]] : 0,
                ["Failing safely", ["Use a spotter or safeties on bench and incline presses, and set the stops on the Smith machine and hack squat.", "On Romanian deadlifts, stop when your form goes, even if you have a rep left."]],
                ["Getting stronger", ["Add reps with the same weight until every set hits the top of the range. Then add a little weight and start at the bottom again.", "Can't add anything? Cleaner form and a slower lowering still count.", "Log every lift, even the small ones."]],
                ["Swaps", ["Swap if you don't have the machine, it hurts, or you've given it a few weeks and still can't feel it. Neither swap is better than the other.", "Don't swap just because it's new or hard."]],
                ["Short on time or sets", ["You can pair up small exercises for different muscles, like triceps and biceps, with little rest between them.", "Don't add sets. If it feels like too little, push the last set harder first."]],
                ["Squat, bench and deadlift", ["It leaves most heavy barbell work out on purpose, because machines give the same growth and tire you out less.", "Want to keep those lifts up? Swap them in for 3 to 6 reps."]],
                ["Sore?", ["Being sore isn't the goal, and not being sore is fine.", "A little sore? Warm up longer. Can't move through the full range? Skip that exercise today.", "Sore every week? Try 3 to 5 minutes of foam rolling at the end of your workouts."]],
                ["Gear that helps", ["You don't need any of it. If you get two things, make them lifting straps and liquid chalk, for rows, pulldowns and Romanian deadlifts.", "Wrist cuffs keep your forearms from taking over on cable lateral raises. They work for cable hip exercises too.", "A belt or knee sleeves can help a little on squats and leg press."]],
                ["Is it working?", ["Getting stronger in the program's rep ranges is the best sign.", "Take photos from the front, side and back every 2 or 3 months, with the same camera and light.", "For body weight, compare weekly averages. One morning on the scale doesn't mean much."]],
                ["Neck", ["The program leaves it out. Want a thicker neck? Add 3 sets of neck curls and 3 of neck extensions, once or twice a week. Start very light."]],
                ["Food and cardio", ["On the Food page, Match my program gives you the Pure Bodybuilding advice. This program's calories and protein are the same.", "Aim to gain about 1 to 2% of your body weight a month. If you're losing fat, no more than 0.5 to 1% a week.", "Keep cardio to 4 or 5 easy sessions of 20 to 30 minutes a week, and hard cardio to once or twice."]],
                ["After week 12", ["Go straight back to week 1. It's light, so it works as your easy week.", adv ? "The author ran this version for a full year. If it gets stale, move on to another program." : "Once you've been lifting hard for a while, move up to the intermediate to advanced version. That timing is this app's advice, not the book's."]]
            ].filter(Boolean)
        });
    });
})();
