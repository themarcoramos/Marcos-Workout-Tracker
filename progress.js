/* Progress page: this week, a workout calendar, sets per muscle, a chart for every lift, and body weight.
   Everything is worked out from the workout history in data.js each time the page opens. */
(function () {
    "use strict";
    var WK = window.WK, L = window.LIFT, DAY = 864e5, $ = function (id) { return document.getElementById(id); };
    var all = [];
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function plural(n, w) { return WK.commas(n) + " " + w + (n === 1 ? "" : "s"); }
    function date(t, long) { return new Date(t).toLocaleDateString(undefined, long ? { weekday: "short", month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" }); }
    function chips(host, rows, now) {
        host.innerHTML = rows.map(function (r) { return '<button type="button" class="pick-chip" data-v="' + r[0] + '" aria-pressed="' + (String(r[0]) === String(now)) + '">' + esc(r[1]) + '</button>'; }).join("");
    }
    function sheet(title, sub, html) {
        var d = document.createElement("dialog");
        d.className = "sheet detail"; d.setAttribute("aria-labelledby", "detail-title");
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2 id="detail-title">' + esc(title) + '</h2><button type="button" class="mini-btn" data-close>Done</button></div>' +
            (sub ? '<p class="sheet-sub">' + esc(sub) + '</p>' : "") + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d); d.showModal(); d.scrollTop = 0;
        return d;
    }

    // ---------- line chart ----------
    // One line, and a reading above it that follows your finger. points: [ { t, v } ], oldest first.
    function chart(host, points, unit, label) {
        var last = points[points.length - 1];
        host.innerHTML = '<p class="read"><strong></strong> <small></small><span></span></p><div class="plot" tabindex="0" role="img"></div>';
        var big = host.querySelector("strong"), small = host.querySelector("small"), when = host.querySelector(".read span"), plot = host.querySelector(".plot");
        function read(p) { big.textContent = WK.commas(p.v); small.textContent = unit; when.textContent = date(p.t, true); }
        read(last);
        plot.setAttribute("aria-label", label + ". " + plural(points.length, "workout") + ", from " + WK.commas(points[0].v) + " to " + WK.commas(last.v) + " " + unit + ". Use the arrow keys to read each one.");
        if (points.length < 2) { plot.outerHTML = '<p class="section-note">Log this once more to see a line.</p>'; return; }
        var W = Math.max(240, plot.clientWidth || 320), H = 180, R = 46, T = 10, B = 24, w = W - R - 6;
        var vs = points.map(function (p) { return p.v; }), lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
        var pad = Math.max((hi - lo) * 0.15, hi * 0.02, 1), raw = (hi - lo + 2 * pad) / 3, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
        var st = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw * 0.999; })[0];
        var y0 = Math.max(0, Math.floor((lo - pad) / st) * st), y1 = Math.ceil((hi + pad * 0.5) / st) * st;
        var t0 = points[0].t, span = Math.max(1, last.t - t0);
        points.forEach(function (p) { p.px = 6 + (p.t - t0) / span * w; p.py = T + (1 - (p.v - y0) / (y1 - y0)) * (H - T - B); });
        var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
        for (var v = y0; v <= y1 + st / 1e6; v += st) {
            var y = T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
            svg += '<line class="grid" x1="0" x2="' + (W - R + 4) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (W - R + 10) + '" y="' + (y + 4) + '">' + (v >= 10000 ? Math.round(v / 100) / 10 + "k" : WK.commas(v)) + '</text>';
        }
        svg += '<text x="0" y="' + (H - 4) + '">' + date(t0) + '</text><text x="' + (W - R + 4) + '" y="' + (H - 4) + '" text-anchor="end">' + date(last.t) + '</text>' +
            '<line class="cross" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"/>' +
            '<polyline class="line" points="' + points.map(function (p) { return p.px.toFixed(1) + "," + p.py.toFixed(1); }).join(" ") + '"/>' +
            (points.length <= 16 ? points.map(function (p) { return '<circle class="dot" cx="' + p.px.toFixed(1) + '" cy="' + p.py.toFixed(1) + '" r="4"/>'; }).join("") : "") +
            '<circle class="dot now" cx="' + last.px + '" cy="' + last.py + '" r="6"/></svg>';
        plot.innerHTML = svg;
        var cross = plot.querySelector(".cross"), now = plot.querySelector(".now"), at = points.length - 1;
        function go(i, show) {
            at = Math.max(0, Math.min(points.length - 1, i));
            var p = points[at];
            now.setAttribute("cx", p.px); now.setAttribute("cy", p.py);
            cross.setAttribute("x1", p.px); cross.setAttribute("x2", p.px); cross.setAttribute("visibility", show ? "visible" : "hidden");
            read(p);
        }
        function move(e) {
            var x = (e.clientX - plot.getBoundingClientRect().left) * W / plot.clientWidth, b = 0;
            points.forEach(function (p, i) { if (Math.abs(p.px - x) < Math.abs(points[b].px - x)) { b = i; } });
            go(b, true);
        }
        plot.addEventListener("pointerdown", move);
        plot.addEventListener("pointermove", move);
        plot.addEventListener("pointerleave", function () { go(points.length - 1, false); });
        plot.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowLeft" ? -1 : 1), true); }
        });
    }
    var RANGES = [[90, "3 months"], [365, "1 year"], [0, "All"]];
    function within(points, days) { var from = days ? Date.now() - days * DAY : 0; return points.filter(function (p) { return p.t >= from; }); }

    // ---------- this week ----------
    function renderWeek() {
        var start = L.weekStart(Date.now()), d = new Date(start); d.setDate(d.getDate() - 7);
        var now = L.week(all, start), was = L.week(all, d.getTime());
        $("week").innerHTML = [["workout", now.workouts, was.workouts], ["set", now.sets, was.sets], ["lb lifted", now.lb, was.lb]].map(function (r) {
            var word = r[0] === "lb lifted" ? r[0] : r[0] + (r[1] === 1 ? "" : "s");
            return '<div class="stat"><strong>' + WK.commas(Math.round(r[1])) + '</strong><span>' + word + '</span><small>' + WK.commas(Math.round(r[2])) + ' last week</small></div>';
        }).join("");
    }

    // ---------- calendar ----------
    var month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    function dayKey(d) { return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
    function renderCal() {
        var by = {}, y = month.getFullYear(), m = month.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (month.getDay() + 6) % 7, today = dayKey(new Date()), trained = 0;
        all.forEach(function (r) { by[dayKey(new Date(r.t))] = true; });
        var html = ["M", "T", "W", "T", "F", "S", "S"].map(function (x) { return '<span class="cal-head" aria-hidden="true">' + x + '</span>'; }).join("");
        for (var i = 0; i < lead; i++) { html += "<span></span>"; }
        for (var k = 1; k <= n; k++) {
            var key = y + "-" + m + "-" + k, on = by[key];
            if (on) { trained++; }
            html += on ? '<button type="button" class="cal-day is-on' + (key === today ? " is-today" : "") + '" data-day="' + key + '" aria-label="' + esc(date(new Date(y, m, k).getTime(), true)) + ', see workout">' + k + '</button>'
                : '<span class="cal-day' + (key === today ? " is-today" : "") + '">' + k + '</span>';
        }
        $("cal").innerHTML = html;
        $("cal-title").textContent = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        $("cal-note").textContent = trained ? plural(trained, "training day") + ". Tap one to see what you did." : "No workouts this month.";
        var first = all.length ? new Date(all[0].t) : new Date(), cur = new Date();
        $("cal-prev").disabled = y * 12 + m <= first.getFullYear() * 12 + first.getMonth();
        $("cal-next").disabled = y * 12 + m >= cur.getFullYear() * 12 + cur.getMonth();
    }
    function setsText(list) { return list.map(function (s) { return WK.setText(s.w, s.n) + (s.e ? " at RPE " + s.e : ""); }).join("<br>"); }
    function showDay(key) {
        var rows = all.filter(function (r) { return dayKey(new Date(r.t)) === key; });
        if (!rows.length) { return; }
        sheet(date(rows[0].t, true), "", rows.map(function (r) {
            var by = [], ix = {};
            r.s.forEach(function (s) { var x = WK.clean(s.x); if (!(x in ix)) { ix[x] = by.length; by.push([x, []]); } by[ix[x]][1].push(s); });
            return '<h3>' + esc(r.l || "Workout") + '</h3><p class="section-note">' + plural(r.s.length, "set") + ", " + WK.commas(WK.volume(r)) + ' lb lifted</p><ul class="log-list sets-list">' +
                by.map(function (b) { return '<li><span class="log-name">' + esc(b[0]) + '</span><span class="log-meta">' + setsText(b[1]) + '</span></li>'; }).join("") + '</ul>';
        }).join(""));
    }

    // ---------- sets per muscle ----------
    var back = 0;
    function renderMuscles() {
        chips($("muscle-week"), [[0, "This week"], [1, "Last week"]], back);
        var d = new Date(L.weekStart(Date.now())); d.setDate(d.getDate() - 7 * back);
        var by = L.week(all, d.getTime()).by, names = window.EXERCISE_GROUPS.filter(function (g) { return (g !== "Full Body" && g !== "Forearms") || by[g]; }).concat(by.Other ? ["Other"] : []);
        var most = Math.max.apply(null, [1].concat(names.map(function (g) { return by[g] || 0; })));
        $("muscles").innerHTML = names.map(function (g) {
            var n = by[g] || 0;
            return '<li><span>' + esc(g) + '</span><span class="track">' + (n ? '<span style="width:' + (n / most * 100).toFixed(1) + '%"></span>' : "") + '</span><strong>' + n + '</strong></li>';
        }).join("");
    }

    // ---------- lifts ----------
    var lifts = [];
    function renderLifts() {
        var q = $("lift-q").value.trim().toLowerCase();
        var rows = lifts.filter(function (l) { return l.x.toLowerCase().indexOf(q) >= 0; });
        $("lifts-list").innerHTML = rows.map(function (l) {
            return '<li><button type="button" data-lift="' + esc(l.x) + '"><span class="row-main"><span class="log-name">' + esc(l.x) + '</span><span class="row-sub">' + plural(l.days.length, "workout") + ", last " + esc(WK.ago(l.days[l.days.length - 1].t).toLowerCase().replace(/^[a-z]{3} \d/, function (s) { return s.charAt(0).toUpperCase() + s.slice(1); })) + '</span></span><span class="log-meta">' + esc(WK.setText(l.w, l.n)) + '</span></button></li>';
        }).join("");
        $("lifts-list").hidden = !rows.length;
        $("lifts-none").hidden = !!rows.length;
    }
    function showLift(name) {
        var pts = L.series(all, name), kinds = [["max", "Est. 1-rep max", "lb"], ["top", "Heaviest", "lb"], ["vol", "Total lifted", "lb"], ["reps", "Most reps", "reps"]]
            .filter(function (k) { return pts.some(function (p) { return p[k[0]] !== null; }) && (k[0] !== "reps" || !pts.some(function (p) { return p.top; })); });
        if (!kinds.length) { return; }
        var kind = kinds[0][0], days = 90;
        if (within(pts, 90).length < 2) { days = 0; }
        var d = sheet(name, "", '<div class="chip-row" data-kinds role="group" aria-label="What to chart"></div><div class="chart" data-chart></div><div class="chip-row" data-ranges role="group" aria-label="Time range"></div>' +
            '<p class="section-note" data-about></p><h3>Every workout</h3><ul class="log-list sets-list">' +
            pts.slice().reverse().map(function (p) { return '<li><span>' + esc(date(p.t, true)) + '</span><span class="log-meta">' + setsText(p.sets) + '</span></li>'; }).join("") + '</ul>');
        function draw() {
            var k = kinds.filter(function (x) { return x[0] === kind; })[0];
            chips(d.querySelector("[data-kinds]"), kinds, kind); chips(d.querySelector("[data-ranges]"), RANGES, days);
            var use = within(pts, days).filter(function (p) { return p[kind] !== null; }).map(function (p) { return { t: p.t, v: Math.round(p[kind] * 10) / 10 }; });
            var host = d.querySelector("[data-chart]");
            if (use.length) { chart(host, use, k[2], name + ", " + k[1]); } else { host.innerHTML = '<p class="section-note">Nothing logged in this time range.</p>'; }
            d.querySelector("[data-about]").textContent = kind === "max" ? "An estimate of the most you could lift once, from your best set of 12 reps or fewer. It isn't a target to test." : "";
        }
        d.querySelector("[data-kinds]").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { kind = b.getAttribute("data-v"); draw(); } });
        d.querySelector("[data-ranges]").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { days = +b.getAttribute("data-v"); draw(); } });
        draw();
    }

    // ---------- body weight ----------
    var bodyRange = 90;
    function body() {
        var x = WK.readJSON("body:log");
        return (Array.isArray(x) ? x : []).filter(function (e) { return e && e.t > 0 && e.w > 0 && e.w < 1500; }).sort(function (a, b) { return a.t - b.t; });
    }
    function renderBody() {
        var log = body(), pts = within(log, bodyRange).map(function (e) { return { t: e.t, v: e.w }; });
        $("body-chart").hidden = $("body-ranges").hidden = $("body-undo").hidden = !log.length;
        if (!log.length) { return; }
        chips($("body-ranges"), RANGES, bodyRange);
        if (pts.length) { chart($("body-chart"), pts, "lb", "Body weight"); } else { $("body-chart").innerHTML = '<p class="section-note">Nothing logged in this time range.</p>'; }
        $("body-undo").textContent = "Remove last entry (" + WK.commas(log[log.length - 1].w) + " lb)";
    }
    $("body-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = $("body-w"), w = Math.round(parseFloat(inp.value) * 10) / 10, msg = $("body-error"), log = body();
        msg.textContent = "";
        if (!(w >= 50 && w <= 1000)) { msg.textContent = "Enter your weight in pounds."; inp.focus(); return; }
        if (log.length && dayKey(new Date(log[log.length - 1].t)) === dayKey(new Date())) { log.pop(); }   // one a day; the latest wins
        log.push({ t: Date.now(), w: w });
        if (!WK.put("body:log", JSON.stringify(log))) { msg.textContent = "Your browser isn't letting this page save."; return; }
        inp.value = ""; inp.blur(); renderBody();
    });
    $("body-undo").addEventListener("click", function () { var log = body(); log.pop(); if (log.length) { WK.put("body:log", JSON.stringify(log)); } else { WK.drop("body:log"); } renderBody(); });
    $("body-ranges").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { bodyRange = +b.getAttribute("data-v"); renderBody(); } });

    // ---------- page ----------
    $("cal-prev").addEventListener("click", function () { month.setMonth(month.getMonth() - 1); renderCal(); });
    $("cal-next").addEventListener("click", function () { month.setMonth(month.getMonth() + 1); renderCal(); });
    $("cal").addEventListener("click", function (e) { var b = e.target.closest("[data-day]"); if (b) { showDay(b.getAttribute("data-day")); } });
    $("muscle-week").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { back = +b.getAttribute("data-v"); renderMuscles(); } });
    $("lift-q").addEventListener("input", renderLifts);
    $("lifts-list").addEventListener("click", function (e) { var b = e.target.closest("[data-lift]"); if (b) { showLift(b.getAttribute("data-lift")); } });
    function render() {
        all = WK.workouts();
        lifts = WK.overview().lifts.filter(function (l) { return l.days.length; });
        $("empty").hidden = !!all.length; $("has-data").hidden = !all.length;
        if (all.length) { renderWeek(); renderCal(); renderMuscles(); renderLifts(); }
        renderBody();
    }
    render();
    window.addEventListener("pageshow", function (e) { if (e.persisted) { render(); } });
})();
