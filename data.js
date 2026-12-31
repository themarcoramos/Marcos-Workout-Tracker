/* Saved data, shared by every page: what's stored, workout history, personal records, totals, undo.
   Everything lives in this browser (localStorage). Nothing here is sent anywhere. (Looking up a barcode sends that number, and nothing else, to Open Food Facts: see nutri-core.js.)
     <field id>            what's typed on a workout page (weight, reps, RPE, tick, swap)
     <set id>-off          a set you took out of today's workout, so it doesn't count (see gym.js). Added sets are numbered from 21,
                           and added exercises are ex31 (or x31) and up, with their name saved under -sub
     hist:<exercise>       the last set logged for that exercise ("Last time")
     wk:<workout>          one finished or running workout: { t, u, l, p, q, s: [ { i, x, w, n, e, t } ] }
                           i = set id, x = exercise, w = weight, n = reps, e = RPE, t = when it was ticked
     ppl:run               how many times the PPL program has been restarted
     pr:base               heaviest weights logged before workout history existed
     custom:*, cu-*        Design your own program (see custom.js)
     pl-<program>-*        the other programs in plans.js: same fields, plus cardio ticks
     pl:run:<program>      how many times that program has been restarted
     pl:test:<program>     which test you picked for its last week: reps or max
     pl:gear:<program>     what you have at home, like "cp" (see at-home.js). pl-<program>-w1-d1-gear is what a started workout used
     pl:max                one-rep maxes for programs that use a percentage: { squat, bench, deadlift, press, ... } (see MAXES)
     note:<exercise>       your own note for an exercise
     body:log              body weight entries: [ { t, w } ]
     nu:profile            nutrition targets: height, weight, goal, which guide (see fuel.js)
     nu:day:<yyyy-mm-dd>   what you ate and drank that day: { big, water, items }
     nu:foods              foods you added or scanned
     nu:meals              meals you saved: [ { id, n, items } ]
     nu:eat                how you like to eat: { meals, skip, foods } (see planner.js)
     nu:plan:<yyyy-mm-dd>  planned meals for a day
     nu:shop               what's ticked off the grocery list
     card:*                the C.A.R.D. Workout you're in, and how you like it (see cards.js)
     opts                  settings (see settings.js)
     stall:seen            when you last answered a "this lift is stuck" message, this device only
     timer:now             the rest timer that's running, this device only
     backup:*              this device only, never in a backup file (see backup.js)
   Restarting the program clears the fields but never the wk: history, so records survive it. */
