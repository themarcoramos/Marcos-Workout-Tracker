/* Muscles page. muscles.html shows the body map and this week's sets; muscles.html?m=chest shows one muscle.
   The words and the exercise map are in muscles.js, the drawing is in body.js. */
(function () {
    "use strict";
    var WK = window.WK, L = window.LIFT, M = window.MUSCLES, B = window.BODY, page = document.getElementById("muscles-page");
    var asked = /[?&]m=([a-z]+)/.exec(location.search), one = asked && M.find(asked[1]), all = WK.workouts(), back = 0;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function link(id) { return "muscles.html?m=" + id; }
    function chips(name, label, rows, now) {
        return '<div class="chip-row' + (rows.length > 2 ? " scroll" : "") + '" data-' + name + ' role="group" aria-label="' + label + '">' + rows.map(function (r) {
            return '<button type="button" class="pick-chip" data-v="' + r[0] + '" aria-pressed="' + (r[0] === now) + '">' + esc(r[1]) + '</button>';
        }).join("") + '</div>';
    }

    // ---------- sets you've done ----------
    // Counts the same sets as the Progress page: no warm-ups, and a drop set is part of the set before it.
    function done(ago) {
        var a = new Date(L.weekStart(Date.now())), z, sets = {};
        a.setDate(a.getDate() - 7 * ago); z = new Date(a); z.setDate(z.getDate() + 7);
        all.forEach(function (r) {
            if (r.t < a.getTime() || r.t >= z.getTime()) { return; }
            r.s.forEach(function (s) { if (WK.wholeSet(s) || /^card-/.test(s.i)) { var x = M.real(s.x); sets[x] = (sets[x] || 0) + 1; } });
        });
        return M.count(sets);
    }
    function goal(m) { return m.goal ? m.goal[0] + "–" + m.goal[1] : ""; }
    // How much of the goal: 0 none, 1 some, 2 enough. Without a goal, any work is enough.
    function level(m, n) { return !n ? 0 : !m.goal || n >= m.goal[0] ? 2 : 1; }
    function track(m, n) {
        if (!m.goal) { return ""; }
        return '<span class="goal-track" aria-hidden="true"><i style="left:' + (m.goal[0] / m.goal[1] * 100).toFixed(1) + '%"></i>' + (n ? '<b class="' + (level(m, n) === 2 ? "is-in" : "") + '" style="width:' + Math.min(100, n / m.goal[1] * 100).toFixed(1) + '%"></b>' : "") + '</span>';
    }

    // ---------- the drawing ----------
    function figure(view, paint) {
        var b = B[view];
        return '<svg class="body-map" data-view="' + view + '" viewBox="' + (view === "front" ? "30 100 664 1300" : "754 100 664 1300") + '" aria-hidden="true"><path class="b-hair" d="' + b.hair + '"/><path class="b-rest" d="' + b.rest + '"/>' +
            M.list.map(function (m) { return b[m.id] ? '<path data-m="' + m.id + '" class="' + paint(m) + '" d="' + b[m.id] + '"/>' : ""; }).join("") + '</svg>';
    }
    // Small muscles are hard to hit with a thumb, so a near miss finds the closest one.
    function near(x, y) {
        for (var r = 0; r <= 21; r += 7) {
            for (var a = 0; a < 8; a++) {
                var e = document.elementFromPoint(x + r * Math.cos(a * Math.PI / 4), y + r * Math.sin(a * Math.PI / 4)), id = e && e.getAttribute("data-m");
                if (id) { return id; }
            }
        }
        return "";
    }

    // ---------- all muscles ----------
    function home() {
        var c = done(back);
        page.innerHTML = '<p class="hero-lede">Tap a muscle to see what it does, how to train it and which exercises work it.</p>' + chips("week", "Week", [[0, "This week"], [1, "Last week"]], back) +
            '<div class="body-pair"><figure>' + figure("front", function (m) { return "lv" + level(m, c[m.id].n); }) + '<figcaption>Front</figcaption></figure><figure>' + figure("back", function (m) { return "lv" + level(m, c[m.id].n); }) + '<figcaption>Back</figcaption></figure></div>' +
            '<p class="body-key"><span class="k0">No sets</span><span class="k1">Some</span><span class="k2">In your goal range</span></p>' +
            '<h2 class="section-title">Sets ' + (back ? "last week" : "this week") + '</h2><ul class="log-list muscle-rows">' + M.list.map(function (m) {
                var n = c[m.id].n;
                return '<li><a href="' + link(m.id) + '"><span class="muscle-name">' + esc(m.n) + '</span><span class="muscle-count"><strong>' + n + '</strong>' + (m.goal ? " of " + goal(m) : plural(n, "set").replace(/^\d+/, "")) + '</span>' + track(m, n) + '</a></li>';
            }).join("") + '</ul>' +
            '<p class="section-note">The goals are hard sets a week for someone past their first year of lifting, from The Muscle Ladder. In your first year, go by the low end or a bit less. Half as many still builds muscle if you push hard.</p>' +
            '<p class="section-note">For big muscles, this also counts sets where they help, like squats for glutes. That’s why the numbers here can be higher than on <a href="progress.html">Progress</a>, which counts each set once.</p>' +
            '<p class="section-note">Body drawing by ELABBASSI Hicham, MIT License.</p>';
    }

    // ---------- your programs ----------
    function lastProgram() {
        var d = WK.readJSON("lastDay"), h = d && typeof d.href === "string" ? d.href : "", m = /^plan-day\.html\?p=([a-z0-9]+)/.exec(h);
        return m ? m[1] : /^(day\d|week\d|phase\d)/.test(h) ? "ppl" : "";
    }
    // Every program with its weeks written out: { id, n, fam, weeks: [ [ [ exercise, sets ], ... ], ... ] }. Versions of one program share a fam.
    var programs = null;
    function load() {
        if (programs) { return programs; }
        var P = window.PPL_DAYS, now = lastProgram(), seen = {};
        function work(ex) { return [M.real(ex.n), ex.s.filter(function (s) { return s[0] === "work" || s[0] === "back"; }).length]; }
        programs = [{ id: "ppl", n: "Ultimate PPL", fam: "ppl", weeks: P.weeks.map(function (days) { var out = []; days.forEach(function (d) { d[1].forEach(function (i) { out.push(work(P.ex[i])); }); }); return out; }) }];
        window.PLANS.forEach(function (p) {
            var g = p.group, sbs = g && g.id === "sbs", fam = sbs ? "sbs" : g ? g.id : p.id, weeks = [], w;
            if (p.id !== now && (p.mine || sbs && seen[g.key])) { return; }   // one version of each Stronger By Science program is plenty
            if (sbs) { seen[g.key] = true; }
            var spare = !!(g && g.kind && p.id !== now && (seen[g.key] || window.PLANS.some(function (x) { return x.id === now && x.group && x.group.key === g.key; })));   // counts as having the exercise, but isn't compared
            if (g && g.kind) { seen[g.key] = true; }
            for (w = p.phases[0].from; w <= p.phases[p.phases.length - 1].to; w++) { weeks.push([].concat.apply([], window.PLAN.days(p.id, w)).map(work)); }
            programs.push({ id: p.id, n: p.n, fam: fam, sbs: sbs, spare: spare, mine: p.mine, weeks: weeks });
        });
        return programs;
    }
    function weekly(p, id) {   // sets in an average week
        var n = 0;
        p.weeks.forEach(function (w) { var s = {}; w.forEach(function (e) { s[e[0]] = (s[e[0]] || 0) + e[1]; }); n += M.count(s)[id].n; });
        return Math.round(n / p.weeks.length);
    }

    // ---------- one muscle ----------
    var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', part = "all", more = false, rows = null;
    function exercises() {   // the library's exercises for this muscle, the ones your programs use most first
        var used = {}, best = {};
        load().forEach(function (p) { if (!p.mine) { p.weeks.forEach(function (w) { w.forEach(function (e) { (used[e[0]] = used[e[0]] || {})[p.fam] = 1; }); }); } });
        WK.overview().lifts.forEach(function (l) { best[M.real(l.x)] = l; });
        return window.EXERCISE_LIBRARY.map(function (e) {
            var w = M.works(e.n), own = w.m === one.id;
            return !own && w.also.indexOf(one.id) < 0 ? null : { e: e, p: own ? w.p : "also", used: Object.keys(used[e.n] || {}).length, best: best[e.n] };
        }).filter(Boolean).sort(function (a, b) { return (a.p === "also") - (b.p === "also") || b.used - a.used || (a.e.n < b.e.n ? -1 : 1); });
    }
    function list() {
        var hit = rows.filter(function (r) { return part === "all" ? r.p !== "also" : String(r.p) === part; }), show = more ? hit : hit.slice(0, 8);
        document.getElementById("moves").innerHTML = '<ul class="log-list lib">' + show.map(function (r) {
            var b = r.best;
            return '<li><span class="row-main"><span class="log-name">' + esc(r.e.n) + '</span><span class="row-sub">' + (r.used ? "In " + r.used + " of your programs" : "Not in your programs") +
                (b && b.w > 0 ? "<br>Your best: " + esc(WK.setText(b.w, b.n, b.x)) : "") + '</span></span><a class="yt-btn" href="' + esc(r.e.u) + '" target="_blank" rel="noopener" aria-label="Form video for ' + esc(r.e.n) + '">' + PLAY + 'Form</a></li>';
        }).join("") + '</ul>' + (hit.length > show.length ? '<button type="button" class="text-btn" data-more>Show all ' + hit.length + '</button>' : "");
        page.querySelectorAll("[data-part] [data-v]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === part)); });
    }
    function detail() {
        var now = done(0)[one.id], was = done(1)[one.id], id = one.id, cur = lastProgram(), views = ["front", "back"].filter(function (v) { return B[v][id]; });
        document.querySelector("[data-title]").textContent = one.n; document.title = one.n + " | Marco's Training";
        var up = document.querySelector(".back-link"); up.href = "muscles.html"; up.lastChild.textContent = "Muscles";
        var plans = load().filter(function (p) { return !p.spare && (!p.sbs || p.id === cur); }).map(function (p) { return { n: p.n, now: p.id === cur, s: weekly(p, id) }; }).sort(function (a, b) { return b.s - a.s; }), none = plans.filter(function (p) { return !p.s && !p.now; }).length;
        var most = Math.max.apply(null, [1].concat(plans.map(function (p) { return p.s; }))), mine = plans.filter(function (p) { return p.now; })[0];
        rows = exercises();
        var tabs = [["all", "All"]].concat(one.parts.map(function (p, i) { return [String(i), p[0]]; }).filter(function (p) { return rows.some(function (r) { return String(r.p) === p[0]; }); }));
        if (tabs.length === 2) { tabs.pop(); }
        if (rows.some(function (r) { return r.p === "also"; })) { tabs.push(["also", "Also works it"]); }
        page.innerHTML = '<div class="body-zoom' + (views.length > 1 ? " two" : "") + '">' + views.map(function (v) { return figure(v, function (m) { return m.id === id ? "is-it" : "lv0"; }); }).join("") + '</div>' +
            '<p class="muscle-does">' + esc(one.does) + '</p>' +
            '<h2 class="section-title">Your week</h2><div class="muscle-week"><p><strong>' + now.n + '</strong> ' + (now.n === 1 ? "set" : "sets") + ' this week</p>' + track(one, now.n) +
            '<ul>' + (one.goal ? '<li>Aim for ' + one.goal[0] + ' to ' + one.goal[1] + ' hard sets a week.</li>' : '<li>No set goal. The big lifts usually cover it.</li>') +
            (one.all && now.help ? '<li>' + now.own + ' from its own exercises, ' + now.help + ' from ones where it helps.</li>' : "") +
            '<li>Last week you did ' + was.n + '.</li>' + (mine ? '<li>' + esc(mine.n) + ' plans about ' + mine.s + ' a week.</li>' : "") + (one.only ? '<li>' + esc(one.only) + '</li>' : "") + '</ul></div>' +
            '<h2 class="section-title">Its parts</h2><ul class="log-list muscle-parts">' + one.parts.map(function (p) { return '<li><strong>' + esc(p[0]) + '</strong><span>' + esc(p[1]) + '</span><span class="how">' + esc(p[2]) + '</span></li>'; }).join("") + '</ul>' +
            '<h2 class="section-title">How to train it</h2><ul class="log-list muscle-tips">' + one.tips.map(function (t) { return '<li><span>' + esc(t[0]) + '</span><small>From ' + esc(t[1]) + '</small></li>'; }).join("") + '</ul>' +
            '<h2 class="section-title">Exercises</h2>' + (tabs.length > 1 ? chips("part", "Part of the muscle", tabs, part) : "") + '<div id="moves"></div>' +
            '<div class="guide"><details class="own"><summary>How your programs compare</summary><div class="plan-box"><ul class="bars plan-bars">' + plans.filter(function (p) { return p.s || p.now; }).map(function (p) {
                return '<li' + (p.now ? ' class="is-now"' : "") + '><span>' + esc(p.n) + (p.now ? "<small>Your current program</small>" : "") + '</span><span class="track">' + (p.s ? '<span style="width:' + (p.s / most * 100).toFixed(1) + '%"></span>' : "") + '</span><strong>' + p.s + '</strong></li>';
            }).join("") + '</ul>' + (none ? '<p class="section-note">' + plural(none, "other program") + (none === 1 ? " has" : " have") + ' none.</p>' : "") + '<p class="section-note">Sets in an average week, counted the same way as above. Warm-ups, drop sets and optional days are left out. The Muscle Ladder comes in 13 versions, so only one is shown.' + (cur && mine && window.PLANS.some(function (p) { return p.id === cur && p.group && p.group.id === "sbs"; }) ? "" : " Stronger By Science isn’t listed, because it has so many versions.") + '</p></div></details></div>';
        // Zoom the drawing in on the muscle.
        page.querySelectorAll(".body-map").forEach(function (s) {
            var b = s.querySelector('[data-m="' + id + '"]').getBBox(), r = views.length > 1 ? 1 : 1.5, full = B.box[s.getAttribute("data-view")].split(" ").map(Number);
            var h = Math.min(1448, Math.max(b.height * 1.35, b.width * 1.25 / r, 420)), w = h * r;
            s.setAttribute("viewBox", [full[0] + 362 - w / 2, Math.max(full[1], Math.min(full[1] + 1448 - h, b.y + b.height / 2 - h / 2)), w, h].map(function (n) { return n.toFixed(1); }).join(" "));
        });
        list();
    }

    function draw() { if (one) { detail(); } else { home(); } }
    page.addEventListener("click", function (e) {
        var b = e.target.closest("[data-v]"), box = b && b.parentNode, svg = !one && e.target.closest(".body-map, .body-pair"), id;
        if (b && box.hasAttribute("data-week")) { back = +b.getAttribute("data-v"); home(); page.querySelector('[data-week] [data-v="' + back + '"]').focus(); }
        else if (b) { part = b.getAttribute("data-v"); more = false; list(); }
        else if (e.target.closest("[data-more]")) { more = true; list(); }
        else if (svg && (id = near(e.clientX, e.clientY))) { location.href = link(id); }
    });
    draw();
    window.addEventListener("pageshow", function (e) { if (e.persisted) { all = WK.workouts(); draw(); } });
})();
