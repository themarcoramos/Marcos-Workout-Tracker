/* At Home, No Equipment: 8 weeks of full-body workouts that need only floor space, or whatever you say you have.
   Each place in a workout is a list, best first: [ exercise, what it needs, reps, cue ]. The first one you have everything for is used,
   and the rest you can do are its swaps. Needs: c chair or couch, t table, p pull-up bar, d dumbbells, b band, k backpack.
   "dk" needs both, "d/k" needs either, "" needs nothing. Every list has a "" one, so nothing is ever missing.
   What you have is saved as pl:gear:home. A workout you've started keeps its own copy (see gearFor in plan.js), so changing
   what you have never changes a workout you've logged. Never reorder the places in a day. */
(function () {
    "use strict";
    var LEG = " Reps are for each leg.", PACK = "Load it with books or water bottles.", TABLE = "Lie under the table and pull your chest to the edge. Test that it won't tip first.";
    var BAND = "Stand on the middle of the band. A wider stance makes it harder.";
    var PLACES = {
        push: [["Push-Up", "", "8–20", "Can't get 8? Go to your knees. Past 20? Take 4 seconds on the way down."], ["Kneeling Modified Push-Up", ""], ["Incline Push-Up", "c"], ["Hindu Push-Up", ""], ["Decline Push-Up", "c"], ["DB Floor Press", "d"]],
        pull: [["Pull-Up", "p", "4–12", "Full hang each rep. Can't get 4? Jump up and lower slowly for 5 seconds."], ["Inverted Row", "t", "8–15", TABLE], ["Single-Arm DB Row", "d", "8–15", "Free hand on your knee. Pull to your hip. Reps are for each arm."],
            ["Band Row", "b", "12–20", BAND + " Bend over and pull to your stomach."], ["Backpack Row", "k", "10–20", "Bend over, back flat, and pull it to your stomach. " + PACK],
            ["Superman Lat Pulldown", "", "12–20", "Face down, chest off the floor. Pull your elbows to your ribs like a pulldown and squeeze for 2 seconds."], ["Back Widow", ""], ["Reverse Snow Angel", ""]],
        squat: [["Goblet Squat", "d/k", "10–20", "Hold a dumbbell or a loaded backpack against your chest. Sit down between your knees."], ["Bodyweight Squat", "", "15–30", "Take 3 seconds down and pause for a second at the bottom."], ["Squat Jump", ""], ["Pistol Squat", ""]],
        ham: [["DB RDL", "d", "10–15", "Push your hips back, back flat, until your hamstrings stop you."], ["Glute Bridge Walkout", "", "6–15", "Hips up, walk your heels out a little at a time, then back in. Out and back is one rep."], ["Glute Bridge", ""], ["Nordic Ham Curl", "c"]],
        abs: [["Hanging Knee Raise", "p", "8–15", "Curl your hips up instead of just lifting your knees."], ["Reverse Crunch", "", "10–20", "Curl your hips off the floor. No swinging."], ["Lying Leg Raise", ""], ["V-Up", ""], ["Bicycle Crunch", ""]],
        calf: [["Standing Calf Raise", "", "12–25", "One leg at a time, with a 2-second pause at the top." + LEG]],
        over: [["Standing DB Shoulder Press", "d", "8–15", "Glutes tight, no leaning back."], ["Pike Push-Up", "", "5–15", "Hips high. Lower the top of your head toward the floor. Too hard? Do Hindu push-ups."], ["Hindu Push-Up", ""], ["Plank Shoulder Tap", ""]],
        row: [["Inverted Row", "t", "8–15", TABLE], ["DB Bent-Over Row", "d", "8–15", "Back flat, pull to your stomach."], ["Band Row", "b", "12–20", BAND + " Bend over and pull to your stomach."], ["Backpack Row", "k", "10–20", "Bend over, back flat, and pull it to your stomach. " + PACK],
            ["Chin-Up", "p", "4–12", "Palms toward you. Can't get 4? Jump up and lower slowly for 5 seconds."], ["Back Widow", "", "8–15", "On your back, knees bent, arms out. Drive your elbows into the floor to lift your upper back."], ["Superman Lat Pulldown", ""], ["Reverse Snow Angel", ""]],
        split: [["Bulgarian Split Squat", "c", "8–15", "Back foot on the chair or couch. Most of your weight on the front leg." + LEG], ["DB Reverse Lunge", "d", "8–15", "Long step back, front heel down." + LEG], ["Bodyweight Split Squat", "", "10–20", "Feet stay put. Drop straight down until your back knee almost touches." + LEG], ["Bodyweight Reverse Lunge", ""], ["Pistol Squat", ""]],
        glute: [["Single-Leg Hip Thrust", "c", "8–20", "Shoulders on the couch. Squeeze for a second at the top." + LEG], ["Single-Leg Glute Bridge", "", "10–20", "Drive through your heel and squeeze for a second at the top." + LEG], ["Glute Bridge", ""]],
        curl: [["DB Curl", "d", "10–15", "Turn your palms up as you curl. Lower for 3 seconds."], ["Band Curl", "b", "12–20", BAND], ["Backpack Curl", "k", "10–20", "Hold the top handle or the sides. " + PACK], ["Self-Resisted Curl", "", "8–15", "Push down on your wrist with your other hand the whole way up and down. Reps are for each arm."]],
        tri: [["Overhead DB Triceps Extension", "d", "10–15", "Elbows up, slow into the stretch."], ["Band Overhead Triceps Extension", "b", "12–20", "Stand on the band and press up behind your head."], ["Sphinx Push-Up", "", "5–15", "From a forearm plank, press up until your arms are straight. Too hard? Do it from your knees."], ["Close-Grip Push-Up", ""], ["Diamond Push-Up", ""], ["Bench Dip", "c"]],
        side: [["Side Plank", "", "20–45 sec", "Straight line from head to feet. Time is for each side."]],
        lunge: [["DB Lunge", "d", "8–15", "Dumbbells at your sides, front heel down." + LEG], ["Walking Lunge", "", "10–20", "Long steps. No room? Do them in place." + LEG], ["Bodyweight Reverse Lunge", ""], ["Bodyweight Split Squat", ""]],
        close: [["DB Floor Press", "d", "8–15", "On your back. Pause when your arms touch the floor."], ["Decline Push-Up", "c", "6–20", "Feet on the chair or couch, body in a straight line."], ["Close-Grip Push-Up", "", "6–15", "Hands just inside your shoulders, elbows close. Too hard? Go to your knees."], ["Diamond Push-Up", ""], ["Push-Up", ""], ["Kneeling Modified Push-Up", ""]],
        chin: [["Chin-Up", "p", "4–12", "Palms toward you, full hang each rep."], ["Inverted Row", "t", "8–15", TABLE], ["Single-Arm DB Row", "d", "8–15", "Pull to your hip and pause at the top. Reps are for each arm."], ["Band Row", "b", "12–20", BAND + " Bend over and pull to your stomach."], ["Backpack Row", "k", "10–20", "Bend over, back flat, and pull it to your stomach. " + PACK],
            ["Reverse Snow Angel", "", "10–20", "Face down, arms off the floor. Sweep them slowly from overhead to your hips and back."], ["Superman Lat Pulldown", ""], ["Back Widow", ""]],
        hinge: [["Single-Leg DB RDL", "d", "8–15", "Hips square, back flat." + LEG], ["Bodyweight Single-Leg RDL", "", "10–20", "Reach forward as your leg goes back. Go slowly and keep your hips square." + LEG], ["Glute Bridge Walkout", ""], ["Single-Leg Glute Bridge", ""]],
        delt: [["DB Lateral Raise", "d", "12–20", "Lead with your elbows, no swinging."], ["Band Lateral Raise", "b", "12–20", BAND], ["Prone Y Raise", "", "10–20", "Face down, arms in a Y, thumbs up. Lift and hold for 2 seconds."], ["Band Pull-Apart", "b"], ["Bent-Over Reverse DB Flye", "d"], ["Plank Shoulder Tap", ""]],
        twist: [["Bicycle Crunch", "", "12–25", "Slow, and twist from your ribs. Reps are for each side."], ["V-Up", ""], ["Lying Leg Raise", ""], ["Russian Twist", ""]],
        grip: [["Dead Hang", "p", "20–45 sec", "Hold the bar and breathe. Builds your grip and forearms."], ["Standing Calf Raise", "", "12–25", "One leg at a time, with a 2-second pause at the top." + LEG]],
        jump: [["Squat Jump", "", "8–15", "Land softly. Bad for your knees or your neighbors? Do fast bodyweight squats."], ["Bodyweight Squat", ""]],
        climb: [["Mountain Climber", "", "20–40 sec", "Hands under your shoulders, hips low, knees fast."], ["Bicycle Crunch", ""]],
        burpee: [["Burpee", "", "6–12", "Step back instead of jumping if you need to."], ["Bodyweight Squat", ""]],
        tap: [["Plank Shoulder Tap", "", "10–20", "Feet wide, and don't let your hips rock. Reps are for each side."], ["Plank", ""]],
        crawl: [["Bear Crawl", "", "20–40 sec", "Knees just off the floor. No room? Go two steps forward and two back."], ["Mountain Climber", ""]]
    };
    var DAYS = {
        d1: ["Push-ups, pull and squat", ["push", "pull", "squat", "ham", "abs", "calf"], 90],
        d2: ["Shoulders, glutes and arms", ["over", "row", "split", "glute", "curl", "tri", "side"], 90],
        d3: ["Lunge, chest and back", ["lunge", "close", "chin", "hinge", "delt", "twist", "grip"], 90],
        d4: ["Get your heart rate up", ["jump", "climb", "burpee", "tap", "crawl"], 45]
    };
    // Each week: sets, effort, and what's different. "slow" adds a tempo. "more" gives the first 4 exercises a fourth set. "test" makes the last set as many as you can.
    var WEEKS = [[2, "7"], [3, "7–8"], [3, "8"], [3, "8–9"], [3, "8", "slow"], [3, "8–9", "slow"], [3, "9", "more"], [3, "8–9", "test"]];
    function has(needs, gear) {
        return needs.split("/").some(function (all) { return all.split("").every(function (k) { return gear.indexOf(k) >= 0; }); });
    }
    function options(place, gear) {   // the main one always comes with its own reps and cue, so only full rows can be it
        var can = PLACES[place].filter(function (m) { return has(m[1], gear); }), first = can.filter(function (m) { return m[2]; })[0];
        return [first].concat(can.filter(function (m) { return m !== first; }));
    }
    function build(d, w, gear) {
        var plan = DAYS[d], week = WEEKS[w - 1], used = {};
        var ex = plan[1].map(function (place, x) {
            var all = options(place, gear), m = all[0], timed = /sec/.test(m[2]), extra = d === "d4", n = week[0] + (week[2] === "more" && x < 4 && !extra ? 1 : 0), s = [], c = m[3];
            for (var i = 1; i <= n; i++) { s.push(["work", week[2] === "test" && i === n && !timed && !extra ? "AMRAP" : m[2], extra || timed ? "RPE " + (w < 3 ? "7" : "8") : "RPE " + (week[2] === "test" && i === n ? "9–10" : week[1])]); }
            if (gear.indexOf("k") >= 0 && /^(?:Push-Up|Decline Push-Up|Bulgarian|Bodyweight Split|Walking|Single-Leg Hip|Single-Leg Glute|Standing Calf|Inverted|Pull-Up|Chin-Up)/.test(m[0]) && gear.indexOf("d") < 0) { c += " Getting easy? Wear your loaded backpack."; }
            used[m[0]] = 1;
            return { n: m[0], u: all.slice(1).map(function (o) { return o[0]; }), c: c, t: plan[2], p: week[2] === "slow" && !timed && !extra ? "3-1-1-0" : undefined, s: s };
        });
        ex.forEach(function (e, x) {   // arms are done back to back
            if (plan[1][x] === "curl") { e["with"] = ["first", ex[x + 1].n]; }
            if (plan[1][x] === "tri") { e["with"] = ["second", ex[x - 1].n]; }
        });
        return { n: plan[0], ex: ex };
    }
    var days = {}, memo = {};
    WEEKS.forEach(function (x, i) {
        Object.keys(DAYS).forEach(function (d) {
            days[d + "-" + (i + 1)] = { n: DAYS[d][0], fit: function (gear) { var k = d + (i + 1) + gear; return memo[k] = memo[k] || build(d, i + 1, gear); } };
        });
    });
    var all = ["d1", "d2", "d3", "d4"];
    window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
        id: "home", n: "At Home, No Equipment", sub: "8 weeks, 3 or 4 days a week", by: "Marco", nomix: true, days: days, easy: [1], warmFor: "5 min",
        gear: [["c", "Chair or couch"], ["t", "Sturdy table"], ["p", "Pull-up bar"], ["d", "Dumbbells"], ["b", "Resistance band"], ["k", "Backpack"]],
        about: "Full-body workouts you can do anywhere with floor space. Nothing to buy, hang from or hold. If you do have something, pick it below and the exercises change to use it.",
        own: "Made for this app, borrowing ideas from The Muscle Ladder and the C.A.R.D. Workout by Jeff Nippard. It isn't his, and he hasn't endorsed it. If you have pain or a health condition, check with a doctor before you start.",
        warm: ["March or jog in place: 1 minute", "Arm circles: 10 each way", "Slow bodyweight squats: 10", "Leg swings: 10 each leg", "Easy push-ups on your knees: 5 to 10"],
        phases: [
            { n: "Weeks 1 to 4: learn and build", from: 1, to: 4, days: all, opt: 4, note: "Week 1 is only 2 sets of each. Find the version of each exercise that fits the rep range." },
            { n: "Weeks 5 and 6: slow it down", from: 5, to: 6, days: all, opt: 4, note: "Take 3 seconds down and pause for 1. It's the best way to make body weight feel heavier." },
            { n: "Weeks 7 and 8: push it", from: 7, to: 8, days: all, opt: 4, note: "Week 7 adds a set to your first 4 exercises. In week 8, the last set of each is as many good reps as you can. Compare it with week 4." }
        ],
        guide: [
            ["Your week", ["3 full-body days with a day off between them, like Monday, Wednesday and Friday.", "Day 4 is optional cardio-style work. Skip it any time and your week still counts as done.", "Plan on 35 to 50 minutes."]],
            ["Picking what you have", ["Leave everything off if you have nothing. Every exercise then needs only the floor.", "Change it any time, like when you travel. Workouts you've already started keep their exercises.", "Each exercise has easier and harder swaps. They only show what you can do with what you picked."]],
            ["Getting stronger without weights", ["Anything from about 3 to 30 reps can build muscle, as long as the set ends close to failure.", "First add reps. When every set hits the top of the range, slow down, pause at the bottom, or swap to a harder version.", "Can't reach the bottom of the range? Swap to an easier version. That's not cheating."]],
            ["Your back is the hard one", ["With nothing to pull on, the floor exercises train your upper back, but they can't replace rows and pull-ups.", "A sturdy table for rows or a doorway bar makes the biggest difference of anything on the list."]],
            ["Stay safe", ["Test a table or chair with some weight before you trust it. Put a chair against a wall.", "Check that a doorway bar is locked in before you hang from it, and look a band over for cracks.", "Stop if a joint hurts."]],
            ["Short on time?", ["Do the first 4 exercises and call it a day. They cover most of your body.", "Or deal 10 cards from the C.A.R.D. Workout, which also works with nothing."]],
            ["After week 8", ["Run it again with harder versions, or go back to the gym program you were on."]]
        ]
    });
    window.AT_HOME = { PLACES: PLACES, has: has };
})();
