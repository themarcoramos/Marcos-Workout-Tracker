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
    function sheet(cls, title, html, close) {
        var d = document.createElement("dialog");
        d.className = "sheet " + cls; d.setAttribute("aria-labelledby", "gym-title");
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2 id="gym-title">' + esc(title) + '</h2>' + (close ? '<button type="button" class="mini-btn" data-close>' + close + '</button>' : "") + '</div>' + html + '</div>';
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
        return Array.prototype.filter.call(lift.querySelectorAll(".set.work"), function (r) { return r.querySelector(".weight-input") && !r.dataset.kind && !r.hidden; });
    }
    function suggestion(lift) {
        // When the sets get heavier with fewer reps, go by the heaviest: the one with the lowest rep target,
        // and the last of those, because effort targets are for the last set.
        var rows = mainRows(lift), row = rows[0], low = Infinity;
        if (!row || lift.dataset.free) { return null; }
        rows.forEach(function (r) { var t = L.range(r.querySelector(".reps").textContent); if (t && t[1] <= low) { low = t[1]; row = r; } });
        var target = row.querySelector(".reps").textContent, rpe = row.querySelector(".rpe-field");
        if (row.dataset.pct && lift.dataset.maxfor === DAY.name(lift)) {   // the program sets this weight
            var k = lift.dataset.max, kg = WK.percentFor(lift, +row.dataset.pct), of = WK.maxes()[k], reps = L.range(target), own = L.info(DAY.name(lift)).n === WK.MAXES[k] ? "" : WK.MAXES[k].toLowerCase() + " ";
            var each = rows.map(function (r) { return r.dataset.pct ? WK.percentFor(lift, +r.dataset.pct) : 0; }), steps = each.filter(function (x, i) { return x && each.indexOf(x) === i; });   // each set can have its own weight
            if (lift.dataset.tm) {   // a program that moves your max as you go: every set uses the same weight
                return { w: kg, n: reps ? reps[0] : 0, dir: "same", target: target, every: true, need: !kg, why: kg ? Math.round(+row.dataset.pct * 1000) / 10 + "% of " + (lift.dataset.moved ? lb(Math.round(of * lift.dataset.tm)) + ", " + lift.dataset.moved + "." : "your " + lb(of) + " " + own + "max.") : "" };
            }
            return { w: kg, n: reps ? reps[0] : 0, dir: "same", target: target, need: !kg, why: kg ? Math.round(+row.dataset.pct * 1000) / 10 + "% of your " + lb(of) + " " + own + "max." : "" , steps: kg && steps.length > 1 ? steps : null, all: "Worked out from your " + lb(of) + " " + own + "max." };
        }
        if (lift.dataset.give && lift.dataset.maxfor === DAY.name(lift)) {   // the program goes by last time's weight, and says when to add more
            var was = +lift.dataset.give, by = L.step(WK.clean(DAY.name(lift))), up = !!lift.dataset.up, goal = L.range(target);
            return { w: up ? Math.max(Math.round(was * 1.1 / by) * by, was + by) : was, n: goal ? goal[0] : 0, dir: "same", target: target, every: true, why: lift.dataset.moved };
        }
        var s = L.next(DAY.name(lift), target, DAY.parseGoal(rpe && rpe.getAttribute("data-goal")), earlier(), Date.now(), window.PLAN_EASY);
        if (s && lift.dataset.easy && s.w > 0 && s.dir !== "down") {   // a planned lighter week
            var st = L.step(WK.clean(DAY.name(lift))), less = Math.max(st, L.down(s.w * lift.dataset.easy, st));
            if (less < s.w) { s.w = less; s.dir = "down"; s.n = (L.range(target) || [s.n])[0]; s.why = "This week is easier on purpose, so go about 10% lighter."; }
        }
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
        var box = lift.querySelector(".next-up"), s = WK.opts().hints || lift.dataset.max ? suggestion(lift) : null, left = s ? open(lift, !s.steps && !s.every && s.target).length : 0;
        renderWarm(lift, s);
        renderStuck(lift);
        box.hidden = !s || !left;
        if (box.hidden) { box.textContent = ""; return; }
        if (s.need) {
            box.innerHTML = '<span class="next-main"><strong>What\'s your ' + esc(WK.MAXES[lift.dataset.max].toLowerCase()) + ' max?</strong><span>Add it to see today\'s weight.</span></span>' +
                '<a class="mini-btn" href="' + esc(document.body.dataset.maxpage) + '">Add</a>';
            return;
        }
        if (s.steps) { s.why = s.all; }
        var what = s.steps ? s.steps.slice(0, -1).map(WK.commas).join(", ") + ", then " + lb(s.steps[s.steps.length - 1]) : s.climb ? s.climb.slice(0, -1).map(WK.commas).join(", ") + ", then " + lb(s.w) + (s.dir === "up" ? "" : " × " + s.n) : s.every ? lb(s.w) + " on every set" : s.w > 0 && s.some ? lb(s.w) + " on the sets of " + s.target.replace(/\s*reps?$/, "") : s.w > 0 ? (s.dir === "up" ? lb(s.w) + " for " + s.target : lb(s.w) + (s.n ? " × " + s.n : ", as many reps as you can")) : s.n + (/sec/i.test(s.target) ? " seconds" : " reps");
        box.innerHTML = '<span class="next-main"><strong>Try ' + esc(what) + '</strong><span>' + esc(s.why) + '</span></span>' +
            (s.w > 0 ? '<button type="button" class="mini-btn" data-use="' + s.w + '" aria-label="Use ' + esc(lb(s.w)) + '">Use</button>' : "");
    }
    function use(lift, w) {
        var s = suggestion(lift);
        var all = mainRows(lift);
        open(lift, s && !s.steps && !s.every && s.target).forEach(function (r) { var f = r.querySelector(".weight-input"); f.value = String(s && s.steps && r.dataset.pct ? WK.percentFor(lift, +r.dataset.pct) : s && s.climb ? s.climb[all.indexOf(r)] : w); window.saveData(f); });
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

    // ---------- stuck lifts ----------
    function seen() { var x = WK.readJSON("stall:seen"); return x && typeof x === "object" ? x : {}; }
    function stuckAt(lift) {
        var name = WK.clean(DAY.name(lift));
        if (!WK.opts().hints || lift.dataset.free || lift.dataset.maxfor === DAY.name(lift) || lift.querySelector(".set.work .work-checkbox:checked")) { return null; }   // set percentages have their own plan
        return L.stuck(name, earlier(), seen()[name], Date.now());
    }
    function renderStuck(lift) {
        var box = lift.querySelector(".stuck"), s = box && stuckAt(lift);
        if (!box) { return; }
        box.hidden = !s;
        box.innerHTML = s ? '<span class="next-main"><strong>Stuck for 3 workouts</strong><span>Still to beat: ' + esc(WK.setText(s.w, s.n)) + '</span></span><button type="button" class="mini-btn" data-stuck>Options</button>' : "";
    }
    function openStuck(lift) {
        var s = stuckAt(lift), sel = lift.querySelector("select.swap-dropdown"), name = WK.clean(DAY.name(lift));
        if (!s) { return; }
        var others = [].filter.call(sel.options, function (o) { return o.value && o.value !== sel.value; }).slice(0, 5);
        var d = sheet("detail", name + " is stuck", '<p class="sheet-sub">Your last 3 workouts didn\'t beat ' + esc(WK.setText(s.w, s.n)) + '. An easier day or a different lift for a few weeks often gets things moving.</p>' +
            '<div class="day-actions"><button type="button" class="btn" data-light>Take 10% off today</button></div>' +
            (others.length ? '<h3>Or swap it for</h3><ul class="log-list">' + others.map(function (o) { return '<li><button type="button" class="as-row build-row" data-to="' + esc(o.value) + '"><span class="log-name">' + esc(o.textContent) + '</span><span class="picker-add">Swap</span></button></li>'; }).join("") + '</ul>' : "") +
            '<div class="day-actions"><button type="button" class="btn secondary" data-keep>Keep going as planned</button></div>');
        d.addEventListener("click", function (e) {
            var to = e.target.closest("[data-to]"), light = e.target.closest("[data-light]"), keep = e.target.closest("[data-keep]"), st = L.step(name);
            if (!to && !light && !keep) { return; }
            var all = seen(); all[name] = Date.now(); WK.put("stall:seen", JSON.stringify(all));
            if (light) {
                open(lift).map(function (r) { var f = r.querySelector(".weight-input"); return [f, parseFloat(f.placeholder) || s.w]; })
                    .forEach(function (x) { x[0].value = String(Math.max(st, L.down(x[1] * 0.9, st))); window.saveData(x[0]); });
            }
            if (to) { sel.value = to.getAttribute("data-to"); sel.dispatchEvent(new Event("change", { bubbles: true })); }
            d.close(); renderNext(lift);
        });
    }

    // ---------- change the workout while you're doing it ----------
    // Nothing the program put on the page is ever renumbered. A set you take out is only marked "off", sets you add are
    // numbered from 21, and exercises you add are ex31 and up, so what's saved for the program stays where it is.
    var PLUS = 21, MORE = 31, MAX = 10;
    function rowsOf(lift) { return [].slice.call(lift.querySelectorAll(".set.work")); }
    function live(lift) { return rowsOf(lift).filter(function (r) { return !r.hidden; }); }
    function box(r) { return r.querySelector(".work-checkbox"); }
    function left(lift) { return live(lift).filter(function (r) { return !box(r).checked; }); }
    function isExtra(r) { return !!r.closest("[data-added]") || +(/-(?:work|w)(\d+)-done$/.exec(box(r).id) || [])[1] >= PLUS; }
    function off(r, on) { var k = box(r).id.replace(/done$/, "off"); if (on) { WK.put(k, "true"); } else { WK.drop(k); } r.hidden = on; }
    function forget(r) { r.querySelectorAll("input[id]").forEach(function (f) { WK.drop(f.id); }); r.remove(); }
    function idAt(id, n) { return id.replace(/-(?:work|more|back|w)\d+-(w|reps|rpe|done)$/, (/^cu-/.test(id) ? "-w" : "-work") + n + "-$1"); }
    // A new set, copied from the lift's last main set.
    function extraRow(lift, n) {
        var all = rowsOf(lift), from = all.filter(function (r) { return !r.dataset.kind && r.querySelector(".weight-input"); }).pop() || all[all.length - 1], r = from.cloneNode(true);
        var no = all.reduce(function (m, x) { var t = parseInt(x.querySelector(".set-num").textContent, 10); return !x.hidden && t > m ? t : m; }, 0) + 1;
        r.hidden = false; r.classList.remove("asking"); r.removeAttribute("data-kind"); r.removeAttribute("data-less");
        r.querySelector(".set-num").textContent = no;
        var goal = r.querySelector(".goal"); goal.textContent = goal.textContent.replace(/, optional$/, "");
        r.querySelectorAll("input[id]").forEach(function (f) {
            f.id = idAt(f.id, n); f.classList.remove("is-set", "is-invalid"); f.setAttribute("aria-label", (f.getAttribute("aria-label") || "").replace(/^.*?(?= weight| reps| RPE| done)/, "Set " + no));
            if (f.type === "checkbox") { f.checked = false; f.removeAttribute("checked"); f.setAttribute("data-optional", ""); } else { f.value = ""; }
        });
        all[all.length - 1].insertAdjacentElement("afterend", r);
        return r;
    }
    function addSet(lift) {
        var back = rowsOf(lift).filter(function (r) { return r.hidden; })[0], r = back;
        if (back) { off(back, false); } else {
            for (var n = PLUS; n < PLUS + MAX; n++) { if (!document.getElementById(idAt(box(rowsOf(lift)[0]).id, n))) { break; } }
            if (n === PLUS + MAX) { return; }
            r = extraRow(lift, n); WK.put(box(r).id, "false"); DAY.bind(r);
        }
        changed(lift); unfold(lift);
        r.classList.add("is-new"); setTimeout(function () { r.classList.remove("is-new"); }, 700);
    }
    function takeSet(lift) { var r = left(lift).pop(); if (r) { if (isExtra(r)) { forget(r); } else { off(r, true); } changed(lift); } }
    function skipLift(lift) {
        left(lift).forEach(function (r) { if (isExtra(r)) { forget(r); } else { off(r, true); } });
        var next = lift.dataset.added && !rowsOf(lift).length ? lift.nextElementSibling || lift.previousElementSibling : null;
        if (next) { WK.drop(lift.querySelector("select").id); lift.remove(); DAY.progress(); return; }
        changed(lift); fold(lift, true);
    }
    function unskip(lift) { rowsOf(lift).forEach(function (r) { if (r.hidden) { off(r, false); } }); changed(lift); unfold(lift); }
    function changed(lift) { DAY.hints(lift); DAY.progress(); renderNext(lift); paint(lift); }

    // ---------- finished lifts fold up ----------
    function paint(lift) {
        var on = live(lift), did = on.filter(function (r) { return box(r).checked; }), skipped = !on.length, f = lift.querySelector(".fold"), foot = lift.querySelector(".lift-foot");
        if (!f) { return; }
        var best = null; did.forEach(function (r) { var w = r.querySelector(".weight-input"), n = r.querySelector(".reps-field"); w = w && parseFloat(w.value) || 0; if (w && (!best || w > best.w) && !r.dataset.kind) { best = { w: w, n: n && parseInt(n.value, 10) }; } });
        lift.classList.toggle("is-skipped", skipped);
        f.querySelector(".log-name").textContent = WK.clean(DAY.name(lift));
        f.querySelector(".row-sub").textContent = skipped ? "Skipped" : did.length + (did.length === 1 ? " set" : " sets") + (best ? ", best " + WK.setText(best.w, best.n) : "");
        f.querySelector("[data-back]").hidden = !skipped;
        foot.querySelector("[data-take]").disabled = !left(lift).length || on.length < 2;
        foot.querySelector("[data-skip]").hidden = !left(lift).length;
        foot.querySelector("[data-skip]").textContent = lift.dataset.added && !did.length ? "Remove" : did.length ? "Skip the rest" : "Skip";
        foot.querySelector("[data-fold]").hidden = !lift.classList.contains("is-complete");
    }
    function unfold(lift) { lift.classList.remove("is-folded"); lift.querySelector("[data-open]").setAttribute("aria-expanded", "true"); }
    // Folds a lift without the page jumping, then slides to the next one if you were still looking at this one.
    function fold(lift, slide) {
        var all = [].slice.call(document.querySelectorAll(".lift")), r = lift.getBoundingClientRect(), seen = r.bottom > 70 && r.top < window.innerHeight * 0.75;
        var hold = !seen && r.bottom <= 70 ? all.filter(function (l) { return l.getBoundingClientRect().bottom > 70; })[0] || document.getElementById("day-actions") : null, at = hold && hold.getBoundingClientRect().top;
        lift.classList.add("is-folded"); lift.querySelector("[data-open]").setAttribute("aria-expanded", "false"); paint(lift);
        if (hold) { window.scrollBy(0, hold.getBoundingClientRect().top - at); return; }
        if (!slide || !seen) { return; }
        function todo(l) { return !l.classList.contains("is-folded") && !l.classList.contains("is-complete") && l.querySelector(".work-checkbox"); }
        var i = all.indexOf(lift), next = all.slice(i + 1).filter(todo)[0] || all.filter(todo)[0], calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        (next || document.querySelector(".day-actions")).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: next ? "start" : "center" });
    }
    function foldSoon(lift, ms) {
        clearTimeout(lift.foldWait);
        lift.foldWait = setTimeout(function () {
            if (!lift.classList.contains("is-complete") || lift.classList.contains("is-folded")) { return; }
            // Not while you're adding your effort or fixing a number.
            if (document.querySelector("dialog[open]") || document.activeElement && lift.contains(document.activeElement) && document.activeElement.matches("input[type=number]:not([readonly])")) { foldSoon(lift, 1200); return; }
            fold(lift, true);
        }, ms);
    }

    // ---------- adding an exercise ----------
    function baseOf() { var i = document.querySelector(".lift .work-checkbox").id, c = /^(cu-[A-Za-z0-9]+-\d+-)/.exec(i); return c ? c[1] + "x" : i.replace(/ex\d+-(?:work|more|back)\d+-done$/, "ex"); }
    var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    function restText(t) { return t < 60 ? t + " sec" : Math.floor(t / 60) + " min" + (t % 60 ? " " + t % 60 + " sec" : ""); }
    function liftHtml(id, e, nums) {
        var kind = /^cu-/.test(id) ? "-w" : "-work", reps = String(e.r || "8-12").replace("-", "–"), rpe = String(e.p || "");
        return '<article class="lift" data-added="1" data-rest="' + (e.t || 90) + '"><div class="lift-head"><div class="swap single"><select class="swap-dropdown" id="' + id + '-sub" data-link-target="' + id + '-link" tabindex="-1" aria-label="Exercise"><option value="' + esc(e.n) + '" data-url="' + esc(e.u) + '">' + esc(e.n) + '</option></select></div></div>' +
            '<div class="lift-meta"><span class="chip">Rest ~' + restText(e.t || 90) + '</span><span class="chip last" hidden></span><a href="' + esc(e.u) + '" target="_blank" rel="noopener" class="yt-btn" id="' + id + '-link"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Form</a></div>' +
            '<div class="sets" role="group" aria-label="Sets"><div class="set head" aria-hidden="true"><span>Set</span><span>Target</span><span>Weight</span><span>Reps</span><span>RPE</span><span></span></div>' +
            nums.map(function (n, i) {
                var s = id + kind + n, say = "Set " + (i + 1), low = (/^\d+/.exec(reps) || ["–"])[0];
                return '<div class="set work"><span class="set-num">' + (i + 1) + '</span><div class="target"><span class="reps">' + esc(/^[\d–]+$/.test(reps) ? reps + " reps" : reps) + '</span><span class="goal">' + (rpe ? "RPE " + esc(rpe.replace("-", "–")) : "You choose") + '</span></div>' +
                    '<input type="number" class="field weight-input" id="' + s + '-w" inputmode="decimal" step="any" min="0" placeholder="lbs" oninput="saveData(this)" aria-label="' + say + ' weight in pounds"><input type="number" class="field reps-field" id="' + s + '-reps" inputmode="numeric" min="0" max="999" step="1" placeholder="' + low + '" oninput="saveData(this)" aria-label="' + say + ' reps you did">' +
                    '<input type="number" class="field rpe-field" id="' + s + '-rpe" inputmode="none" readonly min="1" max="10" step="0.5" placeholder="RPE" data-goal="' + esc(rpe) + '" oninput="saveData(this)" aria-label="' + say + ' RPE, 1 to 10"><label class="done"><input type="checkbox" class="work-checkbox" id="' + s + '-done" onchange="saveData(this)" aria-label="' + say + ' done"><span class="done-box">' + CHECK + '</span></label></div>';
            }).join("") + '</div></article>';
    }
    function putLift(id, e, nums) {
        document.querySelector(".lifts").insertAdjacentHTML("beforeend", liftHtml(id, e, nums));
        var all = document.querySelectorAll(".lift"), lift = all[all.length - 1]; DAY.bind(lift); return lift;
    }
    function pickLift(done) {
        var group = "", have = {}; document.querySelectorAll(".lift").forEach(function (l) { have[WK.clean(DAY.name(l))] = 1; });
        var d = sheet("detail tall", "Add an exercise", '<input class="picker-search" id="add-q" type="search" placeholder="Search exercises" aria-label="Search exercises" autocomplete="off"><div class="chip-row scroll" id="add-g" role="group" aria-label="Muscle"></div><ul class="log-list" id="add-l"></ul>', "Cancel");
        var q = d.querySelector("#add-q"), g = d.querySelector("#add-g"), list = d.querySelector("#add-l");
        function draw() {
            var words = q.value.trim().toLowerCase().split(/\s+/), at = g.scrollLeft;
            g.innerHTML = [""].concat(window.EXERCISE_GROUPS).map(function (x) { return '<button type="button" class="pick-chip" data-g="' + esc(x) + '" aria-pressed="' + (x === group) + '">' + (x ? esc(x) : "All") + '</button>'; }).join(""); g.scrollLeft = at;
            var show = window.EXERCISE_LIBRARY.filter(function (e) { var hay = (e.n + " " + e.g + " " + (e.a || []).join(" ")).toLowerCase(); return (!group || e.g === group) && words.every(function (w) { return hay.indexOf(w) >= 0; }); });
            list.innerHTML = show.length ? show.map(function (e) { return '<li><button type="button" class="as-row build-row" data-n="' + esc(e.n) + '"' + (have[e.n] ? " disabled" : "") + '><span class="row-main"><span class="log-name">' + esc(e.n) + '</span><span class="row-sub">' + esc(e.g) + '</span></span><span class="picker-add">' + (have[e.n] ? "Already here" : "+ Add") + '</span></button></li>'; }).join("") : '<li><span class="row-sub">Nothing matches. Try fewer words.</span></li>';
        }
        q.addEventListener("input", draw);
        d.addEventListener("click", function (e) {
            var x = e.target.closest("[data-g]"), n = e.target.closest("[data-n]");
            if (x) { group = x.getAttribute("data-g"); draw(); }
            if (n && !n.disabled) { d.close(); done(window.EXERCISE_LIBRARY.filter(function (y) { return y.n === n.getAttribute("data-n"); })[0]); }
        });
        draw();
    }
    function startChanges(lifts, wire) {
        var foot = '<div class="lift-foot"><button type="button" class="mini-btn" data-more>+ Set</button><button type="button" class="mini-btn" data-take aria-label="Take out a set">− Set</button><button type="button" class="mini-btn" data-skip>Skip</button><button type="button" class="mini-btn" data-fold hidden>Fold up</button></div>';
        var top = '<div class="fold"><button type="button" class="fold-open" data-open aria-expanded="true"><span class="fold-tick">' + CHECK + '</span><span class="row-main"><span class="log-name"></span><span class="row-sub"></span></span></button><button type="button" class="mini-btn" data-back hidden>Undo</button></div>';
        function dress(lift) {
            lift.insertAdjacentHTML("afterbegin", top); lift.querySelector(".sets").insertAdjacentHTML("afterend", foot);
            lift.addEventListener("click", function (e) {
                var t = e.target, on = function (k) { return t.closest("button[data-" + k + "]"); };
                if (on("more")) { addSet(lift); } else if (on("take")) { takeSet(lift); } else if (on("skip")) { skipLift(lift); } else if (on("back")) { unskip(lift); } else if (on("fold")) { fold(lift, true); }
                else if (on("open")) { if (lift.classList.contains("is-skipped")) { unskip(lift); } else { unfold(lift); } }
            });
            lift.addEventListener("pointerdown", function () { if (lift.foldWait && lift.classList.contains("is-complete") && !lift.classList.contains("is-folded") && lift.foldAuto) { foldSoon(lift, 2500); } });
            lift.addEventListener("change", function () { paint(lift); });
        }
        // Put back what was changed in this workout before.
        lifts.forEach(function (lift) {
            rowsOf(lift).forEach(function (r) { if (box(r) && WK.get(box(r).id.replace(/done$/, "off")) === "true" && !box(r).checked) { r.hidden = true; } });
            for (var n = PLUS; n < PLUS + MAX; n++) { if (WK.get(idAt(box(rowsOf(lift)[0]).id, n)) !== null) { DAY.bind(extraRow(lift, n)); } }
        });
        var base = baseOf(), kind = /^cu-/.test(base) ? "-w" : "-work", all = lifts.slice();
        for (var m = MORE; m < MORE + MAX; m++) {
            var id = base + m, name = WK.get(id + "-sub"), nums = [], e = name && window.EXERCISE_LIBRARY.filter(function (x) { return x.n === name; })[0];
            for (var k = 1; k <= PLUS + MAX; k++) { if (WK.get(id + kind + k + "-done") !== null) { nums.push(k); } }
            if (e && nums.length) { var l = putLift(id, e, nums); all.push(l); wire(l); DAY.hints(l); }
        }
        all.forEach(function (lift) { dress(lift); paint(lift); });
        DAY.progress();
        all.forEach(function (lift) { paint(lift); if (lift.classList.contains("is-skipped") || WK.opts().fold && lift.classList.contains("is-complete")) { fold(lift, false); } });
        document.addEventListener("liftdone", function (e) {
            var lift = e.target; paint(lift);
            if (!e.detail) { unfold(lift); } else if (WK.opts().fold) { lift.foldAuto = true; foldSoon(lift, 1800); }
        });
        document.querySelector(".lifts").insertAdjacentHTML("afterend", '<button type="button" class="btn secondary add-lift" id="add-lift">+ Add an exercise</button>');
        document.getElementById("add-lift").addEventListener("click", function () {
            pickLift(function (x) {
                for (var n = MORE; n < MORE + MAX && WK.get(base + n + "-sub") !== null && document.getElementById(base + n + "-sub"); n++) { /* next free place */ }
                if (n === MORE + MAX) { return; }
                var id = base + n, nums = []; for (var k = 1; k <= Math.min(5, x.s || 3); k++) { nums.push(k); WK.drop(id + kind + k + "-w"); WK.drop(id + kind + k + "-reps"); WK.drop(id + kind + k + "-rpe"); WK.put(id + kind + k + "-done", "false"); }
                WK.put(id + "-sub", x.n);
                var lift = putLift(id, x, nums); wire(lift); dress(lift); changed(lift);
                lift.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });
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
        lifts.forEach(wire);
        function wire(lift) {
            var meta = lift.querySelector(".lift-meta"), form = meta.querySelector(".yt-btn"), name = DAY.name(lift);
            var needs = usesPlates(name) || lift.querySelector(".set.warm");
            form.insertAdjacentHTML("beforebegin", '<span class="lift-tools">' +
                (needs ? '<button type="button" class="tool-btn" data-load aria-label="Plates and warm-up">' + ICON.plates + '</button>' : "") +
                '<button type="button" class="tool-btn" data-note>' + ICON.note + '</button></span>');
            lift.querySelector(".sets").insertAdjacentHTML("beforebegin", '<p class="my-note" hidden></p><div class="next-up" hidden></div><div class="stuck" hidden></div>');
            renderNote(lift); renderNext(lift);
            lift.addEventListener("click", function (e) {
                if (e.target.closest("[data-note]")) { editNote(lift); }
                if (e.target.closest("[data-load]")) { openLoad(lift); }
                if (e.target.closest("[data-stuck]")) { openStuck(lift); }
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
        }
        startChanges(lifts, wire);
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
