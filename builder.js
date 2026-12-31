/* Designs a program from your answers. No page code here: build.js draws the questions and the editor.
   POOL lists exercises for each kind of movement, best first: [ name, where, hard on, level ]
     where    g gym, h home barbell and rack, d dumbbells and a bench, n no equipment: floor space and nothing else
     hard on  s shoulders, b lower back, k knees, e elbows and wrists
     level    1 = skip for beginners */
(function () {
    "use strict";
    var L = window.LIFT;
    var POOL = {
        squat: [["Squat", "gh", "bk"], ["Leg Press", "g", ""], ["Hack Squat", "g", "k"], ["Goblet Squat", "ghd", "k"], ["Smith Machine Squat", "g", "k"], ["Front Squat", "gh", "ke", 1], ["Pendulum Squat", "g", "k", 1], ["Bodyweight Squat", "n", ""], ["Pistol Squat", "n", "k", 1]],
        dead: [["Deadlift", "gh", "b"], ["Trap Bar Deadlift", "g", "b"], ["Sumo Deadlift", "gh", "b"], ["DB RDL", "ghd", "b"], ["Barbell Hip Thrust", "gh", ""], ["Cable Pull-Through", "g", ""], ["Glute Bridge", "ghdn", ""]],
        hinge: [["Barbell RDL", "gh", "b"], ["DB RDL", "ghd", "b"], ["Cable Pull-Through", "g", ""], ["Stiff-Leg Deadlift", "gh", "b", 1], ["Seated Cable Deadlift", "g", "b"], ["45° Hyperextension", "g", "b"], ["Single-Leg DB RDL", "ghd", "b"], ["Glute Bridge", "hdn", ""], ["Sliding Leg Curl", "hd", ""], ["Bodyweight Single-Leg RDL", "n", ""], ["Glute Bridge Walkout", "n", ""]],
        glute: [["Barbell Hip Thrust", "gh", ""], ["Machine Hip Thrust", "g", ""], ["Cable Pull-Through", "g", ""], ["Barbell Glute Bridge", "h", ""], ["Single-Leg Glute Bridge", "n", ""], ["Glute Bridge", "hdn", ""], ["Single-Leg DB RDL", "hd", "b"]],
        gluteiso: [["Machine Hip Abduction", "g", ""], ["Cable Glute Kickback", "g", ""], ["Cable Hip Abduction", "g", ""], ["Machine Glute Kickback", "g", ""], ["Glute Bridge", "hdn", ""], ["Standing Plate Abduction", "h", ""]],
        lunge: [["Bulgarian Split Squat", "ghd", "k"], ["Walking Lunge", "ghd", "k"], ["DB Step-Up", "ghd", "k"], ["DB Reverse Lunge", "ghd", "k"], ["Smith Machine Lunge", "g", "k"], ["Bodyweight Split Squat", "n", "k"], ["Bodyweight Reverse Lunge", "n", "k"], ["Walking Lunge", "n", "k"]],
        quadiso: [["Leg Extension", "g", "k"], ["Single-Leg Leg Extension", "g", "k"], ["Goblet Squat", "hd", "k"], ["Reverse Nordic", "hdn", "k", 1], ["Sissy Squat", "hd", "k", 1], ["Wall Sit", "hd", "k"], ["Squat Jump", "n", "k"]],
        ham: [["Seated Leg Curl", "g", ""], ["Lying Leg Curl", "g", ""], ["DB Hamstring Curl", "hd", ""], ["Sliding Leg Curl", "hd", ""], ["Nordic Ham Curl", "hd", "", 1], ["Glute Bridge Walkout", "n", ""]],
        calf: [["Standing Calf Raise", "ghdn", ""], ["Seated Calf Raise", "g", ""], ["Leg Press Toe Press", "g", ""], ["Standing Barbell Calf Raise", "h", ""]],
        hpress: [["Bench Press", "gh", "s"], ["DB Bench Press", "ghd", ""], ["Machine Chest Press", "g", ""], ["Smith Machine Bench Press", "g", "s"], ["Push-Up", "n", ""], ["Hindu Push-Up", "n", "s"], ["Kneeling Modified Push-Up", "n", ""]],
        incline: [["Incline DB Press", "ghd", ""], ["Incline Barbell Bench Press", "gh", "s"], ["Incline Machine Press", "g", ""], ["Incline Smith Machine Press", "g", "s"], ["Low Incline DB Press", "hd", ""], ["Hindu Push-Up", "n", "s"], ["Push-Up", "n", ""]],
        fly: [["Pec Deck", "g", "s"], ["Mid Cable Fly", "g", ""], ["Low-to-High Cable Fly", "g", ""], ["DB Flye", "hd", "s"], ["Incline DB Flye", "hd", "s"], ["Close-Grip Push-Up", "hdn", "e"]],
        vpress: [["Overhead Press", "gh", "sb"], ["Seated DB Shoulder Press", "ghd", "s"], ["Machine Shoulder Press", "g", "s"], ["Standing DB Arnold Press", "hd", "s"], ["Pike Push-Up", "n", "s"], ["Hindu Push-Up", "n", "s"]],
        lateral: [["Cable Lateral Raise", "g", ""], ["DB Lateral Raise", "ghd", ""], ["Machine Lateral Raise", "g", ""], ["Lying Incline DB Lateral Raise", "hd", ""]],
        reardelt: [["Reverse Pec Deck", "g", ""], ["Face Pull", "g", ""], ["Reverse Cable Flye", "g", ""], ["Bent-Over Reverse DB Flye", "hd", "b"], ["Lying Reverse DB Flye", "hd", ""], ["Reverse Snow Angel", "n", ""], ["Prone Y Raise", "n", ""]],
        vpull: [["Lat Pulldown", "g", ""], ["Pull-Up", "gh", "", 1], ["Neutral-Grip Lat Pulldown", "g", ""], ["Chin-Up", "h", ""], ["Underhand Lat Pulldown", "g", "e"], ["Close-Grip Lat Pulldown", "g", ""], ["1-Arm Cable Pulldown", "g", ""], ["Bottom-Half DB Lat Pullover", "hd", ""], ["Superman Lat Pulldown", "n", ""], ["Alternating Superman", "n", ""]],
        hrow: [["Cable Seated Row", "g", ""], ["Barbell Row", "gh", "b"], ["Chest-Supported Machine Row", "g", ""], ["Single-Arm DB Row", "ghd", ""], ["Chest-Supported T-Bar Row", "g", ""], ["Incline Chest-Supported DB Row", "ghd", ""], ["Pendlay Row", "h", "b", 1], ["DB Bent-Over Row", "d", "b"], ["Back Widow", "n", ""], ["Reverse Snow Angel", "n", ""]],
        curl: [["EZ-Bar Curl", "gh", "e"], ["Incline DB Curl", "ghd", ""], ["Bayesian Curl", "g", ""], ["Hammer Curl", "ghd", ""], ["Cable Curl", "g", ""], ["Machine Preacher Curl", "g", "e"], ["DB Curl", "hd", ""], ["Barbell Curl", "h", "e"], ["Self-Resisted Curl", "n", ""]],
        tri: [["Rope Pushdown", "g", ""], ["Overhead Cable Triceps Extension", "g", "e"], ["Triceps Pressdown", "g", ""], ["Skull Crusher", "gh", "e"], ["Overhead DB Triceps Extension", "hd", "e"], ["DB Triceps Kickback", "hd", ""], ["DB Skull Crusher", "hd", "e"], ["Sphinx Push-Up", "n", "e"], ["Close-Grip Push-Up", "n", "e"]],
        core: [["Cable Crunch", "g", ""], ["Plank", "ghdn", ""], ["Hanging Knee Raise", "g", ""], ["Lying Leg Raise", "ghdn", "b"], ["Side Plank", "ghdn", ""], ["Bicycle Crunch", "hdn", ""], ["Crunch", "hdn", ""], ["Ab Wheel Rollout", "gh", "b", 1], ["Pallof Press", "g", ""]]
    };
    // When nothing in a group suits your equipment or joints, use this instead ("" = leave it out).
    var INSTEAD = { quadiso: "ham", lunge: "glute", vpress: "lateral", lateral: "reardelt", curl: "", tri: "", fly: "incline", vpull: "hrow", dead: "hinge", hinge: "glute", calf: "" };
    var ISO = { gluteiso: 1, quadiso: 1, ham: 1, calf: 1, fly: 1, lateral: 1, reardelt: 1, curl: 1, tri: 1 };
    var UPPER = ["hpress", "incline", "fly", "vpress", "lateral", "reardelt", "vpull", "hrow", "curl", "tri"], LOWER = ["squat", "dead", "hinge", "glute", "gluteiso", "lunge", "quadiso", "ham", "calf"];
    // Each day's movements in order of importance. As many as fit your time are used. * marks the main lifts.
    var DAYS = {
        "Full Body 1": "*squat *hpress hrow ham lateral curl core calf tri", "Full Body 2": "*dead *vpress vpull lunge incline tri core calf reardelt", "Full Body 3": "*squat *incline hrow glute vpull lateral curl tri quadiso core", "Full Body 4": "*hinge *hpress vpull quadiso lateral curl tri calf core",
        "Full Body 5": "*squat *vpress hrow ham fly core calf", "Full Body 6": "*glute *incline vpull lunge tri core",
        "Upper 1": "*hpress *hrow vpress vpull lateral tri curl fly reardelt", "Upper 2": "*vpress *vpull incline hrow curl tri reardelt lateral fly", "Upper 3": "*incline *hrow vpull lateral tri curl fly reardelt",
        "Lower 1": "*squat hinge quadiso ham calf core glute gluteiso", "Lower 2": "*dead lunge ham glute quadiso calf core gluteiso", "Lower 3": "*squat glute lunge ham calf quadiso core",
        "Push 1": "*hpress *vpress incline lateral tri fly tri", "Push 2": "*vpress *incline hpress lateral tri fly tri", "Pull 1": "*vpull *hrow hrow curl reardelt curl core", "Pull 2": "*hrow *vpull vpull reardelt curl curl core", "Legs 1": "*squat hinge quadiso ham calf core glute", "Legs 2": "*dead lunge ham quadiso glute calf core"
    };
    var SPLIT = {
        full: { n: "Full body", 2: ["Full Body 1", "Full Body 2"], 3: ["Full Body 1", "Full Body 2", "Full Body 3"], 4: ["Full Body 1", "Full Body 2", "Full Body 3", "Full Body 4"],
            5: ["Full Body 1", "Full Body 2", "Full Body 3", "Full Body 4", "Full Body 5"], 6: ["Full Body 1", "Full Body 2", "Full Body 3", "Full Body 4", "Full Body 5", "Full Body 6"] },
        ul: { n: "Upper and lower", 2: ["Upper 1", "Lower 1"], 4: ["Lower 1", "Upper 1", "Lower 2", "Upper 2"], 6: ["Lower 1", "Upper 1", "Lower 2", "Upper 2", "Lower 3", "Upper 3"] },
        ppl: { n: "Push, pull, legs", 3: ["Push 1", "Pull 1", "Legs 1"], 6: ["Push 1", "Pull 1", "Legs 1", "Push 2", "Pull 2", "Legs 2"] },
        mix: { n: "Upper, lower, push, pull, legs", 5: ["Upper 1", "Lower 1", "Push 2", "Pull 2", "Legs 2"] }
    };
    var AUTO = { 2: "full", 3: "full", 4: "ul", 5: "mix", 6: "ppl" };
    var FOCUS = { Chest: ["incline", "fly"], Back: ["vpull", "hrow"], Shoulders: ["lateral", "reardelt"], Arms: ["curl", "tri"], Glutes: ["glute", "gluteiso"], Quads: ["quadiso", "lunge"], Hamstrings: ["ham", "hinge"], Calves: ["calf"], Core: ["core"] };
    // Without equipment there are too few exercises to give each muscle its own day, so it's always full body.
    function splits(days, gear) { return Object.keys(SPLIT).filter(function (k) { return SPLIT[k][days] && (gear === "n" ? k === "full" : k !== "full" || days <= 4); }); }
    function region(name) {   // which movements belong on a day
        return /^Full/.test(name) ? UPPER.concat(LOWER, "core") : /^Upper/.test(name) ? UPPER.concat("core") : /^(Lower|Legs)/.test(name) ? LOWER.concat("core") : /^Push/.test(name) ? ["hpress", "incline", "fly", "vpress", "lateral", "tri"] : ["vpull", "hrow", "reardelt", "curl", "core"];
    }
    // What to switch on when you haven't chosen: what suits your goal, time and experience.
    function suggest(a) {
        var pro = a.exp === "adv", bar = a.gear === "g" || a.gear === "h";
        return { ease: true, percent: bar && a.exp !== "new" && a.goal === "strength", climb: a.gear !== "n" && a.exp !== "new" && a.goal === "both", low: a.exp !== "new" && a.goal === "keep" || pro && a.goal === "muscle" && a.time <= 30,
            twist: false, extras: a.gear !== "n" && a.exp !== "new" && a.goal === "muscle", supers: a.time <= 45 && a.goal !== "strength", rotate: a.exp !== "new" && a.weeks > 4,
            second: bar && a.exp !== "new" && a.goal === "strength" && a.time >= 60 };
    }
    // The short set of questions: your goal, days, weeks, time, experience, and whether to mix methods. The rest follows from those.
    function quick(a) {
        var s = suggest(a), mix = a.vary !== "same" && can("twist", a), bar = a.gear === "g" || a.gear === "h";
        s.twist = mix;
        if (mix) { s.percent = bar && a.exp !== "new" && (a.goal === "strength" || a.goal === "both"); s.climb = s.low = s.extras = false; s.rotate = a.weeks > 4; }
        return s;
    }
    function can(k, a) { return k === "percent" || k === "second" ? a.gear === "g" || a.gear === "h" : k === "climb" || k === "extras" || k === "twist" ? a.gear !== "n" : k === "rotate" ? a.weeks > 4 : true; }

    // ---------- choosing exercises ----------
    function noise(seed) { var x = seed % 2147483646 + 1; return function () { x = x * 48271 % 2147483647; return x / 2147483647; }; }
    function options(p, a, strict) {   // what you can do for a movement, best first
        return (POOL[p] || []).filter(function (e) {
            return e[1].indexOf(a.gear) >= 0 && !(e[3] && a.exp === "new") && !(strict && a.easy.some(function (j) { return e[2].indexOf(j) >= 0; }));
        }).map(function (e) { return e[0]; });
    }
    function resolve(p, a, tries) {   // a movement you can do, or "" when there isn't one
        if (!p || tries > 3) { return ""; }
        return options(p, a, true).length ? p : resolve(INSTEAD[p] === undefined ? "" : INSTEAD[p], a, (tries || 0) + 1);
    }
    var SECOND = { Squat: "Pause Squat", "Bench Press": "Paused Bench Press", Deadlift: "Deficit Deadlift" };
    var STR = { Squat: 1, "Front Squat": 1, Deadlift: 1, "Bench Press": 1, "Overhead Press": 1, "Barbell Row": 1, "Incline Barbell Bench Press": 1 };
    function choose(p, a, inDay, week, role, rnd) {
        var opts = options(p, a, true), best = "", top = 1e9;
        opts.forEach(function (n, i) {
            if (inDay[n]) { return; }
            var s = i + (week[n] || 0) * 3.2 + rnd() * a.shake;
            if (role === "main" && a.goal === "strength" && STR[n]) { s -= 4; }
            if (role !== "main" && STR[n]) { s += 2.5; }                                  // heavy barbell lifts belong first in the workout
            if (a.exp === "new" && a.goal !== "strength" && STR[n]) { s += 2.2; }         // machines and dumbbells are easier to learn on
            if (s < top) { top = s; best = n; }
        });
        return best;
    }
    var TIMED = /^(Plank|Side Plank|Wall Sit)$/;
    function numbers(name, p, role, a, how) {   // sets, reps, rest
        var g = a.goal, body = L.info(name).q === "body", sets = role === "main" ? (a.exp === "adv" ? 4 : 3) : a.exp === "new" ? 2 : 3, reps, rest;
        if (g === "strength" && role === "main" && a.time > 45) { sets++; }
        if (g === "keep" && role !== "main") { sets = 2; }
        if (a.time <= 45) { sets = Math.min(3, sets); }   // room for more exercises
        if (how.low) { sets = 2; }
        if (role === "main") { reps = g === "strength" ? (a.exp === "new" || !STR[name] ? "5–8" : "3–6") : g === "both" ? "5–8" : g === "keep" ? "6–8" : a.exp === "new" ? "8–10" : "6–10"; rest = g === "strength" && a.time > 45 ? 240 : 180; }
        else if (role === "acc") { reps = g === "strength" ? "6–10" : "8–12"; rest = 120; } else { reps = role === "core" ? "10–15" : /^(calf|lateral|reardelt|gluteiso)$/.test(p) ? "12–15" : "10–15"; rest = 90; }
        if (body) { reps = /Pull-Up|Chin-Up/.test(name) ? "5–10" : /Pistol|Nordic|Sissy/.test(name) ? "5–10" : role === "main" || role === "acc" ? "10–20" : "12–20"; rest = Math.min(rest, 120); }
        if (TIMED.test(name)) { reps = "30–45 sec"; }
        if (a.time <= 30) { rest = Math.max(60, rest - 60); }
        return { k: sets, g: reps, t: rest };
    }
    // Minutes for a list of exercises: warming up, about 40 seconds a set, and the rests.
    function minutes(ex) {
        return Math.round(ex.reduce(function (n, e) { return n + (e.r === "main" ? 180 : 40) + e.k * (40 + (e.w === 1 ? 10 : e.t)); }, 240) / 60);
    }
    function row(p, role, a, how, inDay, week, rnd) {
        var n = choose(p, a, inDay, week, role, rnd); if (!n) { return null; }
        var e = numbers(n, p, role, a, how), body = function (x) { return L.info(x).q === "body" ? 1 : 0; };
        e.x = n; e.r = role; e.p = p; if (body(n)) { e.o = 1; }
        var others = options(p, a, true).filter(function (o) { return o !== n && !inDay[o]; });
        e.u = others.slice(0, 4);
        if (role !== "main" && how.rotate) { var alt = others.filter(function (o) { return !week[o] && TIMED.test(o) === TIMED.test(n) && body(o) === body(n); })[0]; if (alt) { e.b = alt; if (body(alt)) { e.bo = 1; } } }
        return e;
    }
    /* a: { goal muscle|strength|both|keep, days 2-6, time 30|45|60|75|120 (no limit), exp new|mid|adv, gear g|h|d|n, focus [up to 2], easy [s b k e], weeks 4|6|8|10|12, split, how, seed } */
    function build(answers) {
        var a = {}, k; for (k in answers) { a[k] = answers[k]; }
        a.easy = a.easy || []; a.focus = a.focus || []; a.shake = a.seed ? 3.5 : 0;
        var rnd = noise(a.seed || 1), how = {}, s = a.how || suggest(a), week = {};
        ["ease", "percent", "climb", "low", "extras", "supers", "rotate", "twist", "second"].forEach(function (x) { how[x] = !!s[x] && can(x, a); });
        if (how.twist) { how.low = how.climb = how.extras = false; }   // the twists already use these
        if (how.low) { how.climb = how.percent = false; }
        var may = splits(a.days, a.gear), split = may.indexOf(a.split) >= 0 ? a.split : may.indexOf(AUTO[a.days]) >= 0 ? AUTO[a.days] : may[0];
        var want = {}; a.focus.forEach(function (f) { FOCUS[f].forEach(function (p) { want[p] = 1; }); });
        var days = SPLIT[split][a.days].map(function (name, di) {
            var slots = DAYS[name].split(" "), fits = region(name), mains = slots.filter(function (x) { return x.charAt(0) === "*"; }), rest = slots.slice(mains.length);
            // what you want to focus on moves up, right after the main lifts
            a.focus.forEach(function (f) {
                var ps = FOCUS[f].filter(function (p) { return fits.indexOf(p) >= 0; }); if (!ps.length) { return; }
                var p = ps[di % ps.length], at = rest.indexOf(p); if (at > 0) { rest.splice(at, 1); }
                if (at !== 0) { rest.splice(a.focus.indexOf(f) + (/^Full/.test(name) ? 1 : 0), 0, p); }   // full-body days keep their back exercise first
            });
            if (a.time <= 30 && mains.length > 1) { rest.unshift(mains.pop().slice(1)); }   // short on time: one main lift
            var ex = [], inDay = {};
            mains.concat(how.second && a.time >= 60 ? "+" : [], rest).some(function (slot) {
                if (slot === "+") {   // the harder version of the first main lift that has one
                    var big = ex.filter(function (x) { return SECOND[x.x] && !week[SECOND[x.x]]; })[0]; if (!big) { return false; }
                    var two = { k: 3, g: a.goal === "strength" ? "3–5" : "5–8", t: 180, x: SECOND[big.x], r: "acc", p: big.p, f: 1, u: options(big.p, a, true).filter(function (o) { return !inDay[o]; }).slice(0, 4) };
                    ex.push(two); inDay[two.x] = 1; return false;
                }
                var main = slot.charAt(0) === "*", p = resolve(main ? slot.slice(1) : slot, a), role = main && !ISO[p] ? "main" : p === "core" ? "core" : ISO[p] ? "iso" : "acc";
                if (!p) { return false; }
                var e = row(p, role, a, how, inDay, week, rnd); if (!e) { return false; }
                if (want[p] && role !== "main") { e.k = Math.min(5, e.k + 1); }
                var next = pairUp(ex.concat(e), how);
                if (ex.length >= 3 && minutes(next) > a.time + 3 || ex.length >= (a.time > 90 ? a.days > 5 ? 6 : a.days > 4 ? 7 : 8 : 9)) { return false; }   // something shorter further down may still fit
                ex.push(e); inDay[e.x] = 1; if (e.b) { inDay[e.b] = 1; }
                return false;
            });
            ex.forEach(function (e) { week[e.x] = (week[e.x] || 0) + 1; if (e.b) { week[e.b] = (week[e.b] || 0) + 1; } });
            return { n: name, ex: ex };
        });
        // Every week gets at least one direct exercise for biceps and one for triceps, if there's time for a fourth exercise.
        if (a.time >= 45 && a.goal !== "strength") {
            ["curl", "tri"].forEach(function (slot) {
                var p = resolve(slot, a), took = false;
                if (!p || days.some(function (d) { return d.ex.some(function (e) { return e.p === p; }); })) { return; }
                days.slice().reverse().forEach(function (d) {
                    if (took || region(d.n).indexOf(p) < 0) { return; }
                    for (var i = d.ex.length - 1; i > 2 && !took; i--) {
                        var old = d.ex[i]; if (old.r === "main" || want[old.p] || old.p === "curl" || old.p === "tri") { continue; }
                        var inDay = {}; d.ex.forEach(function (e, x) { if (x !== i) { inDay[e.x] = 1; if (e.b) { inDay[e.b] = 1; } } });
                        var e = row(p, "iso", a, how, inDay, week, rnd); if (e) { d.ex[i] = e; took = true; }
                    }
                });
            });
        }
        days.forEach(function (d) { d.ex = pairUp(d.ex, how); });
        return { n: "", weeks: a.weeks, goal: a.goal, exp: a.exp, how: how, days: days, a: answers, split: split };
    }
    // Supersets: neighbouring small exercises for different muscles, from the end of the workout back.
    function pairUp(ex, how) {
        ex = ex.map(function (e) { var c = {}; for (var k in e) { if (k !== "w") { c[k] = e[k]; } } return c; });
        if (!how || !how.supers) { return ex; }
        for (var i = ex.length - 1; i > 0; i -= 2) {
            var x = ex[i - 1], y = ex[i];
            if (x.r === "main" || y.r === "main" || x.r === "acc" && y.r === "acc" || L.info(x.x).g === L.info(y.x).g) { i++; continue; }
            y.k = x.k = Math.max(x.k, y.k); x.w = 1; y.w = 2;
        }
        return ex;
    }
    // Hard sets a week for each muscle group, from what's in the program's days in week w.
    function volume(days) {
        var by = {};
        days.forEach(function (d) { (d ? d.ex : []).forEach(function (e) { var g = L.info(e.n || e.x).g, n = e.s ? e.s.filter(function (s) { return s[0] === "work" || s[0] === "back"; }).length : e.k; by[g] = (by[g] || 0) + n; }); });
        return by;
    }
    function why(def, a) {   // a few plain sentences on how it fits
        var g = { muscle: "build muscle", strength: "get stronger", both: "get stronger and bigger", keep: "keep your muscle while you lose fat" }[a.goal], out = [];
        out.push(SPLIT[def.split].n + ", " + a.days + " days a week, to help you " + g + ".");
        if (a.focus.length) { out.push("Extra sets for " + a.focus.join(" and ").toLowerCase() + "."); }
        if (a.easy.length) { out.push("Leaves out the exercises that usually load your " + a.easy.map(function (j) { return { s: "shoulders", b: "lower back", k: "knees", e: "elbows and wrists" }[j]; }).join(" and ") + " the most."); }
        if (def.how.twist) { out.push("Your main lifts stay steady. The smaller ones get a different method most workouts, borrowed from your programs."); }
        if (a.exp === "new" && a.days > 4) { out.push("That's a lot of days for your first months. Three or four works just as well."); }
        if (a.gear === "n") { out.push("Without equipment it's hard to train your back and arms. A pull-up bar or a pair of dumbbells would help a lot."); }
        return out;
    }
    window.BUILDER = { build: build, suggest: suggest, quick: quick, can: can, splits: splits, SPLIT: SPLIT, AUTO: AUTO, FOCUS: FOCUS, POOL: POOL, options: options, minutes: minutes, volume: volume, why: why, pairUp: pairUp, numbers: numbers, region: region };
})();
