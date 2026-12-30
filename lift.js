/* Training math, with no page code: what to lift next, warm-ups, plates, estimated one-rep max and weekly totals.
   Used by gym.js (workout pages) and progress.js. Needs data.js and exercises.js. */
(function () {
    "use strict";
    var WK = window.WK, DAY_MS = 864e5;

    // ---------- what kind of exercise is it? ----------
    var LIB = {};
    (window.EXERCISE_LIBRARY || []).forEach(function (e) {
        LIB[e.n.toLowerCase()] = e;
        (e.a || []).forEach(function (a) { LIB[a.toLowerCase()] = LIB[a.toLowerCase()] || e; });
    });
    var mine = null;
    function ownGroups() {   // muscle groups of exercises you added yourself
        if (mine) { return mine; }
        mine = {};
        var list = WK.readJSON("custom:exercises"), prog = WK.readJSON("custom:program");
        function add(e) { if (e && typeof e.n === "string" && e.g) { mine[e.n.toLowerCase()] = String(e.g); } }
        (Array.isArray(list) ? list : []).forEach(add);
        (prog && Array.isArray(prog.days) ? prog.days : []).forEach(function (d) { (d && Array.isArray(d.ex) ? d.ex : []).forEach(add); });
        return mine;
    }
    function guessGear(n) {
        return /\b(db|dumbbell)/i.test(n) ? "db" : /cable|machine|pulldown|pressdown|smith|pec deck/i.test(n) ? "mach"
            : /barbell|\bbar\b|deadlift|\bsquat\b|bench press/i.test(n) ? "bar" : "other";
    }
    function info(name) {
        var n = WK.lift(name), e = LIB[n.toLowerCase()];
        return { n: n, g: e ? e.g : ownGroups()[n.toLowerCase()] || "Other", q: e ? e.q : guessGear(n) };
    }
    // Two-dumbbell lifts are logged as both dumbbells together, so they go up 10 lb at a time (5 a hand).
    var ONE_DB = /single|1-arm|one-arm|goblet|french press|pullover|kroc|concentration|wood chopper|hamstring curl|skull|spider|preacher/i;
    function pair(name) { return info(name).q === "db" && !ONE_DB.test(name); }
    function step(name) { return pair(name) || /leg press$/i.test(WK.lift(name)) ? 10 : 5; }
    function down(w, s) { return Math.floor(w / s + 1e-9) * s; }

    // ---------- estimated one-rep max (Epley) ----------
    // Only from sets of 12 reps or fewer; past that the estimate stops meaning much.
    function max1(w, n) { return w > 0 && n >= 1 && n <= 12 ? (n === 1 ? w : w * (1 + n / 30)) : null; }

    // ---------- what to lift next ----------
    // "3–5 reps" is [3, 5], "8+8 reps" is [16, 16]; AMRAP and timed sets have no numbers.
    function range(text) {
        var t = String(text || "").replace(/\s*reps?\s*$/i, "").trim();
        if (/^\d+(\s*\+\s*\d+)+$/.test(t)) { var sum = t.split("+").reduce(function (n, x) { return n + parseInt(x, 10); }, 0); return [sum, sum]; }
        var m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(t);
        return m ? [+m[1], +(m[2] || m[1])] : null;
    }
    function able(s, goal) { return s.n + (s.e ? 10 - s.e : 10 - goal) - (10 - goal); }   // reps in you at the target effort
    // Boils a workout's sets of one lift down to its heaviest weight, fewest reps there, and hardest RPE there.
    function top(sets) {
        var w = Math.max.apply(null, sets.map(function (s) { return s.w; }));
        var at = sets.filter(function (s) { return s.w === w && s.n > 0; });
        if (!at.length) { return null; }
        var e = at.map(function (s) { return parseFloat(s.e); }).filter(function (x) { return x >= 1 && x <= 10; });
        return { i: at[0].i, w: w, n: Math.min.apply(null, at.map(function (s) { return s.n; })), best: Math.max.apply(null, at.map(function (s) { return s.n; })), e: e.length ? Math.max.apply(null, e) : null };
    }
    function strength(s) { return s.w * (1 + (s.n + (s.e ? 10 - s.e : 1)) / 30); }
    /* past: earlier workouts, oldest first. target: "3–5 reps". goal: [low, high] RPE or null.
       Returns null (nothing useful to say) or { w, n, why, dir } where dir is up, same or down. */
    function next(name, target, goal, past, now, easy) {   // easy: matches the ids of sets from a planned lighter week
        if (/assisted|stretch/i.test(name)) { return null; }
        var me = WK.clean(name), days = [], loose = [];
        past.forEach(function (r) {
            var same = r.s.filter(function (s) { return WK.clean(s.x) === me && s.n > 0 && WK.mainSet(s); });
            var near = r.s.filter(function (s) { return WK.lift(s.x) === WK.lift(name) && s.n > 0 && WK.mainSet(s); });
            if (same.length && top(same)) { days.push({ t: r.t, s: top(same) }); }
            if (near.length && top(near)) { loose.push({ t: r.t, s: top(near) }); }
        });
        if (!days.length) { days = loose; }
        if (!days.length) { return null; }
        var d = days[days.length - 1], prev = days[days.length - 2];
        // After an easy week, go by the harder workout before it.
        if (prev && d.s.w > 0 && (d.s.e ? d.s.e <= 7 : easy && easy.test(d.s.i)) && d.t - prev.t < 35 * DAY_MS && strength(prev.s) > strength(d.s)) { d = prev; }
        var s = d.s, reps = range(target), rpe = goal ? (goal[0] + goal[1]) / 2 : 8.5, st = step(name), away = Math.floor((now - d.t) / DAY_MS);
        if (!reps) {
            if (!/amrap|failure|max sec/i.test(target)) { return null; }
            return { w: s.w, n: s.best + 1, dir: "same", why: "Your best set last time was " + s.best + ". Try to beat it." };
        }
        var lo = reps[0], hi = reps[1], can = able(s, rpe);
        if (!(s.w > 0)) {
            if (can >= hi) { return { w: 0, n: hi, dir: "up", why: "You've outgrown the target. Add a little weight or slow down each rep." }; }
            return { w: 0, n: Math.min(hi, Math.max(lo, s.n + 1)), dir: "same", why: "Same as last time, plus a rep if you have it." };
        }
        if (away > 21) {
            var eased = Math.max(st, down(s.w * 0.9, st));
            return { w: eased, n: lo, dir: "down", why: "It's been " + Math.floor(away / 7) + " weeks, so ease back in." };
        }
        // A different rep range this time: work it out from last time's estimated strength, and stay a little under it.
        if (s.n < lo - 3 || s.n > hi + 3) {
            var fit = down(strength(s) / (1 + ((lo + hi) / 2 + 10 - rpe) / 30) * 0.975, st);
            fit = Math.max(st, Math.min(down(s.w * 1.25, st), Math.max(down(s.w * 0.6, st), fit)));
            return { w: fit, n: lo, dir: fit > s.w ? "up" : fit < s.w ? "down" : "same", why: "Adjusted for this week's rep range." };
        }
        // Every rep of the target, within the target effort, means it's time to add weight.
        if (can >= hi || (s.n >= hi && (!s.e || !goal || s.e <= goal[1]))) {
            // A jump of more than 10% has to be earned with extra reps first.
            if (st / s.w > 0.1 && can < hi + 2) { return { w: s.w, n: hi + 1, dir: "same", why: "The next weight is a big jump, so get an extra rep first." }; }
            var jump = can >= hi + 3 && st * 2 / s.w <= 0.1 ? st * 2 : st;
            return { w: s.w + jump, n: lo, dir: "up", why: s.e && goal && s.e < goal[0] ? "Last time was easier than the target." : "You hit the top of the target last time." };
        }
        if (can >= lo) { return { w: s.w, n: Math.max(lo, Math.min(hi, s.n + (can > s.n - 1 ? 1 : 0))), dir: "same", why: "Same weight. Add a rep before adding weight." }; }
        if (can >= lo - 1) { return { w: s.w, n: lo, dir: "same", why: "You were close. Same weight, and get every rep." }; }
        var less = down(strength(s) / (1 + (lo + 10 - rpe) / 30), st);
        less = Math.max(st, Math.min(s.w - st, Math.max(down(s.w * 0.8, st), less)));
        return less < s.w ? { w: less, n: lo, dir: "down", why: goal && goal[1] <= 7 ? "This is a lighter week." : "Last time was harder than the target, so back off a little." } : { w: s.w, n: lo, dir: "same", why: "Same weight as last time." };
    }

    // ---------- stuck lifts ----------
    // A lift is stuck when your last 3 workouts with it didn't beat the one before them and aren't climbing.
    // since: when you last answered this, so it takes 3 more workouts to come up again.
    function stuck(name, past, since, now) {
        if (/assisted|stretch/i.test(name)) { return null; }
        var me = WK.clean(name), days = [];
        past.forEach(function (r) {
            var best = null;
            if (now - r.t > 70 * DAY_MS) { return; }
            r.s.forEach(function (s) {
                if (WK.clean(s.x) !== me || !(s.w > 0) || !WK.mainSet(s)) { return; }
                var v = max1(s.w, s.n), e = parseFloat(s.e) || 0;
                if (v && (!best || v > best.v)) { best = { v: v, w: s.w, n: s.n, e: e, t: r.t }; }
            });
            if (best) { days.push(best); }
        });
        var last = days.slice(-3), was = days[days.length - 4];
        if (!was || last[0].t <= (since || 0)) { return null; }
        if (last.every(function (d) { return d.e && d.e < 8; })) { return null; }   // easy on purpose
        var top = last.reduce(function (a, b) { return b.v > a.v ? b : a; });
        return top.v <= was.v * 1.005 && last[2].v <= last[0].v * 1.005 ? { w: was.w, n: was.n } : null;
    }

    // ---------- warm-ups ----------
    // A common ramp: more reps while it's light, fewer as you get close to your working weight.
    // When the program lists how many warm-up sets to do, sets is that number and the ramp follows the Ultimate PPL book:
    // one set at 60%, two at 50 and 70%, or three at 45, 65 and 85%, with fewer reps as it gets heavier.
    // A fourth set is the empty bar, unless the program has its own ramp.
    // own: 4 is a four-set ramp of 45, 60, 75 and 85%. A bigger number is how many reps the first, light set gets.
    // Or a list for each number of sets, { 4: [ [ share of your weight, reps ], ... ] }, where 0 is the empty bar.
    function warmups(name, w, lowReps, bar, sets, own) {
        var four = own === 4, first = own > 4 ? own : 0, barbell = info(name).q === "bar", st = step(name), out = [], last = 0;
        if (sets) {
            var r = lowReps || 8, high = r >= 15, few = function (x) { return Math.max(1, Math.round((high ? 10 : r) * x)); };
            var plan = sets === 1 ? [[0.6, high ? 8 : r]] : sets === 2 ? [[0.5, few(1)], [0.7, few(0.7)]] : sets === 3 || !four ? [[0.45, few(1)], [0.65, few(0.7)], [0.85, few(0.5)]]
                : [[0.45, few(1)], [0.6, few(0.7)], [0.75, few(0.5)], [0.85, few(0.4)]];
            if (first) {
                plan = sets === 1 ? [[0.6, first]] : sets === 2 ? [[0.5, first], [0.75, Math.min(r, first)]] : [[0.45, first], [0.65, Math.min(r, first)], [0.85, few(0.6)]];
            }
            var listed = own && own[sets]; if (listed) { plan = listed; }
            if (sets > 3 && !four && !listed && barbell && bar > 0 && w >= bar * 2.3) { out.push({ w: bar, n: 10, bar: true }); last = bar; }
            plan.forEach(function (p) {
                var x = Math.round(w * p[0] / st) * st;
                if (barbell && x < bar) { x = bar; }
                if (x > last && x < w) { out.push({ w: x, n: p[1], bar: barbell && x === bar }); last = x; }
            });
            return out;
        }
        var ramp = lowReps && lowReps <= 6 ? [[0.45, 8], [0.65, 4], [0.8, 2], [0.9, 1]] : [[0.5, 8], [0.7, 4], [0.85, 2]];
        if (barbell && bar > 0 && w >= bar * 1.6) { out.push({ w: bar, n: 10, bar: true }); last = bar; }
        ramp.forEach(function (r) {
            var x = Math.round(w * r[0] / st) * st;
            if (barbell && x < bar) { return; }
            if (x > last && x < w) { out.push({ w: x, n: r[1] }); last = x; }
        });
        return out;
    }

    // Weights for sets that get heavier up to w: about 5% less for each set before the last.
    function climb(w, sets, st) {
        var out = [w];
        for (var i = 1; i < sets; i++) { out.unshift(Math.min(out[0], Math.max(st, Math.round(w * (1 - 0.05 * i) / st) * st))); }
        return out;
    }

    // ---------- plates ----------
    // What goes on each side, using the plates you have. If the exact weight can't be made, loads the closest one under it.
    function plates(total, bar, have) {
        var side = (total - bar) / 2, on = [], left = side;
        if (!(side > 0)) { return { side: [], made: bar, exact: total === bar }; }
        have.slice().sort(function (a, b) { return b - a; }).forEach(function (p) { while (left >= p - 1e-9 && on.length < 14) { on.push(p); left -= p; } });
        var made = bar + 2 * on.reduce(function (a, b) { return a + b; }, 0);
        return { side: on, made: made, exact: Math.abs(made - total) < 1e-6 };
    }

    // ---------- weekly totals ----------
    function weekStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }   // Monday
    function week(all, start) {
        var end = new Date(start); end.setDate(end.getDate() + 7);
        var rows = all.filter(function (r) { return r.t >= start && r.t < end.getTime(); }), by = {}, sets = 0, lb = 0;
        rows.forEach(function (r) {
            lb += WK.volume(r);
            r.s.filter(function (s) { return WK.wholeSet(s) || /^card-/.test(s.i); }).forEach(function (s) { var g = info(s.x).g; by[g] = (by[g] || 0) + 1; sets++; });
        });
        return { workouts: rows.length, sets: sets, lb: lb, by: by };
    }

    // One point per training day for each lift: estimated max, heaviest weight, total weight.
    function series(all, name) {
        var out = [];
        all.forEach(function (r) {
            var sets = r.s.filter(function (s) { return WK.lift(s.x) === name && s.n !== 0; });
            if (!sets.length) { return; }
            var e = null, w = 0, v = 0, n = 0;
            sets.forEach(function (s) { v += s.w * (s.n || 0); if (!WK.wholeSet(s)) { return; } var m = max1(s.w, s.n); if (m && m > (e || 0)) { e = m; } w = Math.max(w, s.w); n = Math.max(n, s.n || 0); });
            var d = out[out.length - 1];
            if (d && new Date(d.t).toDateString() === new Date(r.t).toDateString()) {   // twice in one day is one point
                d.max = Math.max(d.max || 0, e || 0) || null; d.top = Math.max(d.top || 0, w) || null;
                d.vol = (d.vol || 0) + v || null; d.reps = Math.max(d.reps || 0, n) || null; d.sets = d.sets.concat(sets);
                return;
            }
            out.push({ t: r.t, max: e, top: w || null, vol: v || null, reps: n || null, sets: sets });
        });
        return out;
    }

    window.LIFT = { climb: climb, info: info, pair: pair, step: step, max1: max1, range: range, next: next, stuck: stuck, down: down, warmups: warmups, plates: plates, weekStart: weekStart, week: week, series: series };
})();
