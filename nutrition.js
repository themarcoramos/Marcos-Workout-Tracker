/* Nutrition page: daily targets, food and water, and what to eat around a workout.
   Saved on this device under nu:* (see data.js). The math is in fuel.js, the foods in foods.js, the guides in diets.js. */
(function () {
    "use strict";
    var WK = window.WK, F = window.FUEL, L = window.LIFT, $ = function (id) { return document.getElementById(id); };
    var now = new Date(); now.setHours(12, 0, 0, 0);
    var shown = now.getTime(), today = F.key(shown);
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function n0(x) { return WK.commas(Math.round(x)); }
    function save(k, v) { var ok = v === null ? (WK.drop(k), true) : WK.put(k, JSON.stringify(v)); $("save-error").hidden = ok; return ok; }
    function profile() { return F.clean(WK.readJSON("nu:profile")); }
    function guide(id) { return window.DIETS.filter(function (d) { return d.id === id; })[0] || window.DIETS[0]; }
    function getDay() { return F.day(WK.readJSON(F.key(shown))); }
    function setDay(d) { save(F.key(shown), d.items.length || d.water || d.big !== null ? d : null); render(); }
    function weightNow() { var l = WK.readJSON("body:log"); l = (Array.isArray(l) ? l : []).filter(function (e) { return e && e.w > 0; }).sort(function (a, b) { return a.t - b.t; }).pop(); return l ? l.w : null; }
    function sheet(title, html, close) {
        var d = document.createElement("dialog");
        d.className = "sheet detail"; d.setAttribute("aria-labelledby", "nu-title");
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2 id="nu-title">' + esc(title) + '</h2><button type="button" class="mini-btn" data-close>' + (close || "Done") + '</button></div>' + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d); d.showModal(); d.scrollTop = 0;
        return d;
    }

    // ---------- your targets ----------
    function field(id, label, html) { return '<label class="nu-field" for="' + id + '"><span>' + label + '</span>' + html + '</label>'; }
    function setup() {
        var p = WK.readJSON("nu:profile") || {}, w = weightNow() || p.lb || "", h = p.inches || 0;
        var d = sheet("Your targets", '<form id="nu-form" novalidate><p class="sheet-sub">Used to estimate what you need. Only saved on this device.</p><div class="nu-grid">' +
            field("f-sex", "Sex, for the calorie formula", '<select class="in" id="f-sex"><option value="">Choose</option><option value="m">Male</option><option value="f">Female</option></select>') +
            field("f-age", "Age", '<input class="in" id="f-age" type="number" inputmode="numeric" min="18" max="110">') +
            '<div class="nu-field"><span id="h-label">Height</span><span class="nu-two" role="group" aria-labelledby="h-label"><input class="in" id="f-ft" type="number" inputmode="numeric" min="4" max="7" placeholder="ft" aria-label="Feet"><input class="in" id="f-in" type="number" inputmode="numeric" min="0" max="11" placeholder="in" aria-label="Inches"></span></div>' +
            field("f-lb", "Weight (lb)", '<input class="in" id="f-lb" type="number" inputmode="decimal" step="0.1">') + '</div>' +
            field("f-act", "How active you are", '<select class="in left" id="f-act">' + F.ACTIVITY.map(function (a) { return '<option value="' + a[0] + '">' + a[1] + ": " + a[2] + '</option>'; }).join("") + '</select>') +
            field("f-goal", "Goal", '<select class="in left" id="f-goal">' + Object.keys(F.GOALS).map(function (g) { return '<option value="' + g + '">' + F.GOALS[g][0] + '</option>'; }).join("") + '</select>') +
            field("f-guide", "Guide to follow", '<select class="in left" id="f-guide">' + window.DIETS.map(function (g) { return '<option value="' + g.id + '">' + esc(g.n) + '</option>'; }).join("") + '</select>') +
            '<label class="switch-row"><span class="row-main"><span>Protein and water only</span><span class="row-sub">Hides calories, carbs and fat</span></span><input type="checkbox" role="switch" id="f-plain"></label>' +
            '<details class="own"><summary>Set my own numbers</summary><div class="nu-grid pad">' + field("f-k", "Calories a day", '<input class="in" id="f-k" type="number" inputmode="numeric" placeholder="auto">') + field("f-p", "Protein (g)", '<input class="in" id="f-p" type="number" inputmode="numeric" placeholder="auto">') + '</div></details>' +
            '<p class="form-error" id="nu-error" role="alert"></p><div class="day-actions"><button type="submit" class="btn">Save</button></div>' +
            '<p class="section-note">These are estimates for healthy adults. If you\'re pregnant, or have kidney disease, diabetes, a history of an eating disorder or any condition that affects what you eat, get your targets from a doctor or dietitian.</p></form>', "Cancel");
        var v = { "f-sex": p.sex || "", "f-age": p.age || "", "f-ft": h ? Math.floor(h / 12) : "", "f-in": h ? h % 12 : "", "f-lb": w, "f-act": p.act || 1.55, "f-goal": p.goal || "maintain", "f-guide": guide(p.guide).id, "f-k": p.kcal || "", "f-p": p.protein || "" };
        Object.keys(v).forEach(function (k) { $(k).value = v[k]; });
        $("f-plain").checked = !!p.plain;
        $("nu-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var ft = parseFloat($("f-ft").value), raw = {
                sex: $("f-sex").value, age: $("f-age").value, inches: ft * 12 + (parseFloat($("f-in").value) || 0), lb: $("f-lb").value, act: $("f-act").value, goal: $("f-goal").value,
                guide: $("f-guide").value, plain: $("f-plain").checked, kcal: $("f-k").value, protein: $("f-p").value
            }, c = F.clean(raw), err = $("nu-error");
            if (!c) { err.textContent = "Fill in your sex, age, height and weight."; return; }
            if (raw.kcal && !c.kcal) { err.textContent = "Enter calories between 800 and 8,000, or leave it blank."; return; }
            if (raw.protein && !c.protein) { err.textContent = "Enter protein between 30 and 400 g, or leave it blank."; return; }
            var t = F.targets(c, guide(c.guide));
            if (!t.ok) { err.textContent = t.why; return; }
            if (save("nu:profile", c)) { d.close(); render(); }
        });
    }

    // ---------- foods ----------
    function mine() { var x = WK.readJSON("nu:foods"); return (Array.isArray(x) ? x : []).filter(function (f) { return f && typeof f.n === "string" && typeof f.id === "string"; }).map(function (f) { var i = F.day({ items: [f] }).items[0]; i.id = f.id; i.g = "Mine"; return i; }); }
    function recent() {   // what you've logged most in the past two weeks
        var count = {};
        for (var i = 0; i < 14; i++) { F.day(WK.readJSON(F.key(now.getTime() - i * 864e5))).items.forEach(function (f) { var c = count[f.n] = count[f.n] || { f: f, n: 0 }; c.n++; }); }
        return Object.keys(count).map(function (k) { return count[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 12).map(function (c) { return c.f; });
    }
    function macros(f, plain) { return plain ? Math.round(f.p) + " g protein" : n0(f.k) + " cal · " + Math.round(f.p) + "P " + Math.round(f.c) + "C " + Math.round(f.f) + "F"; }
    function openFoods() {
        var p = profile(), often = recent(), tab = often.length ? "Recent" : "Protein", added = 0;
        var d = sheet("Add food", '<input type="search" class="picker-search" id="food-q" placeholder="Search foods" autocomplete="off" aria-label="Search foods"><div class="chip-row scroll" id="food-tabs" role="group" aria-label="Food group"></div>' +
            '<p class="sr-only" role="status" id="food-status"></p><ul class="log-list foods" id="food-list"></ul>' +
            '<details class="own"><summary>Add your own food</summary><form id="food-form" novalidate><input name="n" maxlength="60" placeholder="Name" aria-label="Name" autocomplete="off"><input name="s" maxlength="40" placeholder="Serving, like 1 bar" aria-label="Serving" autocomplete="off"><div class="nu-grid">' +
            [["k", "Calories"], ["p", "Protein (g)"], ["c", "Carbs (g)"], ["f", "Fat (g)"]].map(function (x) { return '<input name="' + x[0] + '" type="number" inputmode="decimal" min="0" step="any" placeholder="' + x[1] + '" aria-label="' + x[1] + '">'; }).join("") +
            '</div><p class="form-error" role="alert"></p><button type="submit" class="btn">Save and add</button></form></details><p class="section-note">USDA figures for the serving shown. Brands vary, so go by the label when there is one.</p>');
        d.classList.add("tall");
        var list = [];
        function draw() {
            var q = $("food-q").value.trim().toLowerCase().split(/\s+/).filter(Boolean), own = mine(), tabs = (often.length ? ["Recent"] : []).concat(window.FOOD_GROUPS, own.length ? ["Mine"] : []);
            if (tabs.indexOf(tab) < 0) { tab = tabs[0]; }
            $("food-tabs").innerHTML = tabs.map(function (t) { return '<button type="button" class="pick-chip" data-tab="' + esc(t) + '" aria-pressed="' + (t === tab && !q.length) + '">' + esc(t) + '</button>'; }).join("");
            list = q.length ? own.concat(window.FOODS).filter(function (f) { return q.every(function (w) { return f.n.toLowerCase().indexOf(w) >= 0; }); }) : tab === "Recent" ? often : tab === "Mine" ? own : window.FOODS.filter(function (f) { return f.g === tab; });
            $("food-list").innerHTML = list.map(function (f, i) {
                return '<li><button type="button" class="food-add" data-i="' + i + '"><span class="row-main"><span class="log-name">' + esc(f.n) + '</span><span class="row-sub">' + esc((f.s ? f.s + " · " : "") + macros(f, p.plain)) + '</span></span><span class="picker-add">+ Add</span></button>' +
                    (f.g === "Mine" ? '<button type="button" class="picker-del" data-del="' + esc(f.id) + '" aria-label="Delete ' + esc(f.n) + '">Delete</button>' : "") + '</li>';
            }).join("") || '<li><span class="row-sub">No foods match. Add your own below.</span></li>';
        }
        function add(f) {
            var day = getDay(), same = day.items.filter(function (i) { return i.n === f.n && i.k === f.k && i.s === (f.s || ""); })[0];
            if (same) { same.q += 1; } else { day.items.push({ n: f.n, s: f.s || "", k: f.k, p: f.p, c: f.c, f: f.f, q: 1 }); }
            setDay(day); added++;
            $("food-status").textContent = "Added " + f.n;
            d.querySelector("#nu-title").textContent = added + (added === 1 ? " serving" : " servings") + " added";
        }
        d.addEventListener("click", function (e) {
            var t = e.target.closest("[data-tab]"), a = e.target.closest("[data-i]"), x = e.target.closest("[data-del]");
            if (t) { tab = t.getAttribute("data-tab"); $("food-q").value = ""; draw(); }
            if (a) { add(list[+a.getAttribute("data-i")]); var s = a.querySelector(".picker-add"); s.textContent = "Added"; setTimeout(function () { s.textContent = "+ Add"; }, 900); }
            if (x) { save("nu:foods", mine().filter(function (f) { return f.id !== x.getAttribute("data-del"); })); draw(); }
        });
        $("food-q").addEventListener("input", draw);
        $("food-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var f = e.target.elements, err = e.target.querySelector(".form-error"), name = f.n.value.trim(), val = function (k) { return Math.max(0, parseFloat(f[k].value) || 0); };
            if (name.length < 2) { err.textContent = "Give it a name."; return; }
            var it = { n: name, s: f.s.value.trim(), k: val("k") || Math.round(val("p") * 4 + val("c") * 4 + val("f") * 9), p: val("p"), c: val("c"), f: val("f") };
            if (!it.k) { err.textContent = "Add the calories, or the protein, carbs and fat."; return; }
            it = F.day({ items: [it] }).items[0]; delete it.q; it.id = "f" + Date.now().toString(36);
            var own = mine(); own.push(it);
            if (!save("nu:foods", own)) { err.textContent = "Your browser isn't letting this page save."; return; }
            add(it); e.target.reset(); err.textContent = ""; e.target.closest("details").open = false; tab = "Mine"; draw();
        });
        draw();
    }

    // ---------- the day ----------
    function trained(g) {   // did a workout that day hit the muscles this guide feeds?
        var want = F.key(shown);
        return !!g.big && WK.workouts().some(function (r) { return F.key(r.t) === want && r.s.some(function (s) { return g.big.groups.indexOf(L.info(s.x).g) >= 0; }); });
    }
    function bar(name, have, goal, unit) {
        var left = goal - have, say = Math.abs(left) < 0.5 ? "Done" : left > 0 ? n0(left) + unit + " to go" : n0(-left) + unit + " over";
        return '<li><span class="nu-top"><span>' + name + '</span><span><strong>' + n0(have) + '</strong> of ' + n0(goal) + unit + '</span></span><span class="nu-track"><span style="width:' + Math.min(100, goal ? have / goal * 100 : 0).toFixed(1) + '%"></span></span><small>' + say + '</small></li>';
    }
    function render() {
        var p = profile(), t = p && F.targets(p, guide(p.guide)), k = F.key(shown);
        $("setup").hidden = !!(t && t.ok); $("main").hidden = !(t && t.ok);
        if (!t || !t.ok) { return; }
        var g = guide(p.guide), day = getDay(), auto = trained(g), big = !!g.big && (day.big === null ? auto : day.big), goal = big ? t.big : t.rest, sum = F.total(day.items);
        $("day-title").textContent = k === today ? "Today" : new Date(shown).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
        $("day-next").disabled = k === today;
        $("day-type").hidden = !g.big;
        if (g.big) { $("day-type").innerHTML = [["0", "Regular day"], ["1", g.big.label + (p.plain ? "" : " (+" + Math.round(g.big.boost * 100) + "%)")]].map(function (x) { return '<button type="button" class="pick-chip" data-big="' + x[0] + '" aria-pressed="' + ((x[0] === "1") === big) + '">' + x[1] + '</button>'; }).join(""); }
        $("day-auto").textContent = g.big && day.big === null && auto ? "Set from the workout you logged." : "";
        $("goals").innerHTML = (p.plain ? "" : bar("Calories", sum.k, goal.k, "")) + bar("Protein", sum.p, goal.p, " g") + (p.plain ? "" : bar("Carbs", sum.c, goal.c, " g") + bar("Fat", sum.f, goal.f, " g"));
        $("water").innerHTML = bar("Water", day.water, t.water, " oz");
        $("items").hidden = !day.items.length;
        $("items").innerHTML = day.items.map(function (i, x) {
            return '<li><span class="row-main"><span class="log-name">' + esc(i.n) + '</span><span class="row-sub">' + esc(WK.commas(i.q) + (i.s ? " × " + i.s : i.q === 1 ? " serving" : " servings")) + '<br>' + esc(macros({ k: i.k * i.q, p: i.p * i.q, c: i.c * i.q, f: i.f * i.q }, p.plain)) + '</span></span>' +
                '<span class="nu-qty"><button type="button" data-q="-0.5" data-x="' + x + '" aria-label="' + (i.q <= 0.5 ? "Remove " : "Half a serving less of ") + esc(i.n) + '">−</button><button type="button" data-q="0.5" data-x="' + x + '" aria-label="Half a serving more of ' + esc(i.n) + '">+</button></span></li>';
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
        for (i = 0; i < 7; i++) { var x = F.day(WK.readJSON(F.key(now.getTime() - i * 864e5))); if (x.items.length) { days.push(F.total(x.items)); } }
        $("week").hidden = days.length < 2;
        if (days.length > 1) {
            var avg = function (m) { return days.reduce(function (a, b) { return a + b[m]; }, 0) / days.length; };
            $("week-text").textContent = "Over the " + days.length + " days you logged: " + (p.plain ? "" : n0(avg("k")) + " calories and ") + n0(avg("p")) + " g of protein a day.";
        }
    }
    $("setup-btn").addEventListener("click", setup);
    $("edit-btn").addEventListener("click", setup);
    $("add-food").addEventListener("click", openFoods);
    $("day-prev").addEventListener("click", function () { shown -= 864e5; render(); });
    $("day-next").addEventListener("click", function () { shown = Math.min(now.getTime(), shown + 864e5); render(); });
    $("day-type").addEventListener("click", function (e) { var b = e.target.closest("[data-big]"); if (b) { var d = getDay(); d.big = b.getAttribute("data-big") === "1"; setDay(d); } });
    $("water-btns").addEventListener("click", function (e) { var b = e.target.closest("[data-oz]"); if (b) { var d = getDay(); d.water = Math.max(0, Math.min(640, d.water + +b.getAttribute("data-oz"))); setDay(d); } });
    $("items").addEventListener("click", function (e) {
        var b = e.target.closest("[data-q]"); if (!b) { return; }
        var d = getDay(), i = d.items[+b.getAttribute("data-x")]; if (!i) { return; }
        i.q = Math.round((i.q + +b.getAttribute("data-q")) * 2) / 2;
        if (i.q <= 0) { d.items.splice(+b.getAttribute("data-x"), 1); }
        setDay(d);
    });
    render();
    window.addEventListener("pageshow", function (e) { if (e.persisted) { location.reload(); } });
})();
