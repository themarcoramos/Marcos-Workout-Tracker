/* Build a program page: the questions, and an editor for the result. The choosing is in builder.js, saving in my-plans.js. */
(function () {
    "use strict";
    var WK = window.WK, L = window.LIFT, B = window.BUILDER, M = window.MINE;
    function $(id) { return document.getElementById(id); }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    var editing = (/[?&]id=(my[a-z0-9]+)/.exec(location.search) || [])[1] || "", mode = "quick", def = null, touched = false, hand = false;
    var a = { goal: "strength", days: 4, time: 120, exp: "mid", vary: "mix", gear: "g", focus: [], easy: [], weeks: 8, split: "", seed: 0 }, how = null;

    // ---------- questions ----------
    var ASK = [
        ["goal", "What's your goal?", [["muscle", "Build muscle"], ["strength", "Get stronger"], ["both", "Both"], ["keep", "Keep muscle, lose fat"]]],
        ["days", "How many days a week?", [[2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]]],
        ["time", "How long is a workout?", [[30, "30 min"], [45, "45 min"], [60, "60 min"], [75, "75 min"], [120, "No limit"]]],
        ["exp", "How long have you been lifting?", [["new", "New to it"], ["mid", "6 months to 3 years"], ["adv", "Over 3 years"]]],
        ["gear", "What can you use?", [["g", "Full gym"], ["h", "Barbell and rack"], ["d", "Dumbbells and bench"], ["n", "No equipment"]]],
        ["focus", "Anything to focus on?", Object.keys(B.FOCUS).map(function (f) { return [f, f]; }), "Pick up to two, or none."],
        ["easy", "Anything to go easy on?", [["s", "Shoulders"], ["b", "Lower back"], ["k", "Knees"], ["e", "Elbows and wrists"]], "Leaves out the exercises that usually load it most. It isn't treatment, so get pain checked."],
        ["weeks", "How many weeks?", Object.keys(M.BLOCKS).map(function (w) { return [+w, w]; })],
        ["split", "How should it be split?", []]
    ];
    var QUICK = [
        ["goal", "What do you want most?", [["strength", "Get stronger"], ["muscle", "Build muscle"], ["both", "Both"], ["keep", "Keep muscle, lose fat"]]],
        ["days", "How many days a week?", ASK[1][2]],
        ["weeks", "How many weeks?", ASK[7][2]],
        ["time", "How long can you stay?", [[120, "As long as it takes"], [60, "About an hour"], [45, "45 min"]]],
        ["exp", "How long have you been lifting?", ASK[3][2]],
        ["vary", "How should it feel?", [["mix", "Mix it up"], ["same", "Keep it steady"]], "Mix it up gives most workouts a different method from your programs, like drop sets, supersets or climbing weights. Your main lifts stay steady."]
    ];
    function setup() {   // what the short version takes for granted
        var easy = a.easy.map(function (k) { return ASK[6][2].filter(function (o) { return o[0] === k; })[0][1].toLowerCase(); });
        return ASK[4][2].filter(function (o) { return o[0] === a.gear; })[0][1] + (a.focus.length ? ", extra " + a.focus.join(" and ").toLowerCase() : "") + (easy.length ? ", easy on " + easy.join(" and ") : "") + ".";
    }
    function ask(q) { return '<h2 class="ask-q">' + q[1] + '</h2>' + (q[3] ? '<p class="section-note">' + q[3] + '</p>' : "") + chips(q[0], q[2]); }
    function settings() { return how || B.suggest(a); }
    function chips(key, list) {
        return '<div class="chip-row" role="group" data-q="' + key + '">' + list.map(function (o) {
            var on = Array.isArray(a[key]) ? a[key].indexOf(o[0]) >= 0 : a[key] === o[0];
            return '<button type="button" class="pick-chip" data-v="' + o[0] + '" aria-pressed="' + on + '">' + esc(o[1]) + '</button>';
        }).join("") + '</div>';
    }
    function drawAsk() {
        var s = settings(), may = B.splits(a.days, a.gear);
        if (may.indexOf(a.split) < 0) { a.split = ""; }
        $("ask").innerHTML = '<div class="chip-row three" role="group" aria-label="How to build it">' + [["quick", "Quick"], ["app", "Detailed"], ["mix", "Mix days"]].map(function (m) { return '<button type="button" class="pick-chip" data-mode="' + m[0] + '" aria-pressed="' + (mode === m[0]) + '">' + m[1] + '</button>'; }).join("") + '</div>' +
            (mode === "quick" ? '<p class="section-note">Six questions, and the app takes the best parts of your programs from there.</p>' + QUICK.map(ask).join("") +
                '<p class="section-note setup">Set up for: ' + esc(setup()) + ' You can change that in Detailed.</p><div class="day-actions"><button type="button" class="btn" id="go">Build my program</button></div>'
                : mode === "mix" ? '<p class="section-note">Choose days from any of your programs and put them in one week. Each day follows its own program from week to week.</p><h2 class="ask-q">How many weeks?</h2>' + chips("weeks", ASK[7][2]) + '<div class="day-actions"><button type="button" class="btn" id="go">Choose days</button></div>'
                : ASK.map(function (q) {
                    var list = q[0] === "split" ? may.length > 1 ? [["", "Let the app choose"]].concat(may.map(function (k) { return [k, B.SPLIT[k].n]; })) : null : q[2];
                    return list ? ask([q[0], q[1], list, q[3]]) : "";
                }).join("") +
                '<h2 class="section-title">The best of your programs</h2><p class="section-note">These are set to suit your answers. Change any you like.</p><ul class="log-list">' + Object.keys(M.WHY).filter(function (k) { return B.can(k, a); }).map(function (k) {
                    var part = s.twist && /^(climb|low|extras)$/.test(k), off = part || s.low && !s.twist && (k === "percent" || k === "climb");
                    return '<li><label class="switch-row"><span class="row-main"><span class="log-name">' + esc(M.WHY[k][0]) + '</span><span class="row-sub">' + (part ? "Already one of the twists" : off ? "Not used with fewer sets, all out" : "From " + esc(M.WHY[k][1].replace(/^the /, ""))) + '</span></span><input type="checkbox" role="switch" data-how="' + k + '"' + (s[k] && !off ? " checked" : "") + (off ? " disabled" : "") + '></label></li>';
                }).join("") + '</ul><div class="day-actions"><button type="button" class="btn" id="go">Build my program</button></div>');
    }
    $("ask").addEventListener("click", function (e) {
        var m = e.target.closest("[data-mode]"), c = e.target.closest("[data-v]");
        if (m) { mode = m.getAttribute("data-mode"); if (mode === "quick" && [120, 60, 45].indexOf(a.time) < 0) { a.time = a.time < 45 ? 45 : 60; } drawAsk(); document.querySelector('[data-mode="' + mode + '"]').focus({ preventScroll: true }); return; }
        if (c) {
            var key = c.parentNode.getAttribute("data-q"), v = c.getAttribute("data-v"), y = window.scrollY;
            if (/^(days|time|weeks)$/.test(key)) { v = +v; }
            if (Array.isArray(a[key])) { var i = a[key].indexOf(v); if (i >= 0) { a[key].splice(i, 1); } else { a[key].push(v); if (key === "focus" && a.focus.length > 2) { a.focus.shift(); } } } else { a[key] = v; }
            drawAsk(); window.scrollTo(0, y);
            var again = document.querySelector('[data-q="' + key + '"] [data-v="' + c.getAttribute("data-v") + '"]'); if (again) { again.focus({ preventScroll: true }); }
            return;
        }
        if (e.target.id === "go") {
            if (mode === "mix") { def = { n: "", weeks: a.weeks, how: {}, days: [] }; hand = true; openEdit(); pickDays(); return; }
            a.seed = 0; if (mode === "quick") { a.split = ""; if ([120, 60, 45].indexOf(a.time) < 0) { a.time = 60; } how = B.quick(a); } make(); openEdit();
        }
    });
    $("ask").addEventListener("change", function (e) {
        var k = e.target.getAttribute("data-how"); if (!k) { return; }
        var s = settings(); how = {}; Object.keys(M.WHY).forEach(function (x) { how[x] = !!s[x]; }); how[k] = e.target.checked;
        var y = window.scrollY; drawAsk(); window.scrollTo(0, y);
        var again = document.querySelector('[data-how="' + k + '"]'); if (again) { again.focus({ preventScroll: true }); }
    });
    function make() {
        var q = {}; Object.keys(a).forEach(function (k) { q[k] = Array.isArray(a[k]) ? a[k].slice() : a[k]; }); q.how = how;
        var name = def ? def.n : ""; def = B.build(q); def.n = name; touched = false; hand = false;
    }

    // ---------- editor ----------
    function openEdit() { $("ask").hidden = true; $("edit").hidden = false; $("title").textContent = editing ? "Change your program" : "Your program"; drawEdit(); window.scrollTo(0, 0); }
    function suggestName() {
        if (hand) { return "My mix"; }
        return ({ muscle: "Muscle", strength: "Strength", both: "Size and strength", keep: "Lean" }[def.goal] || "My program") + ", " + def.days.length + (def.days.length === 1 ? " day" : " days");
    }
    function minutesOf(x) {   // a rough length for a day from another program
        return Math.round(x.ex.reduce(function (n, e) { return n + 60 + e.s.filter(function (s) { return s[0] !== "warm"; }).length * (40 + (e["with"] && e["with"][0] === "first" ? 10 : e.t)); }, 300) / 300) * 5;
    }
    function sets(n) { return n + (n === 1 ? " set" : " sets"); }
    function dayCard(d, i) {
        var from = d.from && M.source(d.from), first = d.from ? M.sourceDay(d.from, d.d, 1) : null, long = d.from ? minutesOf(first) : B.minutes(d.ex), tw = !d.from && d.ex.length && M.day(def, d, 1).twist;
        var arrow = function (dir, off) { return '<button type="button" class="icon-btn" data-move="' + i + "," + dir + '"' + (off ? " disabled" : "") + ' aria-label="Move day ' + (i + 1) + (dir < 0 ? " up" : " down") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir < 0 ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6") + '"/></svg></button>'; };
        return '<section class="mine build-day"><div class="build-top"><div class="row-main"><h2>Day ' + (i + 1) + ": " + esc(M.dayName(d)) + '</h2><span class="row-sub">' + (from ? "From " + esc(from.n) + ", about " : "About ") + long + ' min' + (tw ? '. Week 1 twist: ' + esc(tw[0].toLowerCase()) : '') + '</span></div><span class="ex-move">' + arrow(-1, i === 0) + arrow(1, i === def.days.length - 1) + '</span></div><ul class="log-list">' +
            (d.from ? first.ex.map(function (e) { return '<li><span class="row-main"><span class="log-name">' + esc(e.n) + '</span></span><span class="log-meta">' + (e.s[0][0] === "hold" ? "Stretch" : sets(e.s.filter(function (s) { return s[0] === "work" || s[0] === "back"; }).length)) + '</span></li>'; }).join("")
                : d.ex.map(function (e, x) { return '<li class="' + (e.w ? "in-pair" + e.w : "") + '"><button type="button" class="as-row build-row" data-ex="' + i + "," + x + '"><span class="row-main"><span class="log-name">' + esc(e.x) + '</span><span class="row-sub">' + (e.w === 1 ? "Superset with the next one" : e.b && def.how.rotate && def.weeks > 4 ? "Then " + esc(e.b) + " from week " + (M.BLOCKS[def.weeks][0] + 1) : "") + '</span></span><span class="log-meta">' + e.k + " × " + esc(e.g) + '</span></button></li>'; }).join("")) +
            '</ul><div class="mine-actions">' + (d.from ? "" : '<button type="button" class="mini-btn" data-addex="' + i + '">+ Exercise</button>') + '<button type="button" class="mini-btn danger" data-delday="' + i + '">Remove day</button></div></section>';
    }
    function drawEdit() {
        var by = B.volume(def.days.map(function (d) { return M.day(def, d, 1); })), most = Math.max.apply(null, [1].concat(Object.keys(by).map(function (k) { return by[k]; }))), logged = editing && WK.planLogged(editing);
        var groups = window.EXERCISE_GROUPS.filter(function (g) { return by[g]; });
        $("edit").innerHTML = '<label class="nu-field">Name<input class="in left" id="name" maxlength="40" placeholder="' + esc(def.days.length ? suggestName() : "My mix") + '" aria-label="Program name" autocomplete="off" value="' + esc(def.n) + '"></label>' +
            (!hand && def.a && !touched && def.split ? '<div class="fit">' + B.why(def, def.a).map(function (x) { return '<p class="section-note">' + esc(x) + '</p>'; }).join("") + '</div>' : "") +
            (logged ? '<p class="notice">You\'ve already logged workouts in this one, so your changes will be saved as a new program. The old one stays as it is.</p>' : "") +
            (def.days.length ? def.days.map(dayCard).join("") : '<div class="empty"><strong>No days yet</strong>Add days from your programs, or start a blank one.</div>') +
            '<div class="day-actions">' + (def.days.length < 7 ? '<button type="button" class="btn secondary" id="add-from">+ Add a day from a program</button><button type="button" class="btn secondary" id="add-blank">+ Add a blank day</button>' : "") + (!hand && def.a ? '<button type="button" class="btn secondary" id="again">Try other exercises</button>' : "") + '</div>' +
            (groups.length ? '<h2 class="section-title">Sets per muscle each week</h2><p class="section-note">Around 10 is plenty for most people. Presses and rows work your arms too, which isn\'t counted here.</p><ul class="bars">' + groups.map(function (g) { return '<li><span>' + esc(g) + '</span><span class="track"><span style="width:' + (by[g] / most * 100).toFixed(1) + '%"></span></span><strong>' + by[g] + '</strong></li>'; }).join("") + '</ul>' : "") +
            '<div class="day-actions">' + (editing ? "" : '<button type="button" class="btn secondary" id="back-ask">' + (hand ? "Start over" : "Change my answers") + '</button>') + '</div>' +
            '<div class="save-bar"><div><button type="button" class="btn" id="save"' + (def.days.length ? "" : " disabled") + '>Save program</button></div></div>';
    }
    function redraw() { var y = window.scrollY; drawEdit(); window.scrollTo(0, y); }
    $("edit").addEventListener("input", function (e) { if (e.target.id === "name") { def.n = e.target.value; } });
    $("edit").addEventListener("click", function (e) {
        var t = e.target, mv = t.closest("[data-move]"), del = t.closest("[data-delday]"), ex = t.closest("[data-ex]"), add = t.closest("[data-addex]"), id = t.id;
        if (mv) { var m = mv.getAttribute("data-move").split(","), i = +m[0], j = i + +m[1], d = def.days[i]; def.days[i] = def.days[j]; def.days[j] = d; redraw(); var f = document.querySelector('[data-move="' + j + "," + m[1] + '"]'); if (f) { f.focus({ preventScroll: true }); } }
        if (del) { def.days.splice(+del.getAttribute("data-delday"), 1); touched = true; redraw(); }
        if (ex) { ex = ex.getAttribute("data-ex").split(","); editExercise(+ex[0], +ex[1]); }
        if (add) { choose(+add.getAttribute("data-addex"), -1); }
        if (id === "add-from") { pickDays(); }
        if (id === "add-blank") { def.days.push({ n: "Workout " + (def.days.length + 1), ex: [] }); touched = true; redraw(); choose(def.days.length - 1, -1); }
        if (id === "again") { a = Object.assign({}, a, def.a, { seed: Math.floor(Math.random() * 1e6) + 1 }); how = def.a.how || null; make(); redraw(); }
        if (id === "back-ask") { $("edit").hidden = true; $("ask").hidden = false; $("title").textContent = "Build a program"; drawAsk(); window.scrollTo(0, 0); }
        if (id === "save") { saveAll(); }
    });
    function saveAll() {
        def.days = def.days.filter(function (d) { return d.from || d.ex.length; });
        if (!def.days.length) { redraw(); return; }
        def.days.forEach(function (d) { (d.ex || []).forEach(function (e) { e.m = L.info(e.x).g; if (e.b) { e.bm = L.info(e.b).g; } else { delete e.bm; } }); });
        var list = M.all(), keep = editing && !WK.planLogged(editing), out = { id: keep ? editing : "my" + Date.now().toString(36), n: def.n.trim() || suggestName(), weeks: def.weeks, goal: def.goal, exp: def.exp, how: def.how, days: def.days, a: def.a, split: def.split };
        if (keep) { list = list.map(function (p) { return p.id === editing ? out : p; }); } else { list.unshift(out); }
        if (M.put(list)) { location.href = "plan.html?p=" + out.id; } else { $("save-error").hidden = false; window.scrollTo(0, 0); }
    }

    // ---------- sheets ----------
    function sheet(title, html, close) {
        document.querySelectorAll("dialog.detail").forEach(function (x) { x.remove(); });
        var d = document.createElement("dialog"); d.className = "sheet detail"; d.setAttribute("aria-label", title);
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2>' + esc(title) + '</h2><button type="button" class="mini-btn" data-close>' + (close || "Done") + '</button></div>' + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d); d.showModal(); d.scrollTop = 0; return d;
    }
    function pickDays() {
        var d = sheet("Add days", '<p class="sheet-sub" id="picked" role="status">Tap a day to add it to your week.</p>' + M.sources().map(function (s) {
            return '<h3>' + esc(s.n) + '</h3><ul class="log-list">' + s.days.map(function (n, i) {
                var x = M.sourceDay(s.id, i + 1, 1);
                return '<li><button type="button" class="as-row build-row" data-from="' + s.id + "," + (i + 1) + '"><span class="row-main"><span class="log-name">' + esc(n) + '</span><span class="row-sub">' + esc(x.ex.slice(0, 3).map(function (e) { return e.n; }).join(", ")) + (x.ex.length > 3 ? " and " + (x.ex.length - 3) + " more" : "") + '</span></span><span class="picker-add">+ Add</span></button></li>';
            }).join("") + '</ul>';
        }).join(""));
        d.classList.add("tall");
        d.addEventListener("click", function (e) {
            var b = e.target.closest("[data-from]"); if (!b) { return; }
            if (def.days.length >= 7) { $("picked").textContent = "That's 7 days, which is a full week."; d.scrollTop = 0; return; }
            var f = b.getAttribute("data-from").split(","); def.days.push({ from: f[0], d: +f[1] }); touched = true; redraw();
            b.querySelector(".picker-add").textContent = "Added"; $("picked").textContent = def.days.length + (def.days.length === 1 ? " day" : " days") + " in your week.";
        });
    }
    var OPEN = { gear: "g", easy: [], exp: "adv", goal: "muscle", time: 60 };
    function patternOf(n) { return Object.keys(B.POOL).filter(function (p) { return B.POOL[p].some(function (e) { return e[0] === n; }); })[0] || ""; }
    function rowFor(n, old) {   // sets, reps and rest for an exercise you chose
        var p = patternOf(n), iso = /^(gluteiso|quadiso|ham|calf|fly|lateral|reardelt|curl|tri)$/.test(p) || !p && !/Press|Squat|Row|Pull|Deadlift|RDL|Lunge/.test(n), role = old ? old.r : p === "core" || L.info(n).g === "Core" ? "core" : iso ? "iso" : "acc";
        var q = def.a || Object.assign({}, OPEN), e = B.numbers(n, p, role, q, def.how || {}); e.x = n; e.r = role; e.p = p;
        if (L.info(n).q === "body") { e.o = 1; }
        if (old) { e.k = old.k; if (/sec/.test(old.g) === /sec/.test(e.g) && !!old.o === !!e.o) { e.g = old.g; e.t = old.t; } }
        e.u = (p ? B.options(p, q, true) : []).filter(function (o) { return o !== n; }).slice(0, 4);
        return e;
    }
    function repair(d) { d.ex = B.pairUp(d.ex, def.how); }
    function editExercise(i, x) {
        var day = def.days[i], e = day.ex[x], p = e.p || patternOf(e.x), q = def.a || OPEN, used = day.ex.map(function (o) { return o.x; }), near = (p ? B.options(p, q, true) : []).filter(function (n) { return used.indexOf(n) < 0; });
        var d = sheet(e.x, '<div class="stepper"><button type="button" data-k="-1" aria-label="One set less">−</button><label><strong class="big-num" id="k">' + e.k + '</strong> <span id="k-word">' + (e.k === 1 ? "set" : "sets") + " of " + esc(e.g) + '</span></label><button type="button" data-k="1" aria-label="One set more">+</button></div>' +
            (near.length ? '<h3>Swap it for</h3><ul class="log-list">' + near.map(function (n) { return '<li><button type="button" class="as-row build-row" data-new="' + esc(n) + '"><span class="log-name">' + esc(n) + '</span><span class="picker-add">Swap</span></button></li>'; }).join("") + '</ul>' : "") +
            '<div class="day-actions"><button type="button" class="btn secondary" id="other">Choose any exercise</button><button type="button" class="btn plain-red" id="rm">Remove it</button></div>');
        d.addEventListener("click", function (ev) {
            var k = ev.target.closest("[data-k]"), n = ev.target.closest("[data-new]");
            if (k) { e.k = Math.max(1, Math.min(6, e.k + +k.getAttribute("data-k"))); $("k").textContent = e.k; $("k-word").textContent = (e.k === 1 ? "set" : "sets") + " of " + e.g; if (e.w) { day.ex[e.w === 1 ? x + 1 : x - 1].k = e.k; } touched = true; redraw(); }
            if (n) { swap(i, x, n.getAttribute("data-new")); d.close(); }
            if (ev.target.id === "other") { d.close(); choose(i, x); }
            if (ev.target.id === "rm") { day.ex.splice(x, 1); repair(day); touched = true; d.close(); redraw(); }
        });
    }
    function swap(i, x, n) {
        var day = def.days[i], old = day.ex[x], e = rowFor(n, old), taken = {}; day.ex.forEach(function (o, y) { if (y !== x) { taken[o.x] = 1; if (o.b) { taken[o.b] = 1; } } });
        if (old && old.b && old.b !== n && !taken[old.b]) { e.b = old.b; if (old.bo) { e.bo = 1; } }
        day.ex.forEach(function (o) { if (o.b === n) { delete o.b; delete o.bo; } });
        if (x < 0) { day.ex.push(e); } else { day.ex[x] = e; }
        repair(day); touched = true; redraw();
    }
    function choose(i, x) {   // the whole library
        var group = "", day = def.days[i];
        var d = sheet(x < 0 ? "Add an exercise" : "Choose an exercise", '<input class="picker-search" id="ex-q" type="search" placeholder="Search exercises" aria-label="Search exercises" autocomplete="off"><div class="chip-row scroll" id="ex-g" role="group" aria-label="Muscle"></div><ul class="log-list" id="ex-l"></ul>');
        d.classList.add("tall");
        function draw() {
            var q = $("ex-q").value.trim().toLowerCase().split(/\s+/), used = {}; day.ex.forEach(function (e) { used[e.x] = 1; });
            $("ex-g").innerHTML = [""].concat(window.EXERCISE_GROUPS).map(function (g) { return '<button type="button" class="pick-chip" data-g="' + esc(g) + '" aria-pressed="' + (g === group) + '">' + (g ? esc(g) : "All") + '</button>'; }).join("");
            var list = window.EXERCISE_LIBRARY.filter(function (e) { var hay = (e.n + " " + e.g + " " + (e.a || []).join(" ")).toLowerCase(); return (!group || e.g === group) && q.every(function (w) { return hay.indexOf(w) >= 0; }); });
            $("ex-l").innerHTML = list.length ? list.map(function (e) { return '<li><button type="button" class="as-row build-row" data-new="' + esc(e.n) + '"' + (used[e.n] ? " disabled" : "") + '><span class="row-main"><span class="log-name">' + esc(e.n) + '</span><span class="row-sub">' + esc(e.g) + '</span></span><span class="picker-add">' + (used[e.n] ? "In this day" : x < 0 ? "+ Add" : "Swap") + '</span></button></li>'; }).join("") : '<li><span class="row-sub">Nothing matches. Try fewer words.</span></li>';
        }
        $("ex-q").addEventListener("input", draw);
        d.addEventListener("click", function (e) {
            var g = e.target.closest("[data-g]"), n = e.target.closest("[data-new]");
            if (g) { group = g.getAttribute("data-g"); var left = $("ex-g").scrollLeft; draw(); $("ex-g").scrollLeft = left; }
            if (n && !n.disabled) { swap(i, x, n.getAttribute("data-new")); if (x < 0) { draw(); } else { d.close(); } }
        });
        draw();
    }

    // ---------- start ----------
    if (editing) {
        def = M.get(editing);
        if (def) { def = JSON.parse(JSON.stringify(def)); hand = !def.a; if (def.a) { Object.keys(a).forEach(function (k) { if (def.a[k] !== undefined) { a[k] = def.a[k]; } }); how = def.a.how || null; } touched = true; openEdit(); document.querySelector(".back-link").href = "plan.html?p=" + editing; document.querySelector(".back-link").lastChild.textContent = "Program"; }
        else { editing = ""; }
    }
    if (!def) { drawAsk(); }
    window.addEventListener("pageshow", function (e) { if (e.persisted) { location.reload(); } });
})();