(function () {
    "use strict";

    // ---------- storage (never throws, e.g. private mode) ----------
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function drop(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
    function parse(s) { try { return JSON.parse(s); } catch (e) { return null; } }
    function readJSON(k) { return parse(get(k)); }
    function keys(test) {
        var out = [];
        try {
            for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && test(k)) { out.push(k); } }
        } catch (e) { /* ignore */ }
        return out;
    }
    function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }

    // ---------- which saved keys belong to this app ----------
    // Other sites on the same github.io address share this storage, so never touch anything else.
    var PPL_FIELD = /^(?:p\d+(?:w\d+)?d\d+-|w\d+-(?:d\d+-)?|d\d+-)?(?:ex\d+-(?:sub|(?:warm\d?|work\d+)-(?:w|reps|rpe|done|off))|sub-[a-z0-9-]+)$/;
    var OWN_FIELD = /^cu-[A-Za-z0-9]{1,32}-\d+-[A-Za-z0-9]{1,32}-(?:sub|w\d+-(?:w|reps|rpe|done|off))$/;
    var PLAN_FIELD = /^pl-[a-z0-9]{1,16}-w\d+-d\d+-(?:ex\d+-(?:sub|(?:warm|work|more|back)\d+-(?:w|reps|rpe|done|off))|cardio\d+-done|gear)$/;
    var PLAIN = /^(?:ppl:run|pl:(?:run|test|gear):[a-z0-9]{1,16}|custom:sess:[A-Za-z0-9]{1,32})$/;
    var OBJECT = /^(?:lastDay$|pr:base$|custom:program$|pl:max$|opts$|card:(?:now|opts)$|nu:(?:profile|eat|shop)$|nu:(?:day|plan):\d{4}-\d\d-\d\d$|hist:|wk:)/;
    var LIST = /^(?:my:plans|custom:(?:exercises|log)|body:log|nu:foods|nu:meals)$/;
    var NOTE = /^note:./, NOTE_MAX = 500;
    function isOurs(k) { return PPL_FIELD.test(k) || PLAN_FIELD.test(k) || OWN_FIELD.test(k) || PLAIN.test(k) || OBJECT.test(k) || LIST.test(k) || NOTE.test(k); }
    // Structured values have to be the right shape, or the pages can't read them.
    function isUsable(k, v) {
        if (typeof v !== "string") { return false; }
        if (NOTE.test(k)) { return v.length <= NOTE_MAX; }
        if (LIST.test(k)) { return Array.isArray(parse(v)); }
        if (!OBJECT.test(k)) { return v.length <= 200; }
        var x = parse(v);
        if (!isObj(x)) { return false; }
        if (k === "custom:program") { return Array.isArray(x.days); }
        return k.indexOf("wk:") !== 0 || !!cleanWorkout(x);
    }

    // ---------- everything at once (backup, restore, undo) ----------
    function readAll() {
        var out = {};
        keys(isOurs).forEach(function (k) { out[k] = get(k); });
        return out;
    }
    function writeAll(data) {
        keys(isOurs).forEach(drop);
        return Object.keys(data).every(function (k) { return put(k, data[k]); });
    }
    // All or nothing: if the new data doesn't fit, what was here goes straight back.
    function replaceAll(data) {
        var before = readAll();
        if (writeAll(data)) { put("backup:restored", String(Date.now())); return true; }
        writeAll(before);
        return false;
    }
    var UNDO_DAYS = 7;
    function saveUndo(why, before) {
        var ok = put("backup:undo", JSON.stringify({ t: Date.now(), why: why, data: before }));
        if (!ok) { drop("backup:undo"); }
        return ok;
    }
    function undoInfo() {
        var u = readJSON("backup:undo");
        if (!isObj(u) || !isObj(u.data) || !(Date.now() - u.t < UNDO_DAYS * 864e5)) { drop("backup:undo"); return null; }
        return u;
    }
    function undo() {
        var u = undoInfo();
        if (!u || !replaceAll(u.data)) { return false; }
        drop("backup:undo");
        return true;
    }

    // ---------- settings ----------
    var DEFAULTS = { sound: true, awake: true, hints: true, fold: true, bar: 45, plates: [45, 35, 25, 10, 5, 2.5] };
    function opts() {
        var saved = readJSON("opts"), out = {};
        Object.keys(DEFAULTS).forEach(function (k) {
            var v = isObj(saved) ? saved[k] : undefined, d = DEFAULTS[k];
            out[k] = Array.isArray(d) ? (Array.isArray(v) ? v.filter(function (p) { return d.indexOf(p) >= 0; }) : d.slice())
                : typeof v === typeof d && (typeof d !== "number" || (v >= 0 && v <= 200)) ? v : d;
        });
        return out;
    }
    function setOpt(k, v) { var o = opts(); o[k] = v; return put("opts", JSON.stringify(o)); }

    // ---------- one-rep maxes ----------
    var MAXES = { squat: "Squat", bench: "Bench Press", deadlift: "Deadlift", press: "Overhead Press",
        front: "Front Squat", pause: "Pause Squat", close: "Close-Grip Bench Press", incline: "Incline Barbell Bench Press", sumo: "Sumo Deadlift", push: "Push Press", rack: "Rack Pull", legpress: "Leg Press",
        hack: "Hack Squat", dbbench: "DB Bench Press", rdl: "Barbell RDL", dbpress: "Seated DB Shoulder Press", row: "Barbell Row", dbrow: "Single-Arm DB Row", pulldown: "Lat Pulldown" };   // after the first four: only the Stronger By Science programs ask for these
    function maxes() {
        var saved = readJSON("pl:max"), out = {};
        Object.keys(MAXES).forEach(function (k) { var v = isObj(saved) ? parseFloat(saved[k]) : 0; if (v >= 20 && v <= 1500) { out[k] = v; } });
        return out;
    }
    function setMax(k, v) { var m = maxes(); if (v >= 20 && v <= 1500) { m[k] = v; } else { delete m[k]; } return put("pl:max", JSON.stringify(m)); }
    // tm: how far a program has moved this max so far (1.02 is up 2%). step: the smallest jump in weight.
    function percentOf(k, pct, tm, step) { var m = maxes()[k]; step = step || 5; return m ? Math.round(m * (tm || 1) * pct / step) * step : 0; }
    function percentFor(lift, pct) { return percentOf(lift.dataset.max, pct, +lift.dataset.tm, +lift.dataset.step); }
    // Your best guess at a max from hard sets of 6 reps or fewer in the last 4 months, or 0.
    function maxGuess(k) {
        var best = 0;
        workouts().forEach(function (r) {
            if (Date.now() - r.t > 120 * 864e5) { return; }
            r.s.forEach(function (s) { if (lift(s.x) === MAXES[k] && s.w > 0 && s.n >= 1 && s.n <= 6 && mainSet(s)) { best = Math.max(best, s.n === 1 ? s.w : s.w * (1 + s.n / 30)); } });
        });
        return Math.round(best / 5) * 5;
    }

    // ---------- exercise names ----------
    // The program pages spell a few exercises more than one way. clean() gives the one true spelling, and lift() also
    // drops set labels like "(Top Set)", so records and charts treat them as the same lift. What's saved never changes.
    var SPELLING = {
        "45 Hyperextension": "45° Hyperextension", "Close-Grip Push Up": "Close-Grip Push-Up", "Deficit Push Up": "Deficit Push-Up",
        "Diamond Pushup": "Diamond Push-Up", "Dumbbell RDL": "DB RDL", "Kneeling Modified Push Up": "Kneeling Modified Push-Up",
        "Med-Ball Close Grip Pushup": "Med-Ball Close Grip Push-Up", "Single-Arm Tricep Pressdown": "Single-Arm Triceps Pressdown",
        "Standing Dumbbell Arnold Press": "Standing DB Arnold Press",
        "Tricept Pressdown + Overhead Tricept Extension": "Triceps Pressdown + Overhead Triceps Extension"
    };
    function clean(x) {
        x = String(x).replace(/^[A-D]\d\s*[.:]\s*/, "").trim();
        return Object.prototype.hasOwnProperty.call(SPELLING, x) ? SPELLING[x] : x;
    }
    function lift(x) { return clean(x).replace(/\s*\((?:Top Set|Back Off AMRAP|Heavy|Feeder Sets|Failure Set)\)$/, ""); }

    // Is this done with a weight in your hands? "body" for bodyweight, "load" for bars, dumbbells and machines, "" when it's not clear.
    var KIND = null;
    function kindOf(x) {
        if (!KIND && window.EXERCISE_LIBRARY) {
            KIND = {};
            window.EXERCISE_LIBRARY.forEach(function (e) {
                var k = e.q === "body" ? "body" : /^(?:db|bar|mach|plate)$/.test(e.q) ? "load" : "";
                [e.n].concat(e.a || []).forEach(function (n) { if (!(n in KIND)) { KIND[n] = k; } });
            });
        }
        var n = lift(x);
        if (KIND && Object.prototype.hasOwnProperty.call(KIND, n)) { return KIND[n]; }
        return /stretch|\bband/i.test(n) ? "" : /push-?up|pull-?up|chin-?up|sit-?up|plank|\bdips?\b|leg raise/i.test(n) ? "body" : /\b(?:db|dumbbell|barbell|bar|cable|machine|smith)\b|deadlift|squat|press|pulldown|pushdown|pec deck/i.test(n) ? "load" : "";
    }

    // ---------- workout history ----------
    function num(v) { v = parseFloat(v); return isFinite(v) && v >= 0 ? v : 0; }
    function cleanWorkout(r) {
        if (!isObj(r) || !(r.t > 0) || !Array.isArray(r.s)) { return null; }
        return {
            t: r.t, u: r.u > 0 ? r.u : r.t, l: typeof r.l === "string" ? r.l : "", p: typeof r.p === "string" ? r.p : "", q: num(r.q),
            s: r.s.filter(function (s) { return isObj(s) && typeof s.x === "string" && s.x; }).map(function (s) {
                return { i: String(s.i), x: s.x, w: num(s.w), n: s.n == null ? null : num(s.n), e: s.e == null ? "" : String(s.e), t: s.t > 0 ? s.t : null };
            })
        };
    }
    function workout(id) { return cleanWorkout(readJSON("wk:" + id)); }
    function workouts() {
        return keys(function (k) { return k.indexOf("wk:") === 0; }).map(function (k) {
            var r = cleanWorkout(readJSON(k));
            if (r) { r.id = k.slice(3); }
            return r;
        }).filter(Boolean).sort(function (a, b) { return a.t - b.t; });
    }
    function volume(r) { return r.s.reduce(function (sum, s) { return sum + s.w * (s.n || 0); }, 0); }
    function reps(r) { return r.s.reduce(function (sum, s) { return sum + (s.n || 0); }, 0); }
    // Each run of the program gets its own ids, so week 1 the second time doesn't overwrite week 1 the first time.
    function run() { return parseInt(get("ppl:run"), 10) || 0; }
    function pplId(page) { var r = run(); return page + (r ? "#r" + r : ""); }
    function planRun(id) { return parseInt(get("pl:run:" + id), 10) || 0; }
    // Drop sets, rest-pause sets and back-off sets are lighter or shorter on purpose, so they count toward what you
    // lifted but not toward "Last time" or the next weight. A back-off set is still a full, hard set, so it counts in sets per muscle.
    function wholeSet(s) { return !/-more\d+-done$/.test(s.i); }   // false for drop, rest-pause, split and partial sets
    function mainSet(s) { return !/-(?:more|back)\d+-done$/.test(s.i); }

    // ---------- personal records ----------
    // Two kinds: the heaviest weight ever for an exercise, or more reps than ever at a weight you've used before.
    // The first time you log an exercise sets the mark to beat, so it doesn't count as a record.
    // Assisted lifts are skipped, because there less weight is better.
    function newBest() { return { w: 0, sets: {}, seen: false }; }
    function addSet(b, w, n) {
        b.seen = true;
        if (n === 0) { return; }
        if (w > b.w) { b.w = w; }
        if (n && !(b.sets[w] >= n)) { b.sets[w] = n; }
    }
    function startingBests() {
        var base = readJSON("pr:base"), out = {};
        if (isObj(base)) { Object.keys(base).forEach(function (n) { var x = lift(n); out[x] = out[x] || newBest(); addSet(out[x], num(base[n]), null); }); }
        return out;
    }
    // Finds the records in one workout given the bests before it, then folds the workout into those bests.
    function scan(r, bests) {
        var found = [], known = {};
        r.s.forEach(function (s) { var x = lift(s.x); known[x] = !!(bests[x] && bests[x].seen); });
        r.s.forEach(function (s) {
            if (!wholeSet(s) || !s.w && kindOf(s.x) === "load") { return; }   // no weight was entered, or reps in these come from short rests or partial range, so they can't be records
            var x = lift(s.x), b = bests[x] || (bests[x] = newBest());
            if (known[x] && s.n !== 0 && !/assisted/i.test(x)) {
                if (s.w > b.w) {
                    if (b.w > 0) { found.push({ i: s.i, x: x, w: s.w, n: s.n, t: s.t || r.t, kind: "weight", was: b.w }); }
                } else if (s.n && b.sets[s.w]) {
                    var most = 0;
                    Object.keys(b.sets).forEach(function (w) { if (parseFloat(w) >= s.w) { most = Math.max(most, b.sets[w]); } });
                    if (s.n > most) { found.push({ i: s.i, x: x, w: s.w, n: s.n, t: s.t || r.t, kind: "reps", was: most }); }
                }
            }
            addSet(b, s.w, s.n);
        });
        return found;
    }
    function recordsIn(id) {
        var bests = startingBests(), all = workouts();
        for (var i = 0; i < all.length; i++) {
            var found = scan(all[i], bests);
            if (all[i].id === id) { return found; }
        }
        return [];
    }
    // One line per exercise: the best of the workout's records for it.
    function topRecords(found) {
        var by = {};
        found.forEach(function (f) {
            var c = by[f.x];
            if (c && !(f.w > c.w || (f.w === c.w && f.n > c.n))) { return; }
            var kind = c && c.kind === "weight" ? "weight" : f.kind;
            by[f.x] = { i: f.i, x: f.x, w: f.w, n: f.n, t: f.t, kind: kind, was: c && c.kind === kind ? c.was : f.was };
        });
        return Object.keys(by).map(function (x) { return by[x]; });
    }
    // Everything the Records page shows, in one pass through the history.
    function overview() {
        var bests = startingBests(), all = workouts(), ex = {}, recent = [], total = 0;
        Object.keys(bests).forEach(function (x) { ex[x] = { x: x, w: bests[x].w, n: null, t: null, days: [] }; });
        all.forEach(function (r) {
            recent = recent.concat(topRecords(scan(r, bests)));
            total += volume(r);
            r.s.forEach(function (s) {
                var x = lift(s.x), e = ex[x] || (ex[x] = { x: x, w: 0, n: null, t: null, days: [] });
                if (s.n !== 0 && wholeSet(s) && (s.w > e.w || (s.w === e.w && (s.n || 0) > (e.n || 0)) || (!e.days.length && e.t === null && s.w === e.w))) {
                    e.w = s.w; e.n = s.n; e.t = s.t;
                }
                var d = e.days[e.days.length - 1];
                if (!d || d.id !== r.id) { d = { id: r.id, t: r.t, sets: [] }; e.days.push(d); }
                d.sets.push(s);
            });
        });
        return {
            total: total, workouts: all, recent: recent.reverse(),
            lifts: Object.keys(ex).map(function (x) { return ex[x]; }).sort(function (a, b) { return a.x.localeCompare(b.x); })
        };
    }
    // Weights logged before history existed have no dates or reps, but they still set the mark to beat.
    function carryOver() {
        var P = window.PROGRAM;
        if (get("pr:base") !== null || !P) { return; }
        var base = {}, tracked = {};
        workouts().forEach(function (r) { tracked[r.p] = true; });
        function add(x, w) { w = num(w); if (x && w > 0 && !(base[x] >= w)) { base[x] = w; } }
        P.phases.forEach(function (ph) { ph.weeks.forEach(function (wk) { wk.days.forEach(function (d) {
            if (tracked[d.file]) { return; }
            d.lifts.forEach(function (l) {
                d.ids.forEach(function (id) {
                    if (id.indexOf(l[0] + "-work") === 0 && get(id) === "true") { add(get(l[1]) || l[2], get(id.replace(/done$/, "w"))); }
                });
            });
        }); }); });
        keys(function (k) { return k.indexOf("hist:") === 0; }).forEach(function (k) {
            var h = readJSON(k);
            if (isObj(h) && !tracked[String(h.p).split("&s=")[0]] && !tracked[h.p]) { add(k.slice(5), h.w); }
        });
        put("pr:base", JSON.stringify(base));
    }

    // ---------- reset ----------
    function anyLogged() { return keys(function (k) { return PPL_FIELD.test(k) && !/^(?:.*-)?sub-/.test(k) && get(k) !== "" && get(k) !== "false"; }).length > 0; }
    // Empties every weight, rep, RPE and tick in the PPL program. Swaps, records and "Last time" stay.
    function restartProgram() {
        carryOver();
        saveUndo("restart", readAll());
        keys(function (k) { return PPL_FIELD.test(k) && !/^(?:.*-)?sub-/.test(k); }).forEach(drop);
        put("ppl:run", String(run() + 1));
        var last = readJSON("lastDay");
        if (last && !/^(?:custom|plan)-day\.html/.test(String(last.href))) { drop("lastDay"); }
        put("backup:restored", String(Date.now()));
    }
    // The same for one of the other programs.
    function planKeys(id) { return keys(function (k) { return PLAN_FIELD.test(k) && k.indexOf("pl-" + id + "-") === 0 && !/-sub$/.test(k); }); }
    function planLogged(id) { return planKeys(id).some(function (k) { return !/-gear$/.test(k) && get(k) !== "" && get(k) !== "false"; }); }
    function restartPlan(id) {
        saveUndo("restart", readAll());
        planKeys(id).forEach(drop);
        put("pl:run:" + id, String(planRun(id) + 1));
        var last = readJSON("lastDay");
        if (last && String(last.href).indexOf("plan-day.html?p=" + id + "&") === 0) { drop("lastDay"); }
        put("backup:restored", String(Date.now()));
    }
    // Takes a program you built off the list, along with the sets logged in it. Records and workout history stay.
    function removePlan(id) {
        saveUndo("delete", readAll());
        keys(function (k) { return PLAN_FIELD.test(k) && k.indexOf("pl-" + id + "-") === 0; }).forEach(drop);
        drop("pl:run:" + id);
        var list = readJSON("my:plans"), last = readJSON("lastDay");
        list = (Array.isArray(list) ? list : []).filter(function (p) { return p && p.id !== id; });
        if (list.length) { put("my:plans", JSON.stringify(list)); } else { drop("my:plans"); }
        if (last && String(last.href).indexOf("plan-day.html?p=" + id + "&") === 0) { drop("lastDay"); }
        put("backup:restored", String(Date.now()));
    }
    // Empties one workout and takes it out of the history.
    function clearWorkout(id, fieldIds) {
        saveUndo("clear", readAll());
        var gone = workout(id);
        fieldIds.forEach(drop);
        drop("wk:" + id);
        if (gone) {
            var all = workouts();
            gone.s.forEach(function (g) { lastSet(id, g.x, all); });
        }
        put("backup:restored", String(Date.now()));
    }
    // Works out "Last time" for an exercise again, after the workout it came from was changed or removed.
    function lastSet(id, x, all) {
        var h = readJSON("hist:" + x);
        if (!h || h.p !== id) { return; }
        drop("hist:" + x);
        for (var i = all.length - 1; i >= 0; i--) {
            var s = all[i].s.filter(function (y) { return y.x === x && y.w > 0 && mainSet(y); }).pop();
            if (s) { put("hist:" + x, JSON.stringify({ w: String(s.w), n: s.n == null ? "" : String(s.n), r: s.e, t: s.t || all[i].t, p: all[i].id })); break; }
        }
    }

    // Does this workout still match what's on its page, or has the program been restarted since?
    function isCurrent(id) {
        var m = /^plan-day\.html\?p=([a-z0-9]+)&/.exec(id), r = /&r=(\d+)$/.exec(id);
        if (m) { return (r ? +r[1] : 0) === planRun(m[1]); }
        return /^custom-day/.test(id) || pplId(id.replace(/#r\d+$/, "")) === id;
    }
    function dropFields(done) { ["w", "reps", "rpe", "done"].forEach(function (k) { drop(done.replace(/done$/, k)); }); }
    // Corrects a finished workout. sets is the whole new list; a set that isn't in it is removed.
    function editWorkout(id, sets) {
        var old = workout(id), raw = readJSON("wk:" + id), by = {};
        if (!old) { return false; }
        if (!sets.length) { return deleteWorkout(id); }
        saveUndo("edit", readAll());
        sets.forEach(function (s) { by[s.i] = s; });
        raw.s = sets;
        if (!put("wk:" + id, JSON.stringify(raw))) { return false; }
        if (isCurrent(id)) {
            old.s.forEach(function (o) {
                var s = by[o.i];
                if (get(o.i) !== "true") { return; }
                if (!s) { dropFields(o.i); return; }
                put(o.i.replace(/done$/, "w"), s.w > 0 ? String(s.w) : ""); put(o.i.replace(/done$/, "reps"), s.n === null ? "" : String(s.n)); put(o.i.replace(/done$/, "rpe"), s.e);
            });
        }
        var all = workouts();
        old.s.forEach(function (o) { lastSet(id, o.x, all); });
        put("backup:restored", String(Date.now()));
        return true;
    }
    function deleteWorkout(id) {
        var old = workout(id), now = old && isCurrent(id), f = [];
        if (!old) { return false; }
        if (now) { old.s.forEach(function (o) { if (get(o.i) === "true") { ["w", "reps", "rpe", "done"].forEach(function (k) { f.push(o.i.replace(/done$/, k)); }); } }); }
        clearWorkout(id, f);
        return true;
    }

    // ---------- a backup file ----------
    var APP = "marcos-workout-tracker", VERSION = 1;
    function download(blob, name) {
        var url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    }
    // On a phone this opens the share sheet (Save to Files, email, Drive...). Everywhere else it downloads.
    function sendFile(blob, name, ok, cancelled) {
        var file = null, touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
        try { file = new File([blob], name, { type: blob.type }); } catch (e) { /* old browser: download instead */ }
        if (touch && file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).then(ok, function (e) {
                if (e && e.name === "AbortError") { if (cancelled) { cancelled(); } return; }
                download(blob, name); ok();
            });
            return;
        }
        download(blob, name); ok();
    }
    function saveBackup(ok, cancelled) {
        var d = new Date(), name = "workout-backup-" + d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) + ".json";
        var text = JSON.stringify({ app: APP, v: VERSION, exported: d.toISOString(), data: readAll() }, null, 1);
        sendFile(new Blob([text], { type: "application/json" }), name, function () { put("backup:last", String(Date.now())); ok(name); }, cancelled);
    }
    // Days since the last backup, or -1 when there hasn't been one.
    function backupAge() { var t = parseInt(get("backup:last"), 10); return t ? Math.max(0, Math.floor((Date.now() - t) / 864e5)) : -1; }
    var BACKUP_EVERY = 7;
    function backupDue() { var a = backupAge(); return a < 0 || a >= BACKUP_EVERY; }

    // ---------- "that's about two hippos" ----------
    // Typical weights in pounds, rounded. Real ones vary, so the app always says "about".
    var THINGS = [
        ["bowling ball", "bowling balls", "🎳", 14], ["golden retriever", "golden retrievers", "🐕", 65], ["red kangaroo", "red kangaroos", "🦘", 150],
        ["giant panda", "giant pandas", "🐼", 230], ["silverback gorilla", "silverback gorillas", "🦍", 350], ["grizzly bear", "grizzly bears", "🐻", 600],
        ["touring motorcycle", "touring motorcycles", "🏍️", 800], ["horse", "horses", "🐎", 1100], ["dairy cow", "dairy cows", "🐄", 1500],
        ["compact car", "compact cars", "🚗", 2900], ["hippo", "hippos", "🦛", 3300], ["minivan", "minivans", "🚐", 4400], ["white rhino", "white rhinos", "🦏", 5000],
        ["Asian elephant", "Asian elephants", "🐘", 8800], ["ambulance", "ambulances", "🚑", 10500], ["African elephant", "African elephants", "🐘", 13000],
        ["T. rex", "T. rexes", "🦖", 18000], ["school bus", "school buses", "🚌", 25000], ["fire engine", "fire engines", "🚒", 38000],
        ["humpback whale", "humpback whales", "🐋", 60000], ["empty Boeing 737", "empty Boeing 737s", "✈️", 91000], ["blue whale", "blue whales", "🐳", 300000],
        ["Statue of Liberty", "Statues of Liberty", "🗽", 450000], ["International Space Station", "International Space Stations", "🛰️", 925000],
        ["fueled Saturn V rocket", "fueled Saturn V rockets", "🚀", 6200000]
    ];
    var COUNT = ["", "one", "two", "three", "four", "five", "six"];
    function compare(lb, seed) {
        if (!(lb >= 10)) { return null; }
        var fits = THINGS.map(function (t) {
            var k = Math.max(1, Math.min(6, Math.round(lb / t[3])));
            return { k: k, thing: t, off: Math.abs(lb - k * t[3]) / lb };
        }).sort(function (a, b) { return (a.off + a.k * 0.01) - (b.off + b.k * 0.01); });
        var good = fits.filter(function (f) { return f.off <= 0.08; }).slice(0, 3), h = 0;
        String(seed || "").split("").forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
        var f = good.length ? good[h % good.length] : fits[0], the = /^(Statue|International)/.test(f.thing[0]);
        if (!good.length && f.off > 0.5) { return { icon: "🏋️", text: lb > f.thing[3] ? "more than six " + f.thing[1] : "lighter than one " + f.thing[0] }; }
        return { icon: f.thing[2], text: "about " + (f.k === 1 ? (the ? "the " : "one ") + f.thing[0] : COUNT[f.k] + " " + f.thing[1]) };
    }

    // ---------- wording ----------
    function commas(n) { return (Math.round(n * 10) / 10).toLocaleString("en-US"); }
    function setText(w, n, x) { return (w > 0 ? commas(w) + " lb" : noWeight(x)) + (n ? " × " + n : ""); }
    function noWeight(x) { return kindOf(x) === "body" ? "Bodyweight" : "No weight"; }
    function ago(t) {
        var a = new Date(), b = new Date(t);
        var d = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
        return d <= 0 ? "Today" : d === 1 ? "Yesterday" : d < 7 ? d + " days ago"
            : b.toLocaleDateString(undefined, a.getFullYear() === b.getFullYear() ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
    }

    carryOver();
    window.WK = {
        MAXES: MAXES, maxes: maxes, setMax: setMax, percentOf: percentOf, percentFor: percentFor, maxGuess: maxGuess,
        get: get, put: put, drop: drop, parse: parse, readJSON: readJSON, isOurs: isOurs, isUsable: isUsable, readAll: readAll, replaceAll: replaceAll,
        planRun: planRun, planLogged: planLogged, restartPlan: restartPlan, removePlan: removePlan, mainSet: mainSet, wholeSet: wholeSet,
        kindOf: kindOf, noWeight: noWeight, editWorkout: editWorkout, deleteWorkout: deleteWorkout,
        APP: APP, VERSION: VERSION, sendFile: sendFile, saveBackup: saveBackup, backupAge: backupAge, backupDue: backupDue,
        opts: opts, setOpt: setOpt, clean: clean, lift: lift, noteMax: NOTE_MAX,
        saveUndo: saveUndo, undoInfo: undoInfo, undo: undo, workout: workout, workouts: workouts, volume: volume, reps: reps, pplId: pplId,
        recordsIn: recordsIn, topRecords: topRecords, overview: overview, carryOver: carryOver, anyLogged: anyLogged, restartProgram: restartProgram,
        clearWorkout: clearWorkout, compare: compare, commas: commas, setText: setText, ago: ago
    };
})();
