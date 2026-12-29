/* Runs the programs in plans.js: the home tile (index.html), the week list (plan.html) and the workout (plan-day.html).
   It builds the same markup as the Ultimate PPL pages, so app.js and gym.js work on it unchanged. */
(function () {
    "use strict";
    var WK = window.WK, PLANS = window.PLANS || [];
    var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var ID = { warm: "warm", work: "work", back: "back", drop: "more", pause: "more", cluster: "more", myo: "more", partial: "more", hold: "more" };   // kind of set → field id
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function find(id) { return PLANS.filter(function (p) { return p.id === id; })[0] || null; }
    function param(k) { var m = new RegExp("[?&]" + k + "=([a-z0-9]+)").exec(location.search); return m ? m[1] : ""; }
    function phaseOf(p, w) { return p.phases.filter(function (f) { return w >= f.from && w <= f.to; })[0] || null; }
    function dayOf(p, w, d) { var f = phaseOf(p, w), k = f && f.days[d - 1]; return k ? p.days[k] : null; }
    function base(p, w, d) { return "pl-" + p.id + "-w" + w + "-d" + d + "-"; }
    function href(p, w, d) { return "plan-day.html?p=" + p.id + "&w=" + w + "&d=" + d; }
    // [ [ field id without its ending, set ], ... ] for one exercise
    function rows(prefix, x, ex) {
        var n = {};
        return ex.s.map(function (s) { var k = ID[s[0]]; n[k] = (n[k] || 0) + 1; return [prefix + "ex" + (x + 1) + "-" + k + n[k], s, n[k]]; });
    }

    // ---------- progress ----------
    function week(id, w, d) {
        var p = find(id), f = p && phaseOf(p, w), out = { done: 0, total: 0 };
        if (!f) { return out; }
        f.days.forEach(function (key, i) {
            if (d && d !== i + 1) { return; }
            p.days[key].ex.forEach(function (ex, x) {
                rows(base(p, w, i + 1), x, ex).forEach(function (r) {
                    if (r[1][0] === "warm") { return; }
                    out.total++;
                    if (WK.get(r[0] + "-done") === "true") { out.done++; }
                });
            });
        });
        return out;
    }
    function stats(id) {
        var p = find(id), out = { done: 0, total: 0, weeks: 0, weeksDone: 0 };
        p.phases.forEach(function (f) {
            for (var w = f.from; w <= f.to; w++) {
                var s = week(id, w); out.done += s.done; out.total += s.total; out.weeks++;
                if (s.done === s.total) { out.weeksDone++; }
            }
        });
        return out;
    }
    function has(link) {
        var m = /^plan-day\.html\?p=([a-z0-9]+)&w=(\d+)&d=(\d+)$/.exec(link), p = m && find(m[1]);
        return !!(p && dayOf(p, +m[2], +m[3]));
    }
    window.PLAN = { stats: stats, week: week, has: has };

    function tile(link, attrs, title, sub) {
        return '<a class="tile" href="' + esc(link) + '" ' + attrs + '><span class="tile-check">' + CHECK + '</span><span class="tile-title">' + esc(title) + '</span>' +
            (sub ? '<span class="tile-sub">' + esc(sub) + '</span>' : "") + '<span class="tile-sub" data-sub></span><span class="tile-bar"><span></span></span></a>';
    }

    // ---------- home page ----------
    var home = document.querySelector('.tile[data-scope="program"]');
    if (home) {
        home.insertAdjacentHTML("afterend", PLANS.map(function (p) { return tile("plan.html?p=" + p.id, 'data-scope="plan" data-ref="' + p.id + '"', p.n, p.sub); }).join(""));
    }

    // ---------- week list ----------
    var view = document.body.getAttribute("data-plan-view"), p = view && find(param("p"));
    if (!view) { return; }
    function lost() {
        document.querySelector("[data-title]").textContent = "Not found";
        document.getElementById("plan").innerHTML = '<p class="notice">That page isn\'t in this program. <a href="index.html">Back to home</a></p>';
    }
    if (!p) { lost(); return; }
    function cardio(f) { return (f.cardio || []).map(function (c) { return c[1] + "\u00a0×\u00a0" + c[0]; }).join(", plus "); }
    function list(lines) { return '<ul class="nu-tips">' + lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>'; }
    function setTitle(t) { document.querySelector("[data-title]").textContent = t; document.title = t + " | Marco's Workout Plans"; }
    if (view === "home") {
        var only = +param("w");
        setTitle(only ? "Week " + only : p.n);
        if (only) {   // one week of a program with several days a week
            var g = phaseOf(p, only);
            if (!g) { lost(); return; }
            var up = document.querySelector(".back-link"); up.href = "plan.html?p=" + p.id; up.lastChild.textContent = "Weeks";
            document.getElementById("plan").innerHTML = '<nav class="tiles" aria-label="Workouts">' + g.days.map(function (k, i) {
                return tile(href(p, only, i + 1), 'data-scope="plan-week" data-ref="' + p.id + '" data-week="' + only + '" data-day="' + (i + 1) + '"', "Day " + (i + 1) + ": " + p.days[k].n);
            }).join("") + '</nav>';
            return;
        }
        document.getElementById("plan").innerHTML = '<p class="hero-lede">' + esc(p.about) + '</p>' +
            p.phases.map(function (f) {
                var html = "";
                for (var w = f.from; w <= f.to; w++) {
                    html += tile(f.days.length === 1 ? href(p, w, 1) : "plan.html?p=" + p.id + "&w=" + w, 'data-scope="plan-week" data-ref="' + p.id + '" data-week="' + w + '"', "Week " + w, f.days.length === 1 ? p.days[f.days[0]].n : "");
                }
                return '<h2 class="section-title">' + esc(f.n) + '</h2>' + (f.cardio ? '<p class="section-note">Cardio each week: ' + esc(cardio(f)) + '</p>' : "") + (f.note ? '<p class="section-note">' + esc(f.note) + '</p>' : "") + '<nav class="tiles" aria-label="' + esc(f.n) + '">' + html + '</nav>';
            }).join("") + (p.guide ? '<h2 class="section-title">How it works</h2><div class="guide">' + p.guide.map(function (t) { return '<details class="own"><summary>' + esc(t[0]) + '</summary>' + list(t[1]) + '</details>'; }).join("") + '</div>' : "") +
            '<div class="day-actions"><button type="button" class="btn plain-red" id="restart" data-plan="' + p.id + '" data-name="' + esc(p.n) + '">Restart program</button></div>' +
            '<p class="section-note center">Clears your logged sets so you can start again from week 1. Your records stay.</p>' +
            (p.note ? '<p class="section-note">' + esc(p.note) + '</p>' : "") +
            '<p class="section-note">Program by ' + esc(p.by) + '. This is an unofficial personal tracker, not affiliated with or endorsed by its creators.</p>';
        return;
    }

    // ---------- workout ----------
    var w = +param("w"), d = +param("d"), day = dayOf(p, w, d), phase = day && phaseOf(p, w);
    if (!day) { lost(); return; }
    var VIDEO = {};
    (window.EXERCISE_LIBRARY || []).forEach(function (e) { VIDEO[e.n] = e.u; });
    function video(n) { return VIDEO[n] || "https://www.youtube.com/results?search_query=" + encodeURIComponent(n + " form"); }
    function restText(t) { return t % 60 ? (t > 60 ? Math.floor(t / 60) + " min " : "") + t % 60 + " sec" : t / 60 + " min"; }
    // A swap you picked in an earlier week carries over until you change it.
    function pick(ex, x) {
        for (var k = w; k >= 1; k--) {
            var was = dayOf(p, k, d);
            if (!was || !was.ex[x] || was.ex[x].n !== ex.n) { break; }
            var s = WK.get(base(p, k, d) + "ex" + (x + 1) + "-sub");
            if (s && (s === ex.n || (ex.u || []).indexOf(s) >= 0)) { return s; }
        }
        return ex.n;
    }
    var WORDS = { warm: ["", "Warm-up"], work: ["", "Main set"], back: ["", "Back-off, lighter"], drop: ["To failure", "Drop set"], pause: ["Max reps", "After 10–15 breaths"], cluster: ["", "10 sec between"], myo: ["Sets of 2", "5 sec between"], partial: ["Partial reps", "Stretched half"], hold: ["", "Stretch"] };
    var MARK = { warm: "W", back: "B", drop: "D", pause: "RP", myo: "M", partial: "P", hold: "H" };
    // When the weight climbs, reps go from the top of the range on the first set to the bottom on the heaviest.
    function stepDown(r, all) {
        var m = /^(\d+)–(\d+)$/.exec(r[1][1]), main = all.filter(function (x) { return x[1][0] === "work"; });
        return m && main.length > 1 ? Math.round(+m[2] - (m[2] - m[1]) * main.indexOf(r) / (main.length - 1)) : "";
    }
    function row(r, i, all, ex) {
        var id = r[0], s = r[1], kind = s[0], next = all[i + 1] && all[i + 1][1][0], num = MARK[kind] || String(i + 1 - all.slice(0, i).filter(function (x) { return x[1][0] === "warm"; }).length);
        var rest = s[3] !== undefined ? s[3] : next === "drop" || next === "myo" || next === "partial" ? 0 : next === "pause" ? 30 : ex["with"] && ex["with"][0] === "first" ? 0 : ex.t, rpe = /^RPE ([\d.–-]+)$/.exec(s[2] || "");
        var reps = s[1] || WORDS[kind][0], name = kind === "warm" ? "Warm-up " + r[2] : kind === "work" || kind === "cluster" ? "Set " + num : WORDS[kind][1] + " " + r[2];
        var head = '<span class="set-num">' + num + '</span><div class="target"><span class="reps">' + esc(/^[\d–+]+$/.test(reps) ? reps + " reps" : reps) + '</span><span class="goal">' + esc(s[2] || WORDS[kind][1]) + '</span></div>';
        var tick = '<label class="done"><input type="checkbox"' + (kind === "warm" ? "" : ' class="work-checkbox"') + ' id="' + id + '-done" onchange="saveData(this)" aria-label="' + esc(name) + ' done"><span class="done-box">' + CHECK + '</span></label>';
        if (kind === "hold") {
            return '<div class="set work hold" data-rest="' + (kind === "hold" ? ex.t : rest) + '" data-kind="hold">' + head + '<div class="hold-cell"><button type="button" class="hold-btn" data-hold="' + s[3] + '">Start ' + s[3] + 's</button></div>' + tick + '</div>';
        }
        return '<div class="set ' + (kind === "warm" ? "warm" : "work") + '"' + (kind === "warm" || kind === "work" ? "" : ' data-kind="' + kind + '"') + ' data-rest="' + rest + '"' + (kind === "work" && ex.up ? ' data-reps="' + stepDown(r, all) + '"' : "") + (s[4] ? ' data-less="' + s[4] + '"' : "") + '>' + head +
            '<input type="number" class="field weight-input" id="' + id + '-w" inputmode="decimal" step="any" min="0" placeholder="lbs" oninput="saveData(this)" aria-label="' + esc(name) + ' weight in pounds">' +
            '<input type="number" class="field rpe-field" id="' + id + '-rpe" inputmode="none" readonly min="1" max="10" step="0.5" placeholder="RPE" data-goal="' + (rpe ? rpe[1].replace("–", "-") : "") + '" oninput="saveData(this)" aria-label="' + esc(name) + ' RPE, 1 to 10">' + tick + '</div>';
    }
    // "3-1-1-0" in words: lowering, pause at the bottom, lifting, squeeze at the top.
    function tempo(t) {
        var say = ["lower", "pause", "lift", "squeeze"];
        return t.split("-").map(function (n, i) { return n === "0" ? "" : say[i] + " " + n; }).filter(Boolean).join(", ").replace(/\d/, "$& sec");
    }
    function lift(ex, x) {
        var id = base(p, w, d) + "ex" + (x + 1), now = pick(ex, x), pair = ex["with"], all = rows(base(p, w, d), x, ex);
        var opts = [ex.n].concat(ex.u || []);
        return '<article class="lift" data-rest="' + ex.t + '"' + (ex.up ? ' data-climb="1"' : "") + '><div class="lift-head"><div class="swap' + (opts.length > 1 ? "" : " single") + '">' +
            '<select class="swap-dropdown" id="' + id + '-sub" data-link-target="' + id + '-link" onchange="saveData(this)" aria-label="Exercise (swap for a substitution)">' +
            opts.map(function (n) { return '<option value="' + esc(n) + '" data-url="' + esc(n === ex.n && ex.v || video(n)) + '"' + (n === now ? " selected" : "") + '>' + esc(n) + '</option>'; }).join("") + '</select></div></div>' +
            '<div class="lift-meta"><span class="chip">' + (pair && pair[0] === "first" && !ex.tt ? "No rest" : "Rest ~" + (ex.tt ? ex.tt + (/[a-z]/.test(ex.tt) ? "" : " min") : restText(ex.t))) + '</span><span class="chip last" hidden></span>' +
            '<a href="#" target="_blank" rel="noopener" class="yt-btn" id="' + id + '-link"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Form</a></div>' +
            (pair ? '<p class="pair">' + esc(pair[0] === "first" ? "Superset: after each set, go straight to " + pair[1] + "." : "Superset: do each set right after " + pair[1] + ", then rest.") + '</p>' : "") +
            (ex.p ? '<p class="tempo"><strong>Tempo ' + esc(ex.p) + '</strong> ' + esc(tempo(ex.p)) + '</p>' : "") +
            '<p class="lift-note">' + esc(ex.c) + '</p><div class="sets" role="group" aria-label="Sets">' +
            '<div class="set head" aria-hidden="true"><span>Set</span><span>Target</span><span>Weight</span><span>RPE</span><span></span></div>' +
            all.map(function (r, i) { return row(r, i, all, ex); }).join("") + '</div></article>';
    }
    var run = WK.planRun(p.id), body = document.body, back = document.querySelector(".back-link");
    body.setAttribute("data-page", href(p, w, d) + (run ? "&r=" + run : ""));   // a new page name after each restart, like Ultimate PPL
    body.setAttribute("data-resume", href(p, w, d));
    body.setAttribute("data-label", p.n + ", Week " + w + ", " + day.n);
    back.href = "plan.html?p=" + p.id + (phase.days.length > 1 ? "&w=" + w : "");
    back.lastChild.textContent = phase.days.length > 1 ? "Week " + w : "Weeks";
    document.querySelector("[data-context]").textContent = p.n + ", Week " + w;
    setTitle(day.n);
    window.PLAN_RAMP = p.ramp || 0;   // the program has its own way of warming up
    var html = (p.warm ? '<details class="own first-up"><summary>Warm up first' + (p.warmFor ? ' (' + esc(p.warmFor) + ')' : "") + '</summary>' + list(p.warm) + '<p class="section-note">Then do each exercise\'s own warm-up sets. The barbell button works out the weights.</p></details>' : "") + '<main class="lifts">' + day.ex.map(lift).join("") + '</main>';
    if (phase.cardio) {
        var n = 0;
        html += '<h2 class="section-title">Cardio this week</h2><ul class="log-list cardio">' + phase.cardio.map(function (c) {
            var li = "";
            for (var i = 1; i <= c[1]; i++) {
                n++;
                li += '<li><span class="row-main"><span class="log-name">' + esc(c[0]) + '</span></span><label class="done"><input type="checkbox" class="cardio-box" id="' + base(p, w, 1) + 'cardio' + n + '-done" aria-label="Cardio ' + n + ' done"><span class="done-box">' + CHECK + '</span></label></li>';
            }
            return li;
        }).join("") + '</ul>';
    }
    document.getElementById("plan").innerHTML = html;
    document.querySelectorAll(".cardio-box").forEach(function (b) {
        b.checked = WK.get(b.id) === "true";
        b.addEventListener("change", function () { WK.put(b.id, String(b.checked)); });
    });
})();
