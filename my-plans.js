/* Programs you built (build.html). Turns each saved one into a full program in window.PLANS, so it gets week pages,
   workouts, supersets, the barbell and backups like the others. Saved under my:plans:
     { id, n, weeks, how: { ease, percent, climb, low, extras, supers, rotate }, goal, exp, days: [ day, ... ] }
     day  either { n, ex: [ { x: exercise, r: role, k: sets, g: reps, t: rest seconds, b: exercise in every second block,
                       w: 1 or 2 in a superset, o and bo: 1 when x or b is a bodyweight exercise, u: more swaps } ] }
          or { from: program id, d: day number }, which follows that program week by week
   Never change how a saved program turns into days in a way that moves exercises around: logged sets go by position. */
(function () {
    "use strict";
    var WK = window.WK, PLANS = window.PLANS = window.PLANS || [], MAX = { "Squat": "squat", "Bench Press": "bench", "Deadlift": "deadlift", "Overhead Press": "press" };
    var CUES = {
        "Squat": "Brace, sit down between your hips, and push your knees out. Set the safeties.", "Front Squat": "Elbows high, chest tall. Let the bar rest on your shoulders, not your hands.", "Hack Squat": "Set the safety stops. Feet a little low, heels flat, full depth you can control.", "Leg Press": "Set the safety stops. Go as deep as you can with your lower back flat on the pad.", "Smith Machine Squat": "Feet slightly forward. Sit straight down and set the stops.", "Goblet Squat": "Hold the dumbbell against your chest and sit between your knees.", "Machine Squat": "Set the stops. Control the way down, then drive up evenly.", "Pendulum Squat": "Slow on the way down. Stop where your hips would tuck under.", "Bodyweight Squat": "Take 3 seconds to lower. Go as deep as you can with your heels down.", "Pistol Squat": "Hold on to something for balance if you need it. Reps are for each leg.", "High-Bar Box Squat": "Sit back to the box without dropping, pause, then stand.",
        "Deadlift": "Bar over mid-foot, back flat. Take the slack out before you pull.", "Trap Bar Deadlift": "Stand in the middle, chest up, and push the floor away.", "Sumo Deadlift": "Wide stance, knees out over your toes, chest up.", "Barbell RDL": "Push your hips back with a flat back. Stop at a strong hamstring stretch.", "DB RDL": "Dumbbells close to your legs. Hips go back, knees stay soft.", "Stiff-Leg Deadlift": "Hips high, back flat, long stretch.", "Seated Cable Deadlift": "Hinge forward with a flat back, then drive your hips through.", "Single-Leg DB RDL": "Hips stay level. Hold on to something if you wobble. Reps are for each leg.", "Cable Pull-Through": "Hips back, then stand by squeezing your glutes.", "45° Hyperextension": "Round slightly at the top to feel your glutes, and don't swing.",
        "Barbell Hip Thrust": "Chin and ribs down. Squeeze your glutes hard at the top.", "Machine Hip Thrust": "Pause at the top and lower with control.", "Barbell Glute Bridge": "Drive through your heels and pause at the top.", "Glute Bridge": "Pause for 2 seconds at the top. Do one leg at a time once it's easy.", "Cable Glute Kickback": "Move only from the hip. Reps are for each leg.", "Machine Glute Kickback": "Press through your heel and pause. Reps are for each leg.", "Machine Hip Abduction": "Pause at the widest point.", "Cable Hip Abduction": "Stand tall and move only your leg. Reps are for each leg.", "Standing Plate Abduction": "Hold the plate on your outer thigh and lift slowly. Reps are for each leg.",
        "Walking Lunge": "Long enough steps to keep your front heel down. Reps are for each leg.", "Bulgarian Split Squat": "Back foot on a bench. Let the front leg do the work. Reps are for each leg.", "DB Step-Up": "Push through the top foot, not off the floor. Reps are for each leg.", "DB Reverse Lunge": "Step back softly and drive up through the front heel. Reps are for each leg.", "Smith Machine Lunge": "Front foot well forward, straight down and up. Reps are for each leg.", "Bodyweight Reverse Lunge": "Slow on the way down, tall at the top. Reps are for each leg.",
        "Leg Extension": "Squeeze for a second at the top and lower slowly.", "Single-Leg Leg Extension": "Pause at the top. Reps are for each leg.", "Sissy Squat": "Hold on to something. Knees travel forward, hips stay straight.", "Reverse Nordic": "Kneel on something soft and lean back in one line.", "Wall Sit": "Thighs level with the floor, back flat on the wall.",
        "Seated Leg Curl": "Lock the pad down so your hips can't lift.", "Lying Leg Curl": "Hips pressed into the pad. Lower slowly.", "DB Hamstring Curl": "Squeeze the dumbbell between your feet and curl slowly.", "Sliding Leg Curl": "Heels on sliders or a towel, hips up the whole time.", "Exercise Ball Leg Curl": "Hips high as you pull the ball in.", "Nordic Ham Curl": "Lower as slowly as you can, then push off your hands to come up.",
        "Standing Calf Raise": "On a machine, or off a step holding a dumbbell. Pause in the stretch.", "Seated Calf Raise": "Full stretch at the bottom, pause, then all the way up.", "Leg Press Toe Press": "Knees almost straight. Deep stretch every rep.", "Standing Barbell Calf Raise": "Toes on a plate, bar on your back. Slow and tall.",
        "Bench Press": "Shoulder blades pinched, feet planted, elbows tucked a little. Use a spotter or safeties.", "DB Bench Press": "Lower until you feel a stretch, then press up and slightly in.", "Machine Chest Press": "Shoulder blades back. Pause at the bottom.", "Smith Machine Bench Press": "Bar to your lower chest. Set the stops.", "Push-Up": "Body in one line, chest all the way down.", "Deficit Push-Up": "Hands on books or handles so your chest sinks below them.", "Decline Push-Up": "Feet up on a chair or step. Hips don't sag.", "Close-Grip Push-Up": "Hands inside your shoulders, elbows close.",
        "Incline DB Press": "Bench around 30 degrees. Press up over your upper chest.", "Incline Barbell Bench Press": "Bar to your upper chest. Use a spotter or safeties.", "Incline Machine Press": "Seat low enough to press from your upper chest.", "Incline Smith Machine Press": "Bar to your upper chest, stops set.", "Low Incline DB Press": "One notch up from flat. Full stretch at the bottom.",
        "Pec Deck": "Soft elbows. Stretch wide, then squeeze.", "Mid Cable Fly": "Slight lean, hands meet at chest height.", "Low-to-High Cable Fly": "Scoop up to eye level with your shoulders down.", "DB Flye": "Wide arc, soft elbows, only as deep as feels good.", "Incline DB Flye": "Light and slow. Feel the stretch across your upper chest.",
        "Overhead Press": "Glutes tight, bar close to your face, head through at the top.", "Seated DB Shoulder Press": "Bench one notch back from upright. Lower to ear height.", "Machine Shoulder Press": "Back flat on the pad, no shrugging.", "Standing DB Arnold Press": "Turn your palms out as you press.",
        "Cable Lateral Raise": "Cable at hand height. Reach out wide, not up.", "DB Lateral Raise": "Lead with your elbows and don't swing.", "Machine Lateral Raise": "Push out through your elbows.", "Lying Incline DB Lateral Raise": "Lie on your side on a low incline and raise slowly. Reps are for each arm.",
        "Reverse Pec Deck": "Sweep your arms wide instead of pulling back.", "Face Pull": "Pull to your forehead with your elbows high.", "Reverse Cable Flye": "Cross the cables and open your arms wide.", "Bent-Over Reverse DB Flye": "Hinge over and lift out to the sides.", "Lying Reverse DB Flye": "Chest on a bench so you can't swing.", "Alternating Superman": "Lift the opposite arm and leg and hold for 2 seconds.",
        "Lat Pulldown": "Drive your elbows down to your sides.", "Pull-Up": "Start from a full hang and bring your chest to the bar.", "Chin-Up": "Palms toward you, full hang every rep. Use a band if you need one.", "Neutral-Grip Lat Pulldown": "Palms facing in, elbows down and back.", "Underhand Lat Pulldown": "Palms up, elbows close to your body.", "Close-Grip Lat Pulldown": "Lean back a little and pull to your upper chest.", "1-Arm Cable Pulldown": "Pull your elbow into your hip. Reps are for each arm.", "Bottom-Half DB Lat Pullover": "Lie on a bench and stay in the stretched half.",
        "Cable Seated Row": "Chest tall. Pull to your belly button.", "Chest-Supported Machine Row": "Chest stays on the pad. Squeeze your shoulder blades.", "Chest-Supported T-Bar Row": "Pull with your elbows and pause at the top.", "Barbell Row": "Hinge over with a flat back and pull to your stomach.", "Single-Arm DB Row": "Brace on a bench. Elbow toward your hip. Reps are for each arm.", "Incline Chest-Supported DB Row": "Chest on a low incline, elbows about 45 degrees out.", "DB Bent-Over Row": "Flat back. Pull to your hips.", "Pendlay Row": "Every rep starts from a dead stop on the floor.",
        "EZ-Bar Curl": "Elbows still. Lower for 2 to 3 seconds.", "Incline DB Curl": "Lie back and let your arms hang behind you.", "Bayesian Curl": "Face away from the cable, arm behind you.", "Cable Curl": "Steady tension, no leaning.", "Hammer Curl": "Thumbs up the whole way.", "DB Curl": "Turn your palms up as you curl.", "Barbell Curl": "Elbows by your sides, no hip swing.", "Machine Preacher Curl": "Upper arms flat on the pad.",
        "Rope Pushdown": "Spread the rope at the bottom.", "Overhead Cable Triceps Extension": "Big stretch behind your head.", "Triceps Pressdown": "Elbows pinned. Lock out every rep.", "Skull Crusher": "Lower just behind your head, elbows pointing up.", "Overhead DB Triceps Extension": "Both hands on one dumbbell, slow into the stretch.", "DB Skull Crusher": "Elbows still, dumbbells beside your ears.", "DB Triceps Kickback": "Upper arm level with the floor and still.", "Close-Grip Bench Press": "Hands just inside shoulder width. Use a spotter or safeties.", "Bench Dip": "Stay close to the bench and stop at 90 degrees.",
        "Cable Crunch": "Curl your ribs toward your hips.", "Hanging Knee Raise": "Curl your hips up, don't just lift your knees.", "Plank": "Squeeze your glutes and breathe.", "Side Plank": "Straight line from head to feet. Do both sides.", "Pallof Press": "Press out and don't let the cable turn you. Reps are for each side.", "Crunch": "Curl up slowly and breathe out at the top.", "Lying Leg Raise": "Lower back stays on the floor.", "Bicycle Crunch": "Slow. Elbow toward the opposite knee.", "Ab Wheel Rollout": "Ribs down. Only go as far as your back stays flat."
    };
    // ---------- days taken from other programs ----------
    var PPL = window.PPL_DAYS, PPL_BY = "Jeff Nippard";
    function source(id) {
        if (id === "ppl") { return PPL ? { id: "ppl", n: "Ultimate PPL", by: PPL_BY, weeks: PPL.weeks.length, days: PPL.weeks[0].map(function (d) { return d[0]; }) } : null; }
        var p = PLANS.filter(function (x) { return x.id === id && !x.mine; })[0];
        return p ? { id: id, n: p.n, by: p.by, weeks: p.phases[p.phases.length - 1].to, days: p.phases[0].days.map(function (k) { return (p.days[k + "-1"] || p.days[k]).n; }), max: p.max, p: p } : null;
    }
    function sources() { return ["ppl"].concat(PLANS.filter(function (p) { return !p.mine; }).map(function (p) { return p.id; })).map(source).filter(Boolean); }
    function sourceDay(id, d, w) {   // the workout that program does on its day d in week w. Past its last week, it starts over.
        var s = source(id); if (!s || !s.days[d - 1]) { return null; }
        w = (w - 1) % s.weeks + 1;
        if (id === "ppl") { var x = PPL.weeks[w - 1][d - 1]; return { n: x[0], ex: x[1].map(function (i) { return PPL.ex[i]; }) }; }
        var f = s.p.phases.filter(function (q) { return w >= q.from && w <= q.to; })[0], k = f.days[d - 1];
        return s.p.days[k + "-" + w] || s.p.days[k];
    }

    // ---------- days the app designed ----------
    // Effort by week of a 4-week block: eases in, then builds. Beginners stay a rep or so further from failure.
    var EFFORT = {
        main: [["6–7", "7", "7–8", "8"], ["7", "7–8", "8", "8–9"]], acc: [["7", "7–8", "8", "8–9"], ["7–8", "8", "8–9", "9"]], iso: [["7–8", "8", "8–9", "9"], ["8", "8–9", "9", "9–10"]]
    };
    EFFORT.core = EFFORT.iso;
    var FLAT = { main: ["7–8", "8"], acc: ["8", "8–9"], iso: ["8–9", "9"], core: ["8", "9"] }, HARD = { main: ["8", "8–9"], acc: ["9", "9–10"], iso: ["9", "10"], core: ["9", "9–10"] };
    // [ reps, % of max ] by week of the block. Each later block goes up 2.5%.
    var PERCENT = { strength: [["5", 72.5], ["5", 75], ["4", 80], ["3", 82.5]], other: [["8", 65], ["8", 67.5], ["6", 72.5], ["6", 75]] };
    var TT = { 120: "1–2", 180: "2–3", 240: "3–4" }, DROPS = /Raise|Curl|Fly|Pec Deck|Pushdown|Pressdown|Extension$|Abduction|Kickback/, STRETCH = /Leg Curl|Calf|Toe Press|Leg Extension/;
    function designed(def, day, w) {
        var how = def.how || {}, b = Math.floor((w - 1) / 4), i = (w - 1) % 4, pro = def.exp === "new" ? 0 : 1, last = b === Math.ceil(def.weeks / 4) - 1, extras = 0;
        var names = day.ex.map(function (e) { return b % 2 && how.rotate && e.b ? e.b : e.x; });
        return { n: day.n, ex: day.ex.map(function (e, x) {
            var n = names[x], role = EFFORT[e.r] ? e.r : "acc", pct = how.percent && role === "main" && MAX[n] && !how.low, s = [], sets = Math.max(1, Math.min(8, e.k || 3)), timed = /sec/.test(e.g), body = !!(n === e.x ? e.o : e.bo);
            if (how.ease && def.exp === "adv" && b > 0 && i === 0 && sets > 2) { sets--; }   // experienced lifters start each new block with a set less
            var effort = how.low ? HARD[role][i === 0 && how.ease ? 0 : pro] : how.ease ? EFFORT[role][pro][i] : FLAT[role][pro], reps = pct ? PERCENT[def.goal === "strength" ? "strength" : "other"][i] : null;
            if (!body && !timed && (role === "main" || role === "acc" && !day.ex.slice(0, x).some(function (o) { return o.r === "acc"; }))) { s.push(["warm", role === "main" ? "2–3 sets" : "1 set"]); }
            for (var k = 0; k < sets; k++) { s.push(["work", reps ? reps[0] : e.g, reps ? Math.min(90, reps[1] + 2.5 * b) + "% of max" : timed ? "Hard but steady" : "RPE " + effort]); }
            if (how.extras && i >= 2 && extras < 2 && role === "iso" && !timed && !body && !e.w) {
                if (STRETCH.test(n)) { s.push(["partial"]); extras++; } else if (DROPS.test(n)) { s.push(["drop", "", "", undefined, 0.75]); extras++; }
            }
            var others = day.ex.map(function (o, y) { return names[y]; }).filter(function (o) { return o !== n; });
            var out = { n: n, u: (e.u || []).concat(e.x, e.b || []).filter(function (o, y, all) { return o !== n && all.indexOf(o) === y && others.indexOf(o) < 0; }), c: CUES[n] || "", t: e.t || 120, s: s };
            if (TT[e.t]) { out.tt = TT[e.t]; }
            if (pct) { out.max = MAX[n]; }
            if (how.climb && !pct && !timed && !body && sets >= 3 && (role === "main" || role === "acc") && /–/.test(e.g)) { out.up = true; }
            if (e.w === 1 && names[x + 1]) { out["with"] = ["first", names[x + 1]]; delete out.tt; }
            if (e.w === 2 && x) { out["with"] = ["second", names[x - 1]]; }
            return out;
        }) };
    }
    function day(def, d, w) { return d.from ? sourceDay(d.from, d.d, w) : designed(def, d, w); }
    function dayName(d) { var s = d.from && source(d.from); return d.from ? s ? s.days[d.d - 1] : "Missing day" : d.n; }

    // ---------- a saved program as one plan.js can run ----------
    var WHY = {
        ease: ["Build up, then ease off", "Women's Foundations and Upper Lower", "Each 4-week block starts comfortable and gets harder every week. The next block starts easier again, so you recover."],
        percent: ["Percent of your max", "Upper Lower", "Your biggest barbell lifts use a set share of your one-rep max, so the weight is worked out for you."],
        climb: ["Weights that climb", "the 10 Week Men's Program", "On bigger lifts you add weight each set. The last set is the heaviest, with the fewest reps."],
        low: ["Fewer sets, all out", "The Min-Max Program", "Only 2 sets of most exercises, taken to failure or a rep short. On barbell squats and presses, stop when you're sure you have none left, and use safeties."],
        extras: ["Finishers on the last set", "Thicc and Joocy Chest and Min-Max", "In the harder weeks, a couple of small exercises end with a drop set or partial reps."],
        supers: ["Supersets", "Upper Lower and Thicc and Joocy Chest", "Smaller exercises are done in pairs, one right after the other, to save time."],
        rotate: ["New exercises halfway", "Women's Foundations and Upper Lower", "Smaller exercises change every 4 weeks. The main lifts stay, so you can see them grow."]
    };
    function guide(def, own) {
        var out = [], how = def.how || {}, from = own.filter(function (s, i) { return own.indexOf(s) === i; });
        if (def.days.some(function (d) { return !d.from; })) {
            out.push(["What it borrows", Object.keys(WHY).filter(function (k) { return how[k]; }).map(function (k) { return WHY[k][0] + ", like " + WHY[k][1] + ". " + WHY[k][2]; }).concat(how.ease || how.low ? [] : ["Effort stays the same every week, so focus on adding weight or reps."])]);
            out.push(["How hard to push", ["RPE 7 means 3 reps left, RPE 8 means 2, RPE 9 means 1, and RPE 10 means none.", "Keep every rep of the first exercise clean. Save the real grind for the smaller ones."]]);
            out.push(["When to add weight", ["When every set reaches the top of the rep range at the right effort, go up a little next time.", "No weights? Slow the reps down, pause at the bottom, or move on to a harder version."]]);
        }
        if (from.length) { out.push(["Days from other programs", from.map(function (id) { var s = source(id); return s.n + ", by " + s.by + ". " + (s.weeks < def.weeks ? "It lasts " + s.weeks + " weeks, then starts over from its week 1." : "It follows that program's own weeks 1 to " + def.weeks + "."); }).concat("Days from different programs weren't planned together. If you're still sore from the last one, take a rest day first.")]); }
        out.push(["Your week", [def.days.length >= 6 ? "Keep one full rest day a week." : "Do the workouts in order, with rest days wherever they suit you. Try not to train the same muscles two days running.", "Miss a day? Pick up where you left off. Don't cram."]]);
        return out;
    }
    function compile(def) {
        var days = {}, keys = def.days.map(function (d, i) { return "d" + (i + 1); }), own = [], max = [], phases = [], w, how = def.how || {};
        for (w = 1; w <= def.weeks; w++) {
            def.days.forEach(function (d, i) { var x = day(def, d, w); if (x) { days["d" + (i + 1) + "-" + w] = x; x.ex.forEach(function (e) { if (e.max && max.indexOf(e.max) < 0) { max.push(e.max); } }); } });
        }
        def.days.forEach(function (d) { if (d.from) { own.push(d.from); } });
        for (w = 1; w <= def.weeks; w += 4) {
            var to = Math.min(def.weeks, w + 3);
            phases.push({ n: "Weeks " + w + " to " + to, from: w, to: to, days: keys, note: own.length === def.days.length ? "" : w === 1 ? (how.ease ? "Start lighter than you think. It gets harder each week." : "") : [how.ease ? "Eases off in week " + w + ", then builds again." : "", how.rotate ? "Some exercises change." : ""].filter(Boolean).join(" ") });
        }
        var by = own.filter(function (s, i) { return own.indexOf(s) === i; }).map(source).filter(Boolean);
        return {
            id: def.id, mine: true, n: def.n, sub: def.weeks + " weeks, " + (def.days.length === 1 ? "1 day" : def.days.length + " days") + " a week", by: by.map(function (s) { return s.n + " by " + s.by; }).join("; "), about: def.about || "", days: days, phases: phases,
            max: max.length ? Object.keys(WK.MAXES).filter(function (k) { return max.indexOf(k) >= 0; }) : null, guide: guide(def, own), warmFor: "5 min", warm: ["5 minutes of easy cardio, enough to feel warm", "A few slow reps of your first exercise with no weight or an empty bar"]
        };
    }
    function valid(d) { return d && typeof d === "object" && /^my[a-z0-9]{1,14}$/.test(d.id) && typeof d.n === "string" && [4, 8, 12].indexOf(d.weeks) >= 0 && Array.isArray(d.days) && d.days.length > 0 && d.days.length <= 7 && d.days.every(function (x) { return x && (x.from ? !!source(x.from) && x.d >= 1 && !!source(x.from).days[x.d - 1] : Array.isArray(x.ex) && x.ex.length > 0 && x.ex.every(function (e) { return e && typeof e.x === "string"; })); }); }
    function all() { var x = WK.readJSON("my:plans"); return (Array.isArray(x) ? x : []).filter(valid); }
    function put(list) { if (!list.length) { WK.drop("my:plans"); return true; } return WK.put("my:plans", JSON.stringify(list)); }
    var saved = all().map(compile);
    window.PLANS = saved.concat(PLANS);   // yours come first
    window.MINE = { all: all, get: function (id) { return all().filter(function (d) { return d.id === id; })[0] || null; }, put: put, compile: compile, day: day, dayName: dayName, sources: sources, source: source, sourceDay: sourceDay, WHY: WHY, CUES: CUES };
})();
