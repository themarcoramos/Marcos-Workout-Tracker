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
    function options(list) { return Object.keys(list).map(function (k) { return '<option value="' + k + '">' + list[k][0] + '</option>'; }).join(""); }
    function setup() {
        var p = WK.readJSON("nu:profile") || {}, w = weightNow() || p.lb || "", h = p.inches || 0, on = NU.match();
        var d = sheet("Your targets", '<form id="nu-form" novalidate><p class="sheet-sub">Used to estimate what you need. Only saved on this device.</p><div class="nu-grid">' +
            field("f-sex", "Sex, for the calorie formula", '<select class="in" id="f-sex"><option value="">Choose</option><option value="m">Male</option><option value="f">Female</option></select>') +
            field("f-age", "Age", '<input class="in" id="f-age" type="number" inputmode="numeric" min="18" max="110">') +
            '<div class="nu-field"><span id="h-label">Height</span><span class="nu-two" role="group" aria-labelledby="h-label"><input class="in" id="f-ft" type="number" inputmode="numeric" min="4" max="7" placeholder="ft" aria-label="Feet"><input class="in" id="f-in" type="number" inputmode="numeric" min="0" max="11" placeholder="in" aria-label="Inches"></span></div>' +
            field("f-lb", "Weight (lb)", '<input class="in" id="f-lb" type="number" inputmode="decimal" step="0.1">') + '</div>' +
            '<div class="nu-field"><span id="day-label">Your day, outside the gym</span><div class="days-pick words" role="group" aria-labelledby="day-label"><button type="button" data-by="job">Describe it</button><button type="button" data-by="steps">Use my steps</button></div></div>' +
            '<select class="in left nu-by" id="f-job" aria-label="Your day, outside the gym">' + options(F.JOBS) + '</select><select class="in left nu-by" id="f-steps" aria-label="Steps a day" hidden><option value="">Choose your steps a day</option>' + options(F.STEPS) + '</select>' +
            '<p class="section-note" id="steps-say" hidden>Use your daily average from your phone or watch. Walks and runs are already in it, so only count lifting below. If your job is heavy physical work, describe your day instead.</p>' +
            field("f-wk", "Workouts a week", '<select class="in left" id="f-wk">' + F.WORKOUTS.map(function (w) { return '<option value="' + w[0] + '">' + w[1] + '</option>'; }).join("") + '</select>') +
            '<p class="section-note">Count what you do in a normal week, not what you plan to do.</p>' +
            field("f-goal", "Goal", '<select class="in left" id="f-goal">' + Object.keys(F.GOALS).map(function (g) { return '<option value="' + g + '">' + F.GOALS[g][0] + '</option>'; }).join("") + '</select>') + '<p class="section-note" id="goal-say" role="status"></p>' +
            field("f-guide", "Food advice", '<select class="in left" id="f-guide"><option value="auto">Match my program' + (on.p && on.p.id !== "own" ? " (" + esc(on.p.n.replace(/^the /, "")) + ")" : "") + '</option><optgroup label="Or always use one of these">' + window.DIETS.map(function (g) { return '<option value="' + g.id + '">' + esc(g.n) + '</option>'; }).join("") + '</optgroup></select>') +
            '<p class="section-note" id="guide-say"></p><p class="nu-preview" id="preview" hidden></p>' +
            '<label class="switch-row"><span class="row-main"><span>Protein and water only</span><span class="row-sub">Hides calories, carbs and fat</span></span><input type="checkbox" role="switch" id="f-plain"></label>' +
            '<details class="own"><summary>Set my own numbers</summary><div class="nu-grid pad">' + field("f-k", "Calories a day", '<input class="in" id="f-k" type="number" inputmode="numeric" placeholder="auto">') + field("f-p", "Protein (g)", '<input class="in" id="f-p" type="number" inputmode="numeric" placeholder="auto">') +
            field("f-c", "Carbs (g)", '<input class="in" id="f-c" type="number" inputmode="numeric" placeholder="auto">') + field("f-f", "Fat (g)", '<input class="in" id="f-f" type="number" inputmode="numeric" placeholder="auto">') + '</div><p class="section-note pad-note">Leave any of these blank and the app works it out. Set just carbs or just fat, and the other takes what\'s left.</p></details>' +
            '<p class="form-error" id="nu-error" role="alert"></p><div class="day-actions"><button type="submit" class="btn">Save</button></div>' +
            '<p class="section-note">These are estimates for healthy adults. If you\'re pregnant, or have kidney disease, diabetes, a history of an eating disorder or any condition that affects what you eat, get your targets from a doctor or dietitian.</p></form>', "Cancel");
        var was = p.act ? F.answers(p) : { job: "desk", wk: 5 };
        var v = { "f-sex": p.sex || "", "f-age": p.age || "", "f-ft": h ? Math.floor(h / 12) : "", "f-in": h ? h % 12 : "", "f-lb": w, "f-job": F.STEPS[was.job] ? "desk" : was.job, "f-steps": F.STEPS[was.job] ? was.job : "", "f-wk": was.wk, "f-goal": p.goal || "maintain", "f-guide": p.guide && p.guide !== "auto" ? guide(p.guide).id : "auto", "f-k": p.kcal || "", "f-p": p.protein || "", "f-c": p.carbs || p.carbs === 0 ? p.carbs : "", "f-f": p.fat || "" };
        Object.keys(v).forEach(function (k) { $(k).value = v[k]; });
        $("f-plain").checked = !!p.plain;
        var steps = !!F.STEPS[was.job];
        function by() {   // your day in words, or in steps
            $("f-job").hidden = steps; $("f-steps").hidden = $("steps-say").hidden = !steps;
            d.querySelector('label[for="f-wk"] > span').textContent = steps ? "Lifting workouts a week" : "Workouts a week";
            d.querySelectorAll("[data-by]").forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-by") === "steps") === steps)); });
        }
        d.querySelectorAll("[data-by]").forEach(function (b) { b.addEventListener("click", function () { steps = b.getAttribute("data-by") === "steps"; by(); preview(); }); }); by();
        function say() { $("goal-say").textContent = F.SAY[$("f-goal").value] || ""; }
        $("f-goal").addEventListener("change", say); say();
        function read() {
            var ft = parseFloat($("f-ft").value), raw = {
                sex: $("f-sex").value, age: $("f-age").value, inches: ft * 12 + (parseFloat($("f-in").value) || 0), lb: $("f-lb").value, job: $(steps ? "f-steps" : "f-job").value, wk: $("f-wk").value, goal: $("f-goal").value,
                guide: $("f-guide").value, plain: $("f-plain").checked, kcal: $("f-k").value, protein: $("f-p").value, carbs: $("f-c").value, fat: $("f-f").value
            };
            // What you measured stands until your days change, because then you burn something else. Going from words to steps isn't a change.
            if (p.maint && +raw.wk === was.wk && (raw.job === was.job || steps === !F.STEPS[was.job])) { raw.maint = p.maint; raw.mAt = p.mAt; }
            return raw;
        }
        // What your answers come to, before you save.
        function preview() {
            var auto = $("f-guide").value === "auto", raw = read(), c = (!steps || raw.job) && F.clean(raw), t = c && F.targets(c, guide(c.guide)), r = t && t.ok && t.rest;
            $("guide-say").textContent = (auto ? (on.p ? "Follows whatever program you're on, so you never have to change this. " + (on.near ? "Yours has no food advice of its own, so you get " + (on.g.id === "everyday" ? "general advice." : "the closest match: " + on.g.n + ".") : "") : "You haven't logged a workout yet, so you get everyday advice for now. It switches once you start a program.") : "Stays on this one, even if you change programs.").trim() + " It changes the tips, and nudges your calories, protein and water.";
            $("preview").hidden = !r;
            if (r) { $("preview").innerHTML = "Your day would be " + (c.plain ? "" : "<strong>" + n0(r.k) + "</strong> calories and ") + "<strong>" + r.p + " g</strong> of protein."; }
        }
        $("nu-form").addEventListener("input", preview); $("nu-form").addEventListener("change", preview); preview();
        $("nu-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var raw = read(), c = F.clean(raw), err = $("nu-error");
            if (steps && !raw.job) { err.textContent = "Choose your steps a day, or describe your day instead."; return; }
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
    function weights() { var l = WK.readJSON("body:log"); return (Array.isArray(l) ? l : []).filter(function (e) { return e && e.w > 0 && e.t > 0; }); }
    // This week's average weight next to last week's. One morning can be off by a few pounds, an average much less.
    function weekWeight() {
        var t = Date.now(), avg = [0, 1].map(function (ago) {
            var l = weights().filter(function (e) { return e.t <= t - ago * 7 * 864e5 && e.t > t - (ago + 1) * 7 * 864e5; });
            return l.length > 1 ? Math.round(l.reduce(function (n, e) { return n + e.w; }, 0) / l.length * 10) / 10 : 0;
        }), d = Math.round((avg[0] - avg[1]) * 10) / 10;
        return !avg[0] ? "" : "Your average weight this week is " + avg[0] + " lb" + (!avg[1] ? "." : !d ? ", the same as last week." : ", " + (d > 0 ? "up " : "down ") + Math.abs(d) + " from last week.");
    }
    // ---------- what you really burn ----------
    var found = null;
    function renderBurn(p, t) {
        $("burn").hidden = p.plain; if (p.plain) { return; }
        var food = [], i, e, b, html, own = p.kcal || p.protein && p.carbs !== null && p.fat;
        for (i = 1; i <= 28; i++) { e = NU.dayAt(now.getTime() - i * 864e5); if (e.items.length) { food.push({ t: now.getTime() - i * 864e5, k: F.total(e.items).k }); } }
        b = found = F.burn(food, weights(), t.guess, Date.now());
        function note(x) { return '<p class="section-note">' + esc(x) + '</p>'; }
        function btn(act, text, plain) { return '<div class="day-actions"><button type="button" class="btn' + (plain ? " secondary" : "") + '" data-burn="' + act + '">' + text + '</button></div>'; }
        html = p.maint ? '<p class="burn-now"><strong>' + n0(p.maint) + '</strong> calories a day</p>' + note("Measured from your own food and weight" + (p.mAt ? " on " + new Date(p.mAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "") + ". Your targets are built on it. The formula's guess was " + n0(t.guess) + ".") : '<p class="burn-now"><strong>' + n0(t.guess) + '</strong> calories a day</p>' + note("That's a formula's guess, and it can be off by a few hundred. Your own food and weigh-ins give a better answer.");
        if (b.ready && b.odd) { html += note("Your logs point to " + n0(b.k) + ", which doesn't look right for someone your size. That usually means some food isn't getting logged."); }
        else if (b.ready && Math.abs(b.k - (p.maint || t.guess)) < 50) { html += note("Your latest logs agree with this."); }
        else if (b.ready) {
            html += '<p class="notice">' + esc((p.maint ? "Your latest logs say " : "Your logs say you burn about ") + n0(b.k) + ", give or take " + b.give + ". You ate about " + n0(b.ate) + " a day over " + b.days + " days, and your weight " + (Math.abs(b.pace) < 0.1 ? "held steady." : "went " + (b.pace > 0 ? "up" : "down") + " about " + Math.abs(b.pace) + " lb a week.")) + '</p>' + btn("use", "Use " + n0(b.k));
        } else {
            html += note(b.give ? "You've logged enough, but your weight is still jumping around too much to be sure. Keep going for another week." : "Log everything you eat most days, and weigh in 3 or more mornings a week, for at least 2 weeks. So far, in the last 4 weeks: " + b.days + (b.days === 1 ? " full day" : " full days") + " of food (you need " + F.NEED.days + ") and " + b.weighs + (b.weighs === 1 ? " weigh-in" : " weigh-ins") + " (you need " + F.NEED.weighs + ").");
        }
        if (own && (p.maint || b.ready && !b.odd)) { html += note("You've set your own numbers, so your targets won't change until you clear them in Change my targets."); }
        $("burn-body").innerHTML = html + (p.maint ? btn("drop", "Go back to the formula", true) : "");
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
        $("more").innerHTML = window.DIET_MORE.map(function (m) { return '<details class="own"><summary>' + esc(m[0]) + '</summary><ul class="nu-tips">' + m[1].map(function (x) { return '<li><strong>' + esc(x[0]) + '.</strong> ' + esc(x[1]) + '</li>'; }).join("") + '</ul><p class="section-note">' + esc(m[2]) + '</p></details>'; }).join("");
        $("around-title").textContent = g.big ? "Around your " + g.big.label.toLowerCase() + " workout" : "Around your workout";
        $("around").innerHTML = g.around.map(function (a) { return '<li><span class="row-main"><span class="row-sub">' + esc(a[0]) + '</span><span class="log-name">' + esc(a[1]) + '</span><span class="row-sub">' + esc(a[2]) + '</span></span></li>'; }).join("");
        $("tips").innerHTML = g.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("");
        var on = NU.match(), auto = p.guide === "auto", differs = !auto && on.p && on.p.id !== "own" && on.g.id !== g.id;
        $("guide-by").textContent = g.n + ". " + g.by + "." + (auto && on.p && on.near ? (g.id === "everyday" ? on.p.id === "own" ? "" : " You get this because " + on.p.n + " has no food advice of its own." : " It's the closest match for " + on.p.n + ".") : auto && on.p ? " It matches the program you're on." : differs ? " Your latest workout is from " + on.p.n + "." : "");
        $("guide-row").hidden = !differs;
        $("changed").querySelector("summary").textContent = g.why || "What's different from the book";
        $("changed").hidden = !g.changed.length;
        $("changed-list").innerHTML = g.changed.map(function (c) { return '<p><strong>' + esc(c[0]) + '.</strong> ' + esc(c[1]) + '</p>'; }).join("");
        renderBurn(p, t);
        // averages over the days you logged in the past week
        var days = [], i;
        for (i = 0; i < 7; i++) { var x = NU.dayAt(now.getTime() - i * 864e5); if (x.items.length) { days.push(F.total(x.items)); } }
        var scale = weekWeight();
        $("week").hidden = days.length < 2 && !scale; $("week-text").hidden = days.length < 2;
        $("week-weight").hidden = !scale; $("week-weight").textContent = scale;
        if (days.length > 1) {
            var avg = function (m) { return n0(days.reduce(function (a, b) { return a + b[m]; }, 0) / days.length); };
            $("week-text").textContent = "Over the " + days.length + " days you logged: " + (p.plain ? avg("p") + " g of protein a day." : avg("k") + " calories a day, with " + avg("p") + " g protein, " + avg("c") + " g carbs and " + avg("f") + " g fat.");
        }
    }
    $("guide-match").addEventListener("click", function () { var p = NU.profile(); if (p) { p.guide = "auto"; if (save("nu:profile", p)) { render(); } } });
    $("setup-btn").addEventListener("click", setup);
    $("edit-btn").addEventListener("click", setup);
    $("burn-body").addEventListener("click", function (e) {
        var b = e.target.closest("[data-burn]"), p = NU.profile(); if (!b || !p) { return; }
        if (b.getAttribute("data-burn") === "use" && found && found.ready && !found.odd) { p.maint = found.k; p.mAt = Date.now(); } else { delete p.maint; delete p.mAt; }
        if (save("nu:profile", p)) { render(); }
    });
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
