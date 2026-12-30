/* Tools on the workout pages: what to lift next, plates and warm-ups, your own notes, and keeping the screen on.
   app.js runs first and fills in what you've logged. The math is in lift.js. */
(function () {
    "use strict";
    var WK = window.WK, L = window.LIFT, DAY = window.DAY;
    if (!WK || !L || !DAY) { return; }
    var ICON = {
        plates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 12h3M19 12h3M9.500 12h5M7.250 6v12M16.750 6v12M5 8.500v7M19 8.500v7"/></svg>',
        note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg>'
    };
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function lb(n) { return WK.commas(n) + " lb"; }
    function sheet(cls, title, html) {
        var d = document.createElement("dialog");
        d.className = "sheet " + cls; d.setAttribute("aria-labelledby", "gym-title");
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><h2 id="gym-title">' + esc(title) + '</h2>' + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d);
        d.showModal();
        return d;
    }

    // ---------- what to lift next ----------
    var past = null;
    function earlier() {
        if (!past) {
            var me = WK.workout(DAY.workout), until = me ? me.t : Date.now();
            past = WK.workouts().filter(function (r) { return r.id !== DAY.workout && r.t <= until; });
        }
        return past;
    }
    function mainRows(lift) {
        return Array.prototype.filter.call(lift.querySelectorAll(".set.work"), function (r) { return r.querySelector(".weight-input") && !r.dataset.kind; });
    }
    function suggestion(lift) {
        // When the sets get heavier with fewer reps, go by the heaviest: the one with the lowest rep target,
        // and the last of those, because effort targets are for the last set.
        var rows = mainRows(lift), row = rows[0], low = Infinity;
        if (!row || lift.dataset.free) { return null; }
        rows.forEach(function (r) { var t = L.range(r.querySelector(".reps").textContent); if (t && t[1] <= low) { low = t[1]; row = r; } });
        var target = row.querySelector(".reps").textContent, rpe = row.querySelector(".rpe-field");
        if (row.dataset.pct && lift.dataset.maxfor === DAY.name(lift)) {   // the program sets this weight
            var k = lift.dataset.max, kg = WK.percentOf(k, +row.dataset.pct), of = WK.maxes()[k], reps = L.range(target), own = L.info(DAY.name(lift)).n === WK.MAXES[k] ? "" : WK.MAXES[k].toLowerCase() + " ";
            var each = rows.map(function (r) { return r.dataset.pct ? WK.percentOf(k, +r.dataset.pct) : 0; }), steps = each.filter(function (x, i) { return x && each.indexOf(x) === i; });   // each set can have its own weight
            return { w: kg, n: reps ? reps[0] : 0, dir: "same", target: target, need: !kg, why: kg ? Math.round(+row.dataset.pct * 1000) / 10 + "% of your " + lb(of) + " " + own + "max." : "" , steps: kg && steps.length > 1 ? steps : null, all: "Worked out from your " + lb(of) + " " + own + "max." };
        }
        var s = L.next(DAY.name(lift), target, DAY.parseGoal(rpe && rpe.getAttribute("data-goal")), earlier(), Date.now());
        if (s && lift.dataset.climb && s.w > 0) { s.climb = L.climb(s.w, rows.length, L.step(WK.clean(DAY.name(lift)))); if (s.climb[0] === s.w) { s.climb = null; } }   // too light to split into smaller jumps
        if (s) { s.target = target; s.some = rows.some(function (r) { return r.querySelector(".reps").textContent !== target; }); }
        return s;
    }
    function open(lift, target) {   // main sets you haven't filled in or ticked yet, with that rep target
        return mainRows(lift).filter(function (r) {
            if (target && r.querySelector(".reps").textContent !== target) { return false; }
            var w = r.querySelector(".weight-input"), b = r.querySelector(".work-checkbox");
            return w && b && !b.checked && w.value === "";
        });
    }
    function renderNext(lift) {
        var box = lift.querySelector(".next-up"), s = WK.opts().hints || lift.dataset.max ? suggestion(lift) : null, left = s ? open(lift, !s.steps && s.target).length : 0;
        renderWarm(lift, s);
        box.hidden = !s || !left;
        if (box.hidden) { box.textContent = ""; return; }
        if (s.need) {
            box.innerHTML = '<span class="next-main"><strong>What\'s your ' + esc(WK.MAXES[lift.dataset.max].toLowerCase()) + ' max?</strong><span>Add it to see today\'s weight.</span></span>' +
                '<a class="mini-btn" href="' + esc(document.body.dataset.maxpage) + '">Add</a>';
            return;
        }
        if (s.steps) { s.why = s.all; }
        var what = s.steps ? s.steps.slice(0, -1).map(WK.commas).join(", ") + ", then " + lb(s.steps[s.steps.length - 1]) : s.climb ? s.climb.slice(0, -1).map(WK.commas).join(", ") + ", then " + lb(s.w) + (s.dir === "up" ? "" : " × " + s.n) : s.w > 0 && s.some ? lb(s.w) + " on the sets of " + s.target.replace(/\s*reps?$/, "") : s.w > 0 ? (s.dir === "up" ? lb(s.w) + " for " + s.target : lb(s.w) + " × " + s.n) : s.n + (/sec/i.test(s.target) ? " seconds" : " reps");
        box.innerHTML = '<span class="next-main"><strong>Try ' + esc(what) + '</strong><span>' + esc(s.why) + '</span></span>' +
            (s.w > 0 ? '<button type="button" class="mini-btn" data-use="' + s.w + '" aria-label="Use ' + esc(lb(s.w)) + '">Use</button>' : "");
    }
    function use(lift, w) {
        var s = suggestion(lift);
        var all = mainRows(lift);
        open(lift, s && !s.steps && s.target).forEach(function (r) { var f = r.querySelector(".weight-input"); f.value = String(s && s.steps && r.dataset.pct ? WK.percentOf(lift.dataset.max, +r.dataset.pct) : s && s.climb ? s.climb[all.indexOf(r)] : w); window.saveData(f); });
        renderNext(lift);
    }

    // ---------- your notes ----------
    function noteKey(lift) { return "note:" + WK.clean(DAY.name(lift)); }
    function renderNote(lift) {
        var p = lift.querySelector(".my-note"), t = WK.get(noteKey(lift)) || "";
        p.textContent = t; p.hidden = !t;
        lift.querySelector("[data-note]").setAttribute("aria-label", (t ? "Edit" : "Add") + " your note for " + DAY.name(lift));
    }
    function editNote(lift) {
        var key = noteKey(lift), name = WK.clean(DAY.name(lift));
        var d = sheet("note-sheet", "Your note", '<p class="sheet-sub">Shows every time you do ' + esc(name) + '.</p>' +
            '<textarea class="note-box" rows="4" maxlength="' + WK.noteMax + '" aria-label="Your note" placeholder="Seat height, grip, what worked"></textarea>' +
            '<p class="form-error" role="alert"></p><div class="sheet-actions"><button type="button" data-close>Cancel</button><button type="button" class="is-main" data-save>Save</button></div>');
        var box = d.querySelector("textarea");
        box.value = WK.get(key) || "";
        d.querySelector("[data-save]").addEventListener("click", function () {
            var t = box.value.trim();
            if (t) { if (!WK.put(key, t)) { d.querySelector(".form-error").textContent = "Your browser's storage is full or turned off, so the note wasn't saved."; return; } } else { WK.drop(key); }
            d.close();
            document.querySelectorAll(".lift").forEach(function (l) { if (l.querySelector(".my-note")) { renderNote(l); } });
        });
    }

    // ---------- plates and warm-ups ----------
    function usesPlates(name) { var q = L.info(name).q; return (q === "bar" || q === "plate") && !/landmine/i.test(name); }
    function defaultBar(name) { return L.info(name).q === "plate" ? 0 : /ez-bar/i.test(name) ? 25 : WK.opts().bar; }
    function platesOf(p) {
        if (!p.side.length) { return "Empty"; }
        var n = [];
        p.side.forEach(function (x) { var l = n[n.length - 1]; if (l && l[0] === x) { l[1]++; } else { n.push([x, 1]); } });
        return n.map(function (x) { return x[1] > 1 ? x[1] + " × " + x[0] : String(x[0]); }).join(" + ");
    }
    function drawing(p) {
        var h = { 45: 96, 35: 82, 25: 68, 10: 50, 5: 40, 2.5: 32 };
        return '<div class="bar-pic" aria-hidden="true"><span class="bar-rod"></span>' + p.side.map(function (x) {
            return '<span class="plate ' + ({ 55: "p1", 45: "p2", 35: "p3", 25: "p4", 10: "p5" }[x] || "") + '" style="height:' + h[x] + 'px;width:' + (x >= 25 ? 24 : 20) + 'px">' + x + '</span>';
        }).join("") + '<span class="bar-end"></span></div>';
    }
    // Grey numbers in the warm-up rows, worked up from your first set. Ticking a row takes them.
    function renderWarm(lift, s) {
        var rows = lift.querySelectorAll(".set.warm"), one = lift.querySelector(".set.work .weight-input"), many = +lift.dataset.warmups;
        if (!many || !one) { return; }
        var name = WK.clean(DAY.name(lift)), w = parseFloat(one.value) || (s && (s.steps ? s.steps[0] : s.climb ? s.climb[0] : s.w)) || parseFloat(one.placeholder) || 0;
        var target = L.range(lift.querySelector(".set.work .reps").textContent), ups = w > 0 ? L.warmups(name, w, target && target[1], defaultBar(name), many, window.PLAN_RAMP) : [];
        rows.forEach(function (r, i) {
            var u = ups[i], reps = r.querySelector(".reps-field");
            r.querySelector(".weight-input").placeholder = u ? String(u.w) : "lbs"; reps.placeholder = u ? String(u.n) : "–";
        });
    }
    function openLoad(lift) {
        var name = WK.clean(DAY.name(lift)), hasPlates = usesPlates(name), bar = defaultBar(name), st = L.step(name), s = suggestion(lift);
        var rows = lift.querySelectorAll(".set.work .weight-input"), w = 0;
        for (var i = 0; i < rows.length && !w; i++) { if (!rows[i].closest(".set").querySelector(".work-checkbox").checked) { w = parseFloat(rows[i].value) || 0; } }
        w = w || (s && (s.climb ? s.climb[0] : s.w || 0)) || (rows[0] && (parseFloat(rows[0].value) || parseFloat(rows[0].placeholder))) || (hasPlates ? bar + 90 : 50);
        // "3–4 sets" in the program's warm-up row means up to 4.
        var listed = +lift.dataset.warmups || 0;
        var target = L.range(lift.querySelector(".set.work .reps").textContent), bars = [45, 35, 25, 15, 0];
        if (bars.indexOf(bar) < 0) { bars.unshift(bar); }
        var d = sheet("load-sheet", name,
            '<div class="stepper"><button type="button" data-step="-1" aria-label="Less weight">−</button>' +
            '<label><input class="in" type="number" inputmode="decimal" min="0" max="2000" step="any" aria-label="Working weight in pounds"><span>lb</span></label>' +
            '<button type="button" data-step="1" aria-label="More weight">+</button></div>' +
            (hasPlates ? '<div class="chip-row" role="group" aria-label="Bar weight">' + bars.map(function (b) {
                return '<button type="button" class="pick-chip" data-bar="' + b + '">' + (b ? b + " lb bar" : "No bar") + '</button>'; }).join("") + '</div>' : "") +
            '<div data-out aria-live="polite"></div><div class="sheet-actions"><button type="button" data-close>Done</button></div>');
        var inp = d.querySelector(".stepper input"), out = d.querySelector("[data-out]"), have = WK.opts().plates;
        inp.value = w;
        function draw() {
            w = Math.max(0, Math.min(2000, parseFloat(inp.value) || 0));
            var html = "";
            if (hasPlates) {
                var p = L.plates(w, bar, have);
                html += drawing(p) + '<p class="load-line"><strong>' + esc(platesOf(p)) + '</strong>' + (p.side.length ? " on each side" : "") + '</p>' +
                    (w < bar ? '<p class="section-note center">That\'s less than the bar on its own.</p>'
                        : p.exact ? "" : '<p class="section-note center">Your plates can\'t make ' + lb(w) + ' exactly. This is ' + lb(p.made) + '.</p>');
            } else if (L.pair(name)) { html += '<p class="load-line"><strong>' + WK.commas(w / 2) + ' lb</strong> in each hand</p>'; }
            var ups = L.warmups(name, w, target && target[1], bar, listed, window.PLAN_RAMP);
            html += '<h3>Warm-up</h3>' + (ups.length ? '<ul class="log-list">' + ups.map(function (u) {
                var sub = hasPlates ? (u.bar || u.w <= bar ? "Just the bar" : platesOf(L.plates(u.w, bar, have)) + " each side") : L.pair(name) ? WK.commas(u.w / 2) + " lb in each hand" : "";
                return '<li><span class="row-main"><span>' + lb(u.w) + '</span>' + (sub ? '<span class="row-sub">' + sub + '</span>' : "") + '</span><span class="log-meta">× ' + u.n + '</span></li>';
            }).join("") + '</ul><p class="section-note">Rest about a minute between these, and stop well short of tired.</p>' : '<p class="section-note">This is light enough to start with one easy set.</p>');
            out.innerHTML = html;
            d.querySelectorAll("[data-bar]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-bar") === bar)); });
        }
        inp.addEventListener("input", draw);
        d.addEventListener("click", function (e) {
            var b = e.target.closest("[data-step]"), c = e.target.closest("[data-bar]");
            if (b) { inp.value = Math.max(0, w + st * b.getAttribute("data-step")); draw(); }
            if (c) { bar = +c.getAttribute("data-bar"); draw(); }
        });
        draw();
    }

    // ---------- keep the screen on ----------
    var lock = null, asked = false;
    function stayAwake() {
        if (!WK.opts().awake || !navigator.wakeLock || lock || document.visibilityState !== "visible") { return; }
        asked = true;
        navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }, function () { /* low battery or not allowed */ });
    }

    // ---------- page ----------
    document.addEventListener("DOMContentLoaded", function () {
        var lifts = Array.prototype.filter.call(document.querySelectorAll(".lift"), function (l) { return l.querySelector(".set.work .weight-input"); });
        if (!lifts.length) { return; }
        lifts.forEach(function (lift) {
            var meta = lift.querySelector(".lift-meta"), form = meta.querySelector(".yt-btn"), name = DAY.name(lift);
            var needs = usesPlates(name) || lift.querySelector(".set.warm");
            form.insertAdjacentHTML("beforebegin", '<span class="lift-tools">' +
                (needs ? '<button type="button" class="tool-btn" data-load aria-label="Plates and warm-up">' + ICON.plates + '</button>' : "") +
                '<button type="button" class="tool-btn" data-note>' + ICON.note + '</button></span>');
            lift.querySelector(".sets").insertAdjacentHTML("beforebegin", '<p class="my-note" hidden></p><div class="next-up" hidden></div>');
            renderNote(lift); renderNext(lift);
            lift.addEventListener("click", function (e) {
                if (e.target.closest("[data-note]")) { editNote(lift); }
                if (e.target.closest("[data-load]")) { openLoad(lift); }
                var u = e.target.closest("[data-use]");
                if (u) { use(lift, u.getAttribute("data-use")); }
            });
            lift.addEventListener("change", function (e) {
                if (e.target.tagName === "SELECT") { renderNote(lift); renderNext(lift); return; }
                // Leaving a field and tapping the tick is one tap. If the suggestion went away mid-tap, the row would
                // jump and the tick would miss, so wait until the finger is up.
                clearTimeout(lift.nextWait);
                lift.nextWait = setTimeout(function go() { if (held) { lift.nextWait = setTimeout(go, 80); } else { renderNext(lift); } }, 250);
            });
        });
        var held = false;
        document.addEventListener("pointerdown", function () { held = true; }, true);
        ["pointerup", "pointercancel"].forEach(function (t) { document.addEventListener(t, function () { held = false; }, true); });
        // General warm-up, on the Ultimate PPL pages.
        if (!/^(?:custom|plan)-day/.test(DAY.workout)) {
            var legs = /legs|fullbody/.test(DAY.workout);
            document.querySelector(".lifts").insertAdjacentHTML("beforebegin", '<details class="own first-up"><summary>Warm up first (5 to 10 min)</summary><ul class="nu-tips">' +
                ["5 minutes of easy cardio, enough to raise your heart rate"].concat(legs ? ["Leg swings front to back, 12 each leg", "Leg swings side to side, 12 each leg"] : [], ["Arm swings out to the sides, 12", "Cable external rotations, 15 each side", "Optional: up to 3 minutes of foam rolling for quads, lats and calves"])
                    .map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul><p class="section-note">Then do each exercise\'s own warm-up sets. The barbell button works out the weights.</p></details>');
        }
        document.addEventListener("click", stayAwake);
        document.addEventListener("visibilitychange", function () { if (asked) { stayAwake(); } });
    });
})();
