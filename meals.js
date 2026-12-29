/* Meal plan page: plans days that fit your targets, lets you change them, and adds up the groceries.
   The choosing and the math are in planner.js. Saved under nu:plan:*, nu:eat and nu:shop (see data.js). */
(function () {
    "use strict";
    var WK = window.WK, F = window.FUEL, NU = window.NU, P = window.PLANNER, $ = NU.$, esc = NU.esc, DAY = 864e5;
    var now = new Date(); now.setHours(12, 0, 0, 0);
    var first = now.getTime(), shown = first;
    function at(i) { var d = new Date(first); d.setDate(d.getDate() + i); return d.getTime(); }   // safe when the clocks change
    var WEEK = [0, 1, 2, 3, 4, 5, 6].map(at);

    // ---------- how you like to eat ----------
    function eat() {
        var x = WK.readJSON("nu:eat"), ok = x && typeof x === "object";
        return { meals: ok && P.DAYS[x.meals] ? +x.meals : 4, skip: ok && Array.isArray(x.skip) ? x.skip.filter(function (t) { return P.TAGS.some(function (g) { return g[0] === t; }); }) : [], foods: ok && Array.isArray(x.foods) ? x.foods.filter(function (i) { return !!P.info(i); }) : [] };
    }
    function describe(e) {
        var out = e.skip.map(function (t) { return P.TAGS.filter(function (g) { return g[0] === t; })[0][1].toLowerCase(); });
        window.FOODS.forEach(function (f) { if (e.foods.indexOf(f.id) >= 0) { out.push(f.n.replace(/, .*$/, "").toLowerCase()); } });
        return out.length ? "Skipping " + (out.length > 5 ? out.slice(0, 4).join(", ") + " and " + (out.length - 4) + " more" : out.join(", ")) : "No foods skipped";
    }
    function askEat() {
        var e = eat(), PRESET = { Vegetarian: ["meat", "pork", "fish", "shellfish"], Vegan: ["meat", "pork", "fish", "shellfish", "dairy", "eggs"] };
        var d = NU.sheet("How you eat", '<h3>Meals a day</h3><div class="chip-row" role="group" aria-label="Meals a day">' + [3, 4, 5, 6].map(function (n) { return '<button type="button" class="pick-chip" data-n="' + n + '">' + n + '</button>'; }).join("") + '</div>' +
            '<h3>Leave out</h3><div class="chip-row" role="group" aria-label="Leave out">' + P.TAGS.map(function (t) { return '<button type="button" class="pick-chip" data-tag="' + t[0] + '">' + t[1] + '</button>'; }).join("") + '</div>' +
            '<div class="chip-row" role="group" aria-label="Shortcuts">' + Object.keys(PRESET).map(function (k) { return '<button type="button" class="pick-chip" data-preset="' + k + '">' + k + '</button>'; }).join("") + '</div>' +
            '<details class="own"><summary>Leave out single foods</summary><p class="section-note pad-note">Untick anything you don\'t want in your plan.</p><ul class="log-list shop picks">' + window.FOODS.filter(function (f) { return P.info(f.id); }).map(function (f) { return '<li><label class="shop-row"><span>' + esc(f.n) + '</span><input type="checkbox" data-food="' + f.id + '"></label></li>'; }).join("") + '</ul></details>' +
            '<p class="notice" id="eat-warn" hidden></p><div class="day-actions"><button type="button" class="btn" id="eat-ok">Save</button></div><p class="section-note">Meals you\'ve already planned stay as they are until you plan again.</p>', "Cancel");
        function draw() {
            d.querySelectorAll("[data-n]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-n") === e.meals)); });
            d.querySelectorAll("[data-tag]").forEach(function (b) { b.setAttribute("aria-pressed", String(e.skip.indexOf(b.getAttribute("data-tag")) >= 0)); });
            d.querySelectorAll("[data-food]").forEach(function (b) { var f = b.getAttribute("data-food"), tags = P.info(f)[1].split(" "); b.disabled = tags.some(function (t) { return t && e.skip.indexOf(t) >= 0; }); b.checked = !b.disabled && e.foods.indexOf(f) < 0; });
            var left = window.FOODS.filter(function (f) { return P.allowed(f, e) && /[PQBS]/.test(P.info(f.id)[0]); }).length;
            $("eat-warn").hidden = left >= 3;
            $("eat-warn").textContent = left ? "That leaves only " + left + " protein food" + (left === 1 ? "" : "s") + ", so plans will repeat and may miss your protein." : "That leaves no protein foods, so there's nothing to plan with.";
            $("eat-ok").disabled = !left;
        }
        d.addEventListener("click", function (ev) {
            var n = ev.target.closest("[data-n]"), t = ev.target.closest("[data-tag]"), p = ev.target.closest("[data-preset]"), i;
            if (n) { e.meals = +n.getAttribute("data-n"); }
            if (t) { t = t.getAttribute("data-tag"); i = e.skip.indexOf(t); if (i < 0) { e.skip.push(t); if (t === "meat" && e.skip.indexOf("pork") < 0) { e.skip.push("pork"); } } else { e.skip.splice(i, 1); } }
            if (p) { e.skip = PRESET[p.getAttribute("data-preset")].concat(e.skip.filter(function (x) { return PRESET.Vegan.indexOf(x) < 0; })); }
            if (n || t || p) { draw(); }
        });
        d.addEventListener("change", function (ev) { var f = ev.target.getAttribute("data-food"); if (f) { e.foods = e.foods.filter(function (x) { return x !== f; }).concat(ev.target.checked ? [] : [f]); draw(); } });
        $("eat-ok").addEventListener("click", function () { NU.save("nu:eat", e); d.close(); render(); });
        draw();
    }

    // ---------- planning ----------
    function clone(x) { return JSON.parse(JSON.stringify(x)); }
    function minus(a, b) { return { k: Math.max(0, a.k - b.k), p: Math.max(0, a.p - b.p), c: Math.max(0, a.c - b.c), f: Math.max(0, a.f - b.f) }; }
    // What's still to plan for a day: all of it, or for today, what you haven't eaten and the meals still to come.
    function need(t) {
        var g = NU.goalFor(t).goal, kinds = null, eaten = F.total(NU.dayAt(t).items);
        if (t === first) {
            var h = new Date().getHours(), all = P.DAYS[eat().meals], late = { b: 11, m: 12, l: 15, s: 18, d: 21.5, e: 24 };
            if (eaten.k > 0) { g = minus(g, eaten); }
            var had = NU.dayAt(t).items.map(function (i) { return i.m; });
            kinds = all.split("").filter(function (k) { return h < late[k] && !("bld".indexOf(k) >= 0 && had.indexOf(k) >= 0); }).join("");
            if (!kinds) { kinds = "e"; }
            // Skipped meals don't get piled onto the ones left: plan the usual share for the meals still to come.
            if (kinds !== all && !eaten.k) { var w = function (s) { return s.split("").reduce(function (n, k) { return n + P.KINDS[k][2]; }, 0); }, part = w(kinds) / w(all); g = { k: g.k * part, p: g.p * part, c: g.c * part, f: g.f * part }; }
        }
        return { goal: g, kinds: kinds };
    }
    function near(t) {   // foods in the days either side, so they don't repeat
        var out = [];
        WEEK.forEach(function (x) { if (x !== t && Math.abs(x - t) < 1.5 * DAY) { P.all(NU.planAt(x).meals).forEach(function (i) { if ("PQBS".indexOf(i.r) >= 0 || "CD".indexOf(i.r) >= 0) { out.push(i.id); } }); } });
        return out;
    }
    function make(t, seed) {
        var n = need(t);
        if (n.goal.k < 150) { return false; }
        var kept = NU.planAt(t).meals.filter(function (m) { return m.done; });
        return NU.putPlan(t, { meals: kept.concat(P.day(n.goal, eat(), window.FOODS, seed, near(t), n.kinds)) });
    }
    function fresh() { return Math.floor(Math.random() * 1e6); }
    function planWeek() { WEEK.forEach(function (t) { NU.putPlan(t, null); }); WEEK.forEach(function (t) { make(t, fresh()); }); NU.save("nu:shop", null); render(); }
    function change(fn) { var p = NU.planAt(shown); if (fn(p) === false) { return; } p.meals = p.meals.filter(function (m) { return m.items.length; }); NU.putPlan(shown, p); render(); }
    function refit(p) {   // after you add or change something, work the rest of the day around it
        var open = p.meals.filter(function (m) { return !m.done; }), g = NU.goalFor(shown).goal, eaten = shown === first ? F.total(NU.dayAt(shown).items) : null;
        if (shown === first && !(eaten && eaten.k) && P.all(open).length) { g = need(shown).goal; } else if (eaten) { g = minus(g, eaten); }
        P.balance(open, g);
    }

    // ---------- groceries ----------
    var BUY = {   // cooked weights and cups turned into what you buy
        raw: ["05064", "05098", "05711", "05666", "23560", "23563", "10061", "13454", "23654", "15209", "15192", "15037", "15262", "15271"],
        dry: { "20045": [1 / 3, "cup dry"], "20037": [1 / 3, "cup dry"], "20137": [1 / 3, "cup dry"], "20125": [2, "oz dry"] }, can: { "16015": 1, "16057": 1 }
    };
    function groceries() {
        var by = {};
        WEEK.forEach(function (t) { NU.planAt(t).meals.forEach(function (m) { if (!m.done) { m.items.forEach(function (i) { var k = i.id + "|" + i.n + "|" + i.s, x = by[k] = by[k] || { key: i.n + "|" + i.s, id: i.id, n: i.n, s: i.s, q: 0 }; x.q += i.q; }); } }); });
        var group = {}; window.FOODS.forEach(function (f) { group[f.id] = f.g; });
        return Object.keys(by).map(function (k) {
            var x = by[k], d = BUY.dry[x.id], q = Math.round(x.q * 100) / 100, words = NU.amount(x.s, q);
            x.g = group[x.id] || "Other";
            x.n = x.n.replace(/, (?:raw|baked|dry)$/, "");
            if (BUY.raw.indexOf(x.id) >= 0) { x.n = x.n.replace(/, cooked$/, ""); words = "about " + NU.nice(Math.max(0.25, Math.ceil(q * 4 / 0.75 / 16 * 4) / 4)) + " lb raw"; }
            else if (d) { x.n = x.n.replace(/, cooked$/, ""); var dry = Math.ceil(q * d[0] * 4) / 4; words = "about " + NU.nice(dry) + " " + (d[1] === "cup dry" ? (dry > 1 ? "cups dry" : "cup dry") : d[1]); }
            else if (BUY.can[x.id]) { x.n = x.n.replace(/, cooked$/, ""); var cans = Math.ceil(q / 3); words = cans + (cans === 1 ? " can" : " cans") + " (15 oz)"; }
            else { x.n = x.n.replace(/, cooked$/, ""); if (/, cooked$/.test(k.split("|")[1])) { words += " cooked"; } }
            x.words = words; return x;
        }).sort(function (a, b) { return a.n.localeCompare(b.n); });
    }
    function ticks() { var x = WK.readJSON("nu:shop"); return x && typeof x === "object" ? x : {}; }
    function renderShop() {
        var list = groceries(), done = ticks(), days = WEEK.filter(function (t) { return NU.planAt(t).meals.some(function (m) { return !m.done && m.items.length; }); }).length;
        $("shop").hidden = !list.length; if (!list.length) { return; }
        $("shop-note").textContent = "For the " + (days === 1 ? "1 day" : days + " days") + " planned from today. Amounts are what to buy, rounded up a little.";
        $("shop-list").innerHTML = window.FOOD_GROUPS.concat(["Other"]).map(function (g) {
            var l = list.filter(function (x) { return x.g === g; });
            return l.length ? '<h3 class="shop-head">' + esc(g) + '</h3><ul class="log-list shop">' + l.map(function (x) {
                return '<li><label class="shop-row"><span class="row-main"><span class="log-name">' + esc(x.n) + '</span><span class="row-sub">' + esc(x.words) + '</span></span><input type="checkbox" data-shop="' + esc(x.key) + '"' + (done[x.key] ? " checked" : "") + '></label></li>';
            }).join("") + '</ul>' : "";
        }).join("");
    }
    function share() {
        var text = window.FOOD_GROUPS.concat(["Other"]).map(function (g) { var l = groceries().filter(function (x) { return x.g === g && !ticks()[x.key]; }); return l.length ? g.toUpperCase() + "\n" + l.map(function (x) { return "- " + x.n + ": " + x.words; }).join("\n") : ""; }).filter(Boolean).join("\n\n");
        if (!text) { $("shop-say").textContent = "Everything is ticked off."; return; }
        function copy() { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { $("shop-say").textContent = "Copied. Paste it into Notes or a message."; }, function () { $("shop-say").textContent = "Couldn't share or copy the list on this device."; }); }
        if (navigator.share) { navigator.share({ title: "Groceries", text: text }).catch(function (e) { if (!e || e.name !== "AbortError") { copy(); } }); } else { copy(); }
    }

    // ---------- page ----------
    function render() {
        var G = NU.goalFor(shown);
        $("setup").hidden = !!G; $("main").hidden = !G;
        if (!G) { return; }
        var e = eat(), plan = NU.planAt(shown), any = WEEK.some(function (t) { return NU.planAt(t).meals.length; }), p = G.p, is0 = shown === first;
        $("eat-main").textContent = e.meals + " meals a day"; $("eat-sub").textContent = describe(e);
        $("week-btn").textContent = any ? "Plan a new week" : "Plan my week"; $("week-btn").className = "btn" + (any ? " secondary" : "");
        $("plan-days").innerHTML = WEEK.map(function (t, i) { return '<button type="button" class="pick-chip" data-day="' + i + '" aria-pressed="' + (t === shown) + '">' + (i === 0 ? "Today" : new Date(t).toLocaleDateString(undefined, { weekday: "short" }) + " " + new Date(t).getDate()) + '</button>'; }).join("");
        $("day-title").textContent = is0 ? "Today" : new Date(shown).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
        $("day-type").hidden = !G.g.big;
        if (G.g.big) { $("day-type").innerHTML = [["0", "Regular day"], ["1", G.g.big.label]].map(function (x) { return '<button type="button" class="pick-chip" data-big="' + x[0] + '" aria-pressed="' + ((x[0] === "1") === G.big) + '">' + esc(x[1]) + '</button>'; }).join(""); }
        var eaten = is0 ? F.total(NU.dayAt(shown).items) : { k: 0, p: 0, c: 0, f: 0 }, todo = P.sum(P.all(plan.meals.filter(function (m) { return !m.done; }))), sum = { k: eaten.k + todo.k, p: eaten.p + todo.p, c: eaten.c + todo.c, f: eaten.f + todo.f };
        var has = plan.meals.length > 0, part = is0 && !eaten.k && has && plan.meals.length < e.meals, off = has && !part ? P.short(sum, G.goal) : "";
        $("day-note").textContent = !has ? "Nothing planned yet." : part ? "Covers the meals left today." : off ? "This day is " + off.replace(/^(\d+ g)/, "$1") + ". Try different meals, or add something." : is0 && eaten.k ? "Counts what you've already eaten today." : "";
        $("goals").hidden = !has;
        $("goals").innerHTML = (p.plain ? [["Protein", "p", " g"]] : [["Calories", "k", ""], ["Protein", "p", " g"], ["Carbs", "c", " g"], ["Fat", "f", " g"]]).map(function (r) { return NU.bar(r[0], sum[r[1]], G.goal[r[1]], r[2]); }).join("");
        $("meals").innerHTML = plan.meals.map(function (m, x) {
            return '<div class="meal-head"><h3>' + esc(m.n) + '</h3><span>' + (m.done ? "Eaten" : esc(NU.macros(F.total(m.items), p.plain))) + '</span></div><ul class="log-list' + (m.done ? " is-eaten" : "") + '">' + m.items.map(function (i, y) {
                return '<li><span class="row-main"><span class="log-name">' + esc(i.n) + '</span><span class="row-sub">' + esc(NU.amount(i.s, i.q)) + '<br>' + esc(NU.macros(NU.times(i, i.q), p.plain)) + '</span></span>' + (m.done ? "" :
                    '<span class="nu-qty">' + (i.r && P.info(i.id) ? '<button type="button" class="swap-food" data-swap="' + x + "," + y + '" aria-label="Swap ' + esc(i.n) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13l-3.500-3.500M20 15H7l3.500 3.500"/></svg></button>' : "") +
                    '<button type="button" data-less="' + x + "," + y + '" aria-label="Less ' + esc(i.n) + '">−</button><button type="button" data-more="' + x + "," + y + '" aria-label="More ' + esc(i.n) + '">+</button></span>') + '</li>';
            }).join("") + '</ul>' + (m.done ? "" : '<div class="meal-foot"><button type="button" class="text-btn" data-add="' + x + '">+ Add food</button>' + (is0 ? '<button type="button" class="text-btn" data-ate="' + x + '">Ate it</button>' : "") + '</div>');
        }).join("");
        $("day-btns").innerHTML = '<button type="button" class="btn' + (has ? " secondary" : "") + '" data-do="new">' + (has ? "Try different meals" : is0 ? "Plan today" : "Plan this day") + '</button>' + (has ? '<button type="button" class="btn secondary" data-do="copy">Repeat this day all week</button><button type="button" class="btn plain-red" data-do="clear">Clear this day</button>' : "");
        renderShop();
    }
    function say(text) { $("day-note").textContent = text; }
    $("eat-btn").addEventListener("click", askEat);
    $("week-btn").addEventListener("click", function () {
        if (!WEEK.some(function (t) { return NU.planAt(t).meals.length; })) { planWeek(); return; }
        var d = NU.sheet("Plan a new week?", '<p class="sheet-sub">This replaces the meals planned for the next 7 days and clears the ticks on your grocery list.</p><div class="day-actions"><button type="button" class="btn" id="week-yes">Plan a new week</button></div>', "Cancel");
        $("week-yes").addEventListener("click", function () { d.close(); planWeek(); });
    });
    $("plan-days").addEventListener("click", function (e) { var b = e.target.closest("[data-day]"); if (b) { shown = WEEK[+b.getAttribute("data-day")]; render(); } });
    $("day-type").addEventListener("click", function (e) {
        var b = e.target.closest("[data-big]"); if (!b) { return; }
        var d = NU.dayAt(shown); d.big = b.getAttribute("data-big") === "1"; NU.putDay(shown, d);
        change(function (p) { refit(p); });
    });
    $("day-btns").addEventListener("click", function (e) {
        var b = e.target.closest("[data-do]"); if (!b) { return; }
        var what = b.getAttribute("data-do");
        if (what === "clear") { NU.putPlan(shown, null); render(); }
        if (what === "new") { var ok = make(shown, fresh()); render(); if (!ok) { say("You've already eaten about all of today's target, so there's nothing to plan."); } }
        if (what === "copy") {
            var from = NU.planAt(shown).meals;
            WEEK.forEach(function (t) { if (t !== shown && t >= first) { var c = clone(from); c.forEach(function (m) { m.done = false; }); if (t !== first || !NU.dayAt(t).items.length) { NU.putPlan(t, { meals: c }); } } });
            NU.save("nu:shop", null); render(); say("Copied to the rest of the week.");
        }
    });
    $("meals").addEventListener("click", function (e) {
        var s = e.target.closest("[data-swap]"), l = e.target.closest("[data-less]"), m = e.target.closest("[data-more]"), a = e.target.closest("[data-add]"), t = e.target.closest("[data-ate]"), xy;
        if (s) { xy = s.getAttribute("data-swap").split(","); change(function (p) { if (!P.swap(p.meals, +xy[0], +xy[1], eat(), window.FOODS)) { say("Nothing else fits there with the foods you've left in."); return false; } }); }
        if (l || m) {
            xy = (l || m).getAttribute(l ? "data-less" : "data-more").split(",");
            change(function (p) { var i = p.meals[+xy[0]].items[+xy[1]], x = P.info(i.id), by = x && x[3] ? 1 : 0.5; i.q = Math.round((i.q + (l ? -by : by)) * 100) / 100; i.pin = true; if (i.q <= 0) { p.meals[+xy[0]].items.splice(+xy[1], 1); } });
        }
        if (a) {
            var at0 = +a.getAttribute("data-add"), when = shown;
            NU.picker({ title: "Add to " + NU.planAt(shown).meals[at0].n.toLowerCase(), t: shown, m: null, left: false, once: true, plain: NU.profile().plain, add: function (f, q) {
                if (shown !== when) { return; }
                change(function (p) { p.meals[at0].items.push({ id: P.info(f.id) ? f.id : "", n: f.n, s: f.s || "", k: f.k, p: f.p, c: f.c, f: f.f, q: q, r: "", pin: true }); refit(p); });
                say("Added " + f.n + ", and adjusted the rest to fit.");
            } });
        }
        if (t) { change(function (p) { var x = p.meals[+t.getAttribute("data-ate")]; x.items.forEach(function (i) { NU.log(shown, i, i.q, x.m); }); x.done = true; }); }
    });
    $("shop-list").addEventListener("change", function (e) { var k = e.target.getAttribute("data-shop"); if (k) { var x = ticks(); if (e.target.checked) { x[k] = 1; } else { delete x[k]; } NU.save("nu:shop", x); } });
    $("shop-share").addEventListener("click", share);
    // plans older than a month aren't shown anywhere, so clear them out
    try { Object.keys(localStorage).forEach(function (k) { var m = /^nu:plan:(\d{4})-(\d\d)-(\d\d)$/.exec(k); if (m && first - new Date(+m[1], m[2] - 1, +m[3]).getTime() > 31 * DAY) { WK.drop(k); } }); } catch (e) { /* ignore */ }
    render();
    window.addEventListener("pageshow", function (e) { if (e.persisted) { location.reload(); } });
})();
