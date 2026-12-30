/* Nutrition page: daily targets, food and water, and what to eat around a workout.
   Saved on this device under nu:* (see data.js). The math is in fuel.js, the foods in foods.js, the guides in diets.js,
   and the food picker, portions, saved meals and barcode lookups in nutri-core.js. */
(function () {
    "use strict";
    var WK = window.WK, F = window.FUEL, NU = window.NU, $ = NU.$, esc = NU.esc, n0 = NU.n0, save = NU.save, sheet = NU.sheet, guide = NU.guide, macros = NU.macros;
    var now = new Date(); now.setHours(12, 0, 0, 0);
    var shown = now.getTime(), today = F.key(shown);
    function getDay() { return NU.dayAt(shown); }
    function setDay(d) { NU.putDay(shown, d); render(); }
    function weightNow() { var l = WK.readJSON("body:log"); l = (Array.isArray(l) ? l : []).filter(function (e) { return e && e.w > 0; }).sort(function (a, b) { return a.t - b.t; }).pop(); return l ? l.w : null; }

    // ---------- your targets ----------
    function field(id, label, html) { return '<label class="nu-field" for="' + id + '"><span>' + label + '</span>' + html + '</label>'; }
    function setup() {
        var p = WK.readJSON("nu:profile") || {}, w = weightNow() || p.lb || "", h = p.inches || 0;
        var d = sheet("Your targets", '<form id="nu-form" novalidate><p class="sheet-sub">Used to estimate what you need. Only saved on this device.</p><div class="nu-grid">' +
            field("f-sex", "Sex, for the calorie formula", '<select class="in" id="f-sex"><option value="">Choose</option><option value="m">Male</option><option value="f">Female</option></select>') +
            field("f-age", "Age", '<input class="in" id="f-age" type="number" inputmode="numeric" min="18" max="110">') +
            '<div class="nu-field"><span id="h-label">Height</span><span class="nu-two" role="group" aria-labelledby="h-label"><input class="in" id="f-ft" type="number" inputmode="numeric" min="4" max="7" placeholder="ft" aria-label="Feet"><input class="in" id="f-in" type="number" inputmode="numeric" min="0" max="11" placeholder="in" aria-label="Inches"></span></div>' +
            field("f-lb", "Weight (lb)", '<input class="in" id="f-lb" type="number" inputmode="decimal" step="0.1">') + '</div>' +
            field("f-job", "Your day, outside the gym", '<select class="in left" id="f-job">' + Object.keys(F.JOBS).map(function (j) { return '<option value="' + j + '">' + F.JOBS[j][0] + '</option>'; }).join("") + '</select>') +
            field("f-wk", "Workouts a week", '<select class="in left" id="f-wk">' + F.WORKOUTS.map(function (w) { return '<option value="' + w[0] + '">' + w[1] + '</option>'; }).join("") + '</select>') +
            '<p class="section-note">Count what you do in a normal week, not what you plan to do.</p>' +
            field("f-goal", "Goal", '<select class="in left" id="f-goal">' + Object.keys(F.GOALS).map(function (g) { return '<option value="' + g + '">' + F.GOALS[g][0] + '</option>'; }).join("") + '</select>') +
            field("f-guide", "Guide to follow", '<select class="in left" id="f-guide">' + window.DIETS.map(function (g) { return '<option value="' + g.id + '">' + esc(g.n) + '</option>'; }).join("") + '</select>') +
            '<label class="switch-row"><span class="row-main"><span>Protein and water only</span><span class="row-sub">Hides calories, carbs and fat</span></span><input type="checkbox" role="switch" id="f-plain"></label>' +
            '<details class="own"><summary>Set my own numbers</summary><div class="nu-grid pad">' + field("f-k", "Calories a day", '<input class="in" id="f-k" type="number" inputmode="numeric" placeholder="auto">') + field("f-p", "Protein (g)", '<input class="in" id="f-p" type="number" inputmode="numeric" placeholder="auto">') +
            field("f-c", "Carbs (g)", '<input class="in" id="f-c" type="number" inputmode="numeric" placeholder="auto">') + field("f-f", "Fat (g)", '<input class="in" id="f-f" type="number" inputmode="numeric" placeholder="auto">') + '</div><p class="section-note pad-note">Leave any of these blank and the app works it out. Set just carbs or just fat, and the other takes what\'s left.</p></details>' +
            '<p class="form-error" id="nu-error" role="alert"></p><div class="day-actions"><button type="submit" class="btn">Save</button></div>' +
            '<p class="section-note">These are estimates for healthy adults. If you\'re pregnant, or have kidney disease, diabetes, a history of an eating disorder or any condition that affects what you eat, get your targets from a doctor or dietitian.</p></form>', "Cancel");
        var was = p.act ? F.answers(p) : { job: "desk", wk: 5 };
        var v = { "f-sex": p.sex || "", "f-age": p.age || "", "f-ft": h ? Math.floor(h / 12) : "", "f-in": h ? h % 12 : "", "f-lb": w, "f-job": was.job, "f-wk": was.wk, "f-goal": p.goal || "maintain", "f-guide": guide(p.guide).id, "f-k": p.kcal || "", "f-p": p.protein || "", "f-c": p.carbs || p.carbs === 0 ? p.carbs : "", "f-f": p.fat || "" };
        Object.keys(v).forEach(function (k) { $(k).value = v[k]; });
        $("f-plain").checked = !!p.plain;
        $("nu-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var ft = parseFloat($("f-ft").value), raw = {
                sex: $("f-sex").value, age: $("f-age").value, inches: ft * 12 + (parseFloat($("f-in").value) || 0), lb: $("f-lb").value, job: $("f-job").value, wk: $("f-wk").value, goal: $("f-goal").value,
                guide: $("f-guide").value, plain: $("f-plain").checked, kcal: $("f-k").value, protein: $("f-p").value, carbs: $("f-c").value, fat: $("f-f").value
            }, c = F.clean(raw), err = $("nu-error");
            if (!c) { err.textContent = "Fill in your sex, age, height and weight."; return; }
            if (raw.kcal && !c.kcal) { err.textContent = "Enter calories between 800 and 8,000, or leave it blank."; return; }
            if (raw.protein && !c.protein) { err.textContent = "Enter protein between 30 and 400 g, or leave it blank."; return; }
            if (raw.carbs && c.carbs === null) { err.textContent = "Enter carbs between 0 and 1,200 g, or leave it blank."; return; }
            if (raw.fat && !c.fat) { err.textContent = "Enter fat between 20 and 400 g, or leave it blank."; return; }
            var t = F.targets(c, guide(c.guide));
            if (!t.ok) { err.textContent = t.why; return; }
            if (save("nu:profile", c)) { d.close(); render(); }
        });
    }

    // ---------- the day ----------
    function food(m) { NU.picker({ title: "Add food", t: shown, m: m || NU.mealNow(), plain: NU.profile().plain, add: function (f, q, meal) { NU.log(shown, f, q, meal); render(); } }); }
    function scan() { NU.scan({ t: shown, m: NU.mealNow(), again: true, done: function (f, q, meal) { NU.log(shown, f, q, meal); render(); } }); }
    function edit(x) {
        var i = getDay().items[x]; if (!i) { return; }
        NU.portion({ n: i.n, s: i.s, k: i.k, p: i.p, c: i.c, f: i.f }, { t: shown, m: i.m || "s", q: i.q, verb: "Save", left: false,
            done: function (it, q, m) { var d = getDay(); if (d.items[x]) { d.items[x].q = q; d.items[x].m = m; setDay(d); } },
            remove: function () { var d = getDay(); d.items.splice(x, 1); setDay(d); } });
    }
    function keepMeal(m, name) {
        var items = getDay().items.filter(function (i) { return (i.m || "s") === m; }), d = sheet("Save this meal", '<p class="sheet-sub">Add all ' + items.length + ' foods in one tap next time. You\'ll find it under Add food, in Meals.</p><form id="meal-form" class="facts" novalidate><input name="n" maxlength="60" placeholder="Name, like Usual ' + esc(name.toLowerCase()) + '" aria-label="Name" autocomplete="off"><p class="form-error" role="alert"></p><button type="submit" class="btn">Save meal</button></form>', "Cancel");
        $("meal-form").addEventListener("submit", function (e) {
            e.preventDefault(); var n = e.target.elements.n.value.trim() || "Usual " + name.toLowerCase();
            if (NU.keepMeal(n, items)) { d.close(); }
        });
    }
    function render() {
        var p = NU.profile(), G = NU.goalFor(shown), k = F.key(shown);
        $("setup").hidden = !!G; $("main").hidden = !G;
        if (!G) { return; }
        var g = G.g, t = G.all, day = getDay(), goal = G.goal, sum = F.total(day.items);
        $("day-title").textContent = k === today ? "Today" : new Date(shown).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
        $("day-next").disabled = k === today;
        $("day-type").hidden = !g.big;
        if (g.big) { $("day-type").innerHTML = [["0", "Regular day"], ["1", g.big.label + (p.plain ? "" : " (+" + Math.round(g.big.boost * 100) + "%)")]].map(function (x) { return '<button type="button" class="pick-chip" data-big="' + x[0] + '" aria-pressed="' + ((x[0] === "1") === G.big) + '">' + x[1] + '</button>'; }).join(""); }
        $("day-auto").textContent = g.big && day.big === null && G.auto ? "Set from the workout you logged." : "";
        $("goals").innerHTML = (p.plain ? "" : NU.bar("Calories", sum.k, goal.k, "")) + NU.bar("Protein", sum.p, goal.p, " g") + (p.plain ? "" : NU.bar("Carbs", sum.c, goal.c, " g") + NU.bar("Fat", sum.f, goal.f, " g"));
        $("water").innerHTML = NU.bar("Water", day.water, t.water, " oz");
        // planned meals you haven't eaten yet
        var plan = NU.planAt(shown), todo = plan.meals.filter(function (m) { return !m.done && m.items.length; });
        $("planned").hidden = !todo.length;
        $("planned").innerHTML = todo.length ? '<h2 class="section-title">Planned</h2><ul class="log-list">' + plan.meals.map(function (m, x) {
            return m.done || !m.items.length ? "" : '<li><span class="row-main"><span class="log-name">' + esc(m.n) + '</span><span class="row-sub">' + m.items.map(function (i) { return esc(i.n.replace(/, (?:cooked|dry|raw)$/, "").toLowerCase() + " (" + NU.amount(i.s, i.q).replace(/ \(.*\)$/, "") + ")"); }).join(", ") + '<br>' + esc(macros(F.total(m.items), p.plain)) + '</span></span><button type="button" class="mini-btn" data-ate="' + x + '" aria-label="Log ' + esc(m.n) + '">Ate it</button></li>';
        }).join("") + '</ul>' : "";
        $("items").hidden = !day.items.length;
        $("items").innerHTML = NU.MEALS.map(function (meal) {
            var mineIn = day.items.map(function (i, x) { return [i, x]; }).filter(function (a) { return (a[0].m || "s") === meal[0]; });
            if (!mineIn.length) { return ""; }
            return '<div class="meal-head"><h3>' + meal[1] + '</h3><span>' + esc(macros(F.total(mineIn.map(function (a) { return a[0]; })), p.plain)) + '</span></div><ul class="log-list">' + mineIn.map(function (a) {
                var i = a[0], x = a[1];
                return '<li><button type="button" class="row-main as-row" data-edit="' + x + '" aria-label="Change ' + esc(i.n) + '"><span class="log-name">' + esc(i.n) + '</span><span class="row-sub">' + esc(NU.amount(i.s, i.q)) + '<br>' + esc(macros(NU.times(i, i.q), p.plain)) + '</span></button>' +
                    '<span class="nu-qty"><button type="button" data-q="-0.5" data-x="' + x + '" aria-label="' + (i.q <= 0.5 ? "Remove " : "Half a serving less of ") + esc(i.n) + '">−</button><button type="button" data-q="0.5" data-x="' + x + '" aria-label="Half a serving more of ' + esc(i.n) + '">+</button></span></li>';
            }).join("") + '</ul>' + (mineIn.length > 1 ? '<button type="button" class="text-btn" data-keep="' + meal[0] + '" data-name="' + meal[1] + '">Save as a meal</button>' : "");
        }).join("");
        var w = weightNow(), off = w && Math.abs(w - p.lb) >= 5;
        $("notes").innerHTML = t.notes.concat(off ? ["You've logged a new weight since setting these. Open Change my targets to update them."] : []).map(function (x) { return '<p class="notice">' + esc(x) + '</p>'; }).join("");
        $("around-title").textContent = g.big ? "Around your " + g.big.label.toLowerCase() + " workout" : "Around your workout";
        $("around").innerHTML = g.around.map(function (a) { return '<li><span class="row-main"><span class="row-sub">' + esc(a[0]) + '</span><span class="log-name">' + esc(a[1]) + '</span><span class="row-sub">' + esc(a[2]) + '</span></span></li>'; }).join("");
        $("tips").innerHTML = g.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("");
        $("guide-by").textContent = "Guide: " + g.n + ". " + g.by + ".";
        $("changed").hidden = !g.changed.length;
        $("changed-list").innerHTML = g.changed.map(function (c) { return '<p><strong>' + esc(c[0]) + '.</strong> ' + esc(c[1]) + '</p>'; }).join("");
        // averages over the days you logged in the past week
        var days = [], i;
        for (i = 0; i < 7; i++) { var x = NU.dayAt(now.getTime() - i * 864e5); if (x.items.length) { days.push(F.total(x.items)); } }
        $("week").hidden = days.length < 2;
        if (days.length > 1) {
            var avg = function (m) { return n0(days.reduce(function (a, b) { return a + b[m]; }, 0) / days.length); };
            $("week-text").textContent = "Over the " + days.length + " days you logged: " + (p.plain ? avg("p") + " g of protein a day." : avg("k") + " calories a day, with " + avg("p") + " g protein, " + avg("c") + " g carbs and " + avg("f") + " g fat.");
        }
    }
    $("setup-btn").addEventListener("click", setup);
    $("edit-btn").addEventListener("click", setup);
    $("add-food").addEventListener("click", function () { food(); });
    $("scan-food").addEventListener("click", scan);
    $("day-prev").addEventListener("click", function () { shown -= 864e5; render(); });
    $("day-next").addEventListener("click", function () { shown = Math.min(now.getTime(), shown + 864e5); render(); });
    $("day-type").addEventListener("click", function (e) { var b = e.target.closest("[data-big]"); if (b) { var d = getDay(); d.big = b.getAttribute("data-big") === "1"; setDay(d); } });
    $("water-btns").addEventListener("click", function (e) { var b = e.target.closest("[data-oz]"); if (b) { var d = getDay(); d.water = Math.max(0, Math.min(640, d.water + +b.getAttribute("data-oz"))); setDay(d); } });
    $("planned").addEventListener("click", function (e) {
        var b = e.target.closest("[data-ate]"); if (!b) { return; }
        var plan = NU.planAt(shown), m = plan.meals[+b.getAttribute("data-ate")]; if (!m || m.done) { return; }
        m.items.forEach(function (i) { NU.log(shown, i, i.q, m.m); }); m.done = true; NU.putPlan(shown, plan); render();
    });
    $("items").addEventListener("click", function (e) {
        var b = e.target.closest("[data-q]"), ed = e.target.closest("[data-edit]"), kp = e.target.closest("[data-keep]");
        if (ed) { edit(+ed.getAttribute("data-edit")); return; }
        if (kp) { keepMeal(kp.getAttribute("data-keep"), kp.getAttribute("data-name")); return; }
        if (!b) { return; }
        var d = getDay(), i = d.items[+b.getAttribute("data-x")]; if (!i) { return; }
        i.q = Math.round((i.q + +b.getAttribute("data-q")) * 100) / 100;
        if (i.q <= 0) { d.items.splice(+b.getAttribute("data-x"), 1); }
        setDay(d);
    });
    render();
    window.addEventListener("pageshow", function (e) { if (e.persisted) { location.reload(); } });
})();
