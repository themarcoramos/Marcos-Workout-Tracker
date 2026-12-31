/* Shared by the Nutrition and Meal plan pages: your targets, the food picker, portions, saved meals and food lookups.
   Barcode and packaged food lookups ask Open Food Facts (openfoodfacts.org, free, open data under the ODbL).
   Only the barcode number or the words you search for are sent. */
(function () {
    "use strict";
    var WK = window.WK, F = window.FUEL, $ = function (id) { return document.getElementById(id); };
    var MEALS = [["b", "Breakfast"], ["l", "Lunch"], ["d", "Dinner"], ["s", "Snacks"]], OZ = 28.3495, FLOZ = 29.5735;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function n0(x) { return WK.commas(Math.round(x)); }
    function save(k, v) { var ok = v === null ? (WK.drop(k), true) : WK.put(k, JSON.stringify(v)), box = $("save-error"); if (box) { box.hidden = ok; } return ok; }
    function profile() { return F.clean(WK.readJSON("nu:profile")); }
    // ---------- which food advice you follow ----------
    // The program behind a workout page: { id, n }. "extra" ones go alongside another program, so they don't count as the one you're on.
    function programOf(page, label) {
        var m = /^plan-day\.html\?p=([a-z0-9]+)/.exec(page), n = String(label || "").replace(/, Week \d.*$/, "");
        if (m) { return { id: m[1], n: n || "your program", extra: m[1] === "cbumchest" }; }
        return /day\d-[a-z]+\.html/.test(page) ? { id: "ppl", n: "Ultimate PPL" } : /^card/.test(page) ? { id: "card", n: "the C.A.R.D. Workout", extra: true } : { id: "own", n: "your own workouts", extra: true };
    }
    // The program you last ticked a set in, like the home page. After a one-off, it's the last full program from the past 4 weeks.
    function current() {
        var d = WK.readJSON("lastDay"), last = d && typeof d.href === "string" && d.href ? programOf(d.href, d.label) : null;
        if (last && !last.extra) { return last; }
        var full = WK.workouts().filter(function (r) { return r.t > Date.now() - 28 * 864e5; }).map(function (r) { return programOf(r.p || r.id, r.l); }).filter(function (p) { return !p.extra; });
        return full.pop() || last;
    }
    function byId(id) { return window.DIETS.filter(function (d) { return d.id === id; })[0]; }
    // { g: the guide, p: the program you're on or null, near: true when that program has no advice of its own }
    function match() {
        var p = current(), hit = p && window.DIET_FOR.filter(function (x) { return x[0].test(p.id); })[0];
        return { g: byId(hit ? hit[1] : "everyday"), p: p, near: !!p && (!hit || !!hit[2]) };
    }
    function guide(id) { return id === "auto" ? match().g : byId(id) || window.DIETS[0]; }
    function dayAt(t) { return F.day(WK.readJSON(F.key(t))); }
    function putDay(t, d) { return save(F.key(t), d.items.length || d.water || d.big !== null ? d : null); }
    function planKey(t) { return F.key(t).replace("nu:day:", "nu:plan:"); }
    function planAt(t) { return F.plan(WK.readJSON(planKey(t))); }
    function putPlan(t, p) { return save(planKey(t), p && p.meals.length ? p : null); }
    function trained(g, t) {   // did a workout that day hit the muscles this guide feeds?
        var want = F.key(t);
        return !!g.big && WK.workouts().some(function (r) { return F.key(r.t) === want && r.s.some(function (s) { return g.big.groups.indexOf(window.LIFT.info(s.x).g) >= 0; }); });
    }
    function goalFor(t) {   // that day's targets, or null before you've set them
        var p = profile(), g = p && guide(p.guide), all = p && F.targets(p, g);
        if (!all || !all.ok) { return null; }
        var d = dayAt(t), auto = trained(g, t), big = !!g.big && (d.big === null ? auto : d.big);
        return { p: p, g: g, all: all, big: big, auto: auto, goal: big ? all.big : all.rest };
    }
    function mealNow() { var h = new Date().getHours() + new Date().getMinutes() / 60; return h < 10.5 ? "b" : h < 15 ? "l" : h >= 17 && h < 21 ? "d" : "s"; }
    function macros(f, plain) { return plain ? Math.round(f.p) + " g protein" : n0(f.k) + " cal · " + Math.round(f.p) + "P " + Math.round(f.c) + "C " + Math.round(f.f) + "F"; }
    function times(f, q) { return { k: f.k * q, p: f.p * q, c: f.c * q, f: f.f * q }; }

    // ---------- amounts in words ----------
    var PLURAL = /^(container|slice|scoop|tortilla|muffin|cake|cup|bar|serving|piece|cookie|bottle|can|packet|egg|avocado|patty|box)(s?)$/;
    function nice(x) {
        var whole = Math.floor(x + 1e-6), part = x - whole, sign = { "0.25": "¼", "0.5": "½", "0.75": "¾", "0.33": "⅓", "0.67": "⅔" }[String(Math.round(part * 100) / 100)];
        return part < 0.01 ? WK.commas(whole) : sign ? (whole ? whole : "") + sign : String(Math.round(x * 100) / 100);
    }
    function amount(s, q) {   // "4 oz" twice is "8 oz"; "1 container (6 oz)" twice is "2 containers (6 oz each)"
        if (!s) { return nice(q) + (q === 1 ? " serving" : " servings"); }
        var m = /^(\d+)\s*\/\s*(\d+)\s+(.+)$/.exec(s) || /^(\d+(?:\.\d+)?)()\s*(.+)$/.exec(s);
        if (!m) { return q === 1 ? s : nice(q) + " × " + s; }
        var num = m[2] ? m[1] / m[2] : +m[1], total = num * q, rest = m[3], word = rest.split(" ")[0], w = PLURAL.exec(word);
        if (w) { rest = (total > 1 + 1e-6 ? (w[1] === "patty" ? "patties" : w[1] === "box" ? "boxes" : w[1] + "s") : w[1]) + rest.slice(word.length); }
        if (Math.abs(total - num) > 1e-6) { rest = rest.replace(/\(([^)]*\d[^)]*)\)/, function (all, x) { return num === 1 ? "(" + x + " each)" : ""; }).trim(); }
        return nice(total) + " " + rest;
    }

    // ---------- sheets ----------
    function sheet(title, html, close) {
        document.querySelectorAll("dialog.detail:not([open])").forEach(function (x) { x.remove(); });   // one just closed would share this one's ids
        var d = document.createElement("dialog"), id = "nu-title" + document.querySelectorAll("dialog").length;
        d.className = "sheet detail"; d.setAttribute("aria-labelledby", id);
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2 id="' + id + '" data-heading>' + esc(title) + '</h2><button type="button" class="mini-btn" data-close>' + (close || "Done") + '</button></div>' + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d); d.showModal(); d.scrollTop = 0;
        return d;
    }

    // ---------- your foods and meals ----------
    function same13(code) { return String(code || "").replace(/^0+/, ""); }
    function mine() {
        var x = WK.readJSON("nu:foods");
        return (Array.isArray(x) ? x : []).filter(function (f) { return f && typeof f.n === "string" && typeof f.id === "string"; }).map(function (f) {
            var i = F.day({ items: [f] }).items[0]; if (!i) { return null; }
            i.id = f.id; i.g = "Mine"; i.code = /^\d{6,14}$/.test(f.code) ? f.code : ""; i.w = f.w > 0 && f.w < 5000 ? +f.w : 0; i.u = f.u === "ml" ? "ml" : "g";
            return i;
        }).filter(Boolean);
    }
    function keep(f) {   // save a food, replacing the one with the same barcode or id
        var id = f.id && /^f/.test(f.id) ? f.id : "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        var it = { id: id, n: f.n, s: f.s || "", k: f.k, p: f.p, c: f.c, f: f.f, code: f.code || "", w: f.w || 0, u: f.u || "g" };
        var list = mine().filter(function (x) { return x.id !== id && !(it.code && same13(x.code) === same13(it.code)); });
        list.push(it);
        return save("nu:foods", list.slice(-400)) ? it : null;
    }
    function drop(id) { save("nu:foods", mine().filter(function (f) { return f.id !== id; })); }
    function meals() {
        var x = WK.readJSON("nu:meals");
        return (Array.isArray(x) ? x : []).filter(function (m) { return m && typeof m.n === "string" && typeof m.id === "string"; }).map(function (m) { return { id: m.id, n: m.n.slice(0, 60), items: F.day({ items: m.items }).items }; }).filter(function (m) { return m.items.length; });
    }
    function keepMeal(name, items) { var l = meals(); l.push({ id: "m" + Date.now().toString(36), n: name, items: items }); return save("nu:meals", l.slice(-100)); }
    function dropMeal(id) { save("nu:meals", meals().filter(function (m) { return m.id !== id; })); }
    function recent() {   // what you've logged most in the past two weeks
        var count = {}, now = Date.now();
        for (var i = 0; i < 14; i++) { dayAt(now - i * 864e5).items.forEach(function (f) { var c = count[f.n] = count[f.n] || { f: f, n: 0 }; c.n++; }); }
        return Object.keys(count).map(function (k) { return count[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 12).map(function (c) { return c.f; });
    }
    function log(t, f, q, m) {
        var d = dayAt(t), same = d.items.filter(function (i) { return i.n === f.n && i.k === f.k && i.s === (f.s || "") && i.m === m; })[0];
        if (same) { same.q = Math.round((same.q + q) * 100) / 100; } else { d.items.push({ m: m, n: f.n, s: f.s || "", k: f.k, p: f.p, c: f.c, f: f.f, q: q }); }
        return putDay(t, d);
    }

    // ---------- Open Food Facts ----------
    var HOST = "https://world.openfoodfacts.org", FIELDS = "code,product_name,product_name_en,brands,serving_size,serving_quantity,serving_quantity_unit,nutriments";
    function num(v) { v = parseFloat(v); return isFinite(v) && v >= 0 ? v : null; }
    // One product from the database as a food: { n, s, k, p, c, f, w (serving in g or ml), u, code, odd }, or null without usable numbers.
    function fromOFF(x) {
        if (!x || typeof x !== "object") { return null; }
        var nu = x.nutriments || {}, brand = Array.isArray(x.brands) ? x.brands[0] : String(x.brands || "").split(",")[0], name = String(x.product_name_en || x.product_name || "").trim();
        brand = String(brand || "").trim();
        if (brand && name.toLowerCase().indexOf(brand.toLowerCase()) < 0) { name = name ? name + " (" + brand + ")" : brand; }
        var size = String(x.serving_size || "").trim(), w = num(x.serving_quantity) || 0, u = /ml|fl/i.test(x.serving_quantity_unit || (/\d\s*(ml|fl)/i.test(size) ? "ml" : "")) ? "ml" : "g";
        function per(which) {
            var kc = num(nu["energy-kcal_" + which]), kj = num(nu["energy-kj_" + which]) || num(nu["energy_" + which]), o = { p: num(nu["proteins_" + which]), c: num(nu["carbohydrates_" + which]), f: num(nu["fat_" + which]) };
            o.k = kc !== null ? kc : kj ? kj / 4.184 : null;
            if (o.p === null && o.c === null && o.f === null) { return null; }
            o.p = o.p || 0; o.c = o.c || 0; o.f = o.f || 0; if (o.k === null) { o.k = o.p * 4 + o.c * 4 + o.f * 9; }
            return o;
        }
        var by = per("serving"), hundred = per("100g"), code = String(x.code || "").replace(/\D/g, "");
        if (hundred && (hundred.k > 950 || hundred.p + hundred.c + hundred.f > 115)) { hundred = null; }
        if (hundred && w > 0 && w <= 2000) { by = times(hundred, w / 100); } else if (!by && hundred) { by = hundred; w = 100; size = "100 " + u; } else if (!by) { return null; }
        if (!size) { size = w ? Math.round(w) + " " + u : "1 serving"; }
        if (!/^\d/.test(size)) { size = "1 serving (" + size + ")"; }
        var r = function (v) { return Math.round(v * 10) / 10; }, sum = by.p * 4 + by.c * 4 + by.f * 9;
        return { n: (name || "Unnamed food").slice(0, 60), s: size.slice(0, 40), k: Math.round(by.k), p: r(by.p), c: r(by.c), f: r(by.f), w: w > 0 && w < 5000 ? r(w) : 0, u: u, code: code, odd: Math.abs(sum - by.k) > Math.max(40, by.k * 0.3) };
    }
    function ask(url) {
        var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) { stop.abort(); } }, 12000);
        return fetch(url, stop ? { signal: stop.signal } : {}).then(function (r) {
            clearTimeout(timer);
            if (r.status === 404) { return { status: 0 }; }
            if (r.status === 429 || r.status >= 500) { throw new Error("busy"); }
            if (!r.ok) { throw new Error("failed"); }
            return r.json();
        }, function () { clearTimeout(timer); throw new Error(navigator.onLine === false ? "offline" : "failed"); });
    }
    // Is it a real barcode number? The last digit is a check on the others.
    function valid(code) {
        if (!/^(?:\d{8}|\d{12,14})$/.test(code)) { return false; }
        var sum = 0; code.slice(0, -1).split("").reverse().forEach(function (d, i) { sum += +d * (i % 2 ? 1 : 3); });
        return (10 - sum % 10) % 10 === +code.slice(-1);
    }
    function longUPC(code) {   // the short 8-digit barcodes on small packages stand for a 12-digit one
        if (!/^[01]\d{7}$/.test(code)) { return ""; }
        var d = code.slice(1, 7), e = d[5], mid = e < "3" ? d.slice(0, 2) + e + "0000" + d.slice(2, 5) : e === "3" ? d.slice(0, 3) + "00000" + d.slice(3, 5) : e === "4" ? d.slice(0, 4) + "00000" + d[4] : d.slice(0, 5) + "0000" + e;
        var out = code[0] + mid + code[7];
        return valid(out) ? out : "";
    }
    // Resolves to { food } or { why: "missing" | "nofacts" | "offline" | "busy" | "failed", name }
    function byCode(code) {
        var long = longUPC(code), codes = [code].concat(long && long !== code ? [long] : []);
        var own = mine().filter(function (f) { return f.code && codes.some(function (c) { return same13(c) === same13(f.code); }); })[0];
        if (own) { return Promise.resolve({ food: own, saved: true }); }
        function look(i) {
            return ask(HOST + "/api/v2/product/" + codes[i] + ".json?fields=" + FIELDS).then(function (j) {
                if (!j || !j.product || j.status === 0) { return i + 1 < codes.length ? look(i + 1) : { why: "missing" }; }
                var f = fromOFF(j.product);
                if (!f) { return { why: "nofacts", name: String(j.product.product_name || "").slice(0, 60) }; }
                f.code = code; return { food: f };
            });
        }
        return look(codes.length - 1 && !valid(code) ? 1 : 0).catch(function (e) { return { why: e.message }; });
    }
    function search(words) {   // packaged foods by name, US ones first
        var q = encodeURIComponent(words);
        function read(j) { return (j && (j.hits || j.products) || []).map(fromOFF).filter(function (f) { return f && f.n !== "Unnamed food"; }).slice(0, 20); }
        return ask("https://search.openfoodfacts.org/search?q=" + q + "%20countries_tags%3A%22en%3Aunited-states%22&langs=en&page_size=30&fields=" + FIELDS).then(read).then(function (l) { if (!l.length) { throw new Error("none"); } return l; })
            .catch(function () { return ask(HOST + "/cgi/search.pl?search_simple=1&action=process&json=1&page_size=30&sort_by=unique_scans_n&tagtype_0=countries&tag_contains_0=contains&tag_0=united-states&search_terms=" + q + "&fields=" + FIELDS).then(read); });
    }

    // ---------- how much? ----------
    function mealChips(m) { return '<div class="meal-chips" data-meals role="group" aria-label="Meal">' + MEALS.map(function (x) { return '<button type="button" class="pick-chip" data-meal="' + x[0] + '" aria-pressed="' + (x[0] === m) + '">' + x[1] + '</button>'; }).join("") + '</div>'; }
    /* Asks for an amount. o: { t: the day, m: meal or null to not ask, q: starting servings, verb, again: also offer "scan another",
       left: false to hide what's left today, remove: function, done(item, q, m, again) } */
    function portion(food, o) {
        var g = goalFor(o.t || Date.now()), plain = !!(g && g.p.plain), m = o.m, unit = "s", have = g && F.total(dayAt(o.t || Date.now()).items);
        var units = [["s", food.s || "serving"]].concat(food.w ? food.u === "ml" ? [["ml", "ml"], ["floz", "fl oz"]] : [["g", "grams"], ["oz", "ounces"]] : []), per = { g: 1, ml: 1, oz: OZ, floz: FLOZ };
        var d = sheet(food.n, '<div class="stepper"><button type="button" data-step="-1" aria-label="Less">−</button><label><input class="in" id="por-n" type="number" inputmode="decimal" min="0" max="5000" step="any" aria-label="Amount"></label><button type="button" data-step="1" aria-label="More">+</button></div>' +
            '<div class="chip-row center" id="por-u" role="group" aria-label="Measured in">' + units.map(function (u) { return '<button type="button" class="pick-chip" data-u="' + u[0] + '">' + esc(u[0] === "s" ? "× " + u[1] : u[1]) + '</button>'; }).join("") + '</div>' +
            '<div class="nu-four" id="por-out" aria-live="polite"></div><p class="section-note center" id="por-left"></p>' + (food.odd ? '<p class="notice">These numbers don\'t quite add up. Check them against the label.</p>' : "") + (m === null || m === undefined ? "" : mealChips(m)) +
            '<p class="form-error" role="alert" id="por-err"></p><div class="day-actions"><button type="button" class="btn" id="por-ok">' + (o.verb || "Add") + '</button>' + (o.again ? '<button type="button" class="btn secondary" id="por-again">Add and scan another</button>' : "") + (o.remove ? '<button type="button" class="btn plain-red" id="por-rm">Remove</button>' : "") + '</div>' +
            (food.code !== undefined && food.code !== "" ? '<details class="own"><summary>Numbers wrong? Fix them</summary><form id="por-fix" novalidate>' + factFields(food) + '<p class="form-error" role="alert"></p><button type="submit" class="btn">Save</button></form></details><p class="section-note">From <a href="https://world.openfoodfacts.org/product/' + esc(food.code) + '" target="_blank" rel="noopener">Open Food Facts</a>, where anyone can add foods. The label is always right.</p>' : ""), "Cancel");
        var box = $("por-n");
        box.value = Math.round((o.q || 1) * 100) / 100;
        function servings() { var v = parseFloat(box.value) || 0; return unit === "s" ? v : v * per[unit] / food.w; }
        function draw() {
            var x = times(food, servings());
            $("por-u").querySelectorAll("[data-u]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-u") === unit)); });
            $("por-out").innerHTML = (plain ? [["Protein", x.p, " g"]] : [["Calories", x.k, ""], ["Protein", x.p, " g"], ["Carbs", x.c, " g"], ["Fat", x.f, " g"]]).map(function (r) { return '<div><strong>' + n0(r[1]) + r[2] + '</strong><span>' + r[0] + '</span></div>'; }).join("");
            if (g && o.left !== false) {
                var l = { k: g.goal.k - have.k - x.k, p: g.goal.p - have.p - x.p, c: g.goal.c - have.c - x.c, f: g.goal.f - have.f - x.f }, say = function (v, u) { return v >= 0 ? n0(v) + u : n0(-v) + u + " over"; };
                $("por-left").textContent = "Left after this: " + (plain ? say(l.p, " g protein") : [say(l.k, " cal"), say(l.p, " g protein"), say(l.c, " g carbs"), say(l.f, " g fat")].join(", "));
            }
        }
        function finish(again) {
            var q = Math.round(servings() * 1000) / 1000, it = food;
            if (!(q > 0) || q > 50) { $("por-err").textContent = q > 50 ? "That's more than 50 servings. Check the amount." : "Enter an amount."; return; }
            if (unit !== "s") { var x = times(food, q); it = { n: food.n, s: nice(Math.round(parseFloat(box.value) * 10) / 10) + " " + (unit === "floz" ? "fl oz" : unit), k: Math.round(x.k), p: Math.round(x.p * 10) / 10, c: Math.round(x.c * 10) / 10, f: Math.round(x.f * 10) / 10 }; q = 1; }
            d.close(); o.done(it, Math.round(q * 100) / 100 || 0.01, m, again);
        }
        d.addEventListener("click", function (e) {
            var s = e.target.closest("[data-step]"), u = e.target.closest("[data-u]"), c = e.target.closest("[data-meal]");
            if (s) { var by = unit === "s" ? 0.5 : unit === "g" || unit === "ml" ? 10 : 1; box.value = Math.max(0, Math.round(((parseFloat(box.value) || 0) + by * s.getAttribute("data-step")) * 100) / 100); draw(); }
            if (u) { var was = servings(); unit = u.getAttribute("data-u"); box.value = Math.round((unit === "s" ? was : was * food.w / per[unit]) * (unit === "s" ? 100 : 10)) / (unit === "s" ? 100 : 10); draw(); }
            if (c) { m = c.getAttribute("data-meal"); d.querySelectorAll("[data-meal]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === c)); }); }
        });
        box.addEventListener("input", draw);
        $("por-ok").addEventListener("click", function () { finish(false); });
        if (o.again) { $("por-again").addEventListener("click", function () { finish(true); }); }
        if (o.remove) { $("por-rm").addEventListener("click", function () { d.close(); o.remove(); }); }
        var fix = $("por-fix");
        if (fix) {
            fix.addEventListener("submit", function (e) {
                e.preventDefault();
                var f = readFacts(fix); if (!f) { return; }
                f.code = food.code; f.id = food.id; f.w = f.s === food.s ? food.w : 0; f.u = food.u;
                var kept = keep(f); if (kept) { d.close(); portion(kept, o); }
            });
        }
        draw();
        return d;
    }

    // ---------- type in a label ----------
    function factFields(f) {
        f = f || {};
        return '<input name="n" maxlength="60" placeholder="Name" aria-label="Name" autocomplete="off" value="' + esc(f.n || "") + '"><input name="s" maxlength="40" placeholder="Serving, like 1 bar" aria-label="Serving" autocomplete="off" value="' + esc(f.s || "") + '"><div class="nu-grid">' +
            [["k", "Calories"], ["p", "Protein (g)"], ["c", "Carbs (g)"], ["f", "Fat (g)"]].map(function (x) { return '<label class="nu-field"><span>' + x[1] + '</span><input name="' + x[0] + '" type="number" inputmode="decimal" min="0" step="any" value="' + (f[x[0]] !== undefined ? f[x[0]] : "") + '"></label>'; }).join("") + '</div>';
    }
    function readFacts(form) {
        var e = form.elements, err = form.querySelector(".form-error"), name = e.n.value.trim(), val = function (k) { return Math.max(0, parseFloat(e[k].value) || 0); };
        if (name.length < 2) { err.textContent = "Give it a name."; return null; }
        var it = { n: name, s: e.s.value.trim(), k: val("k") || Math.round(val("p") * 4 + val("c") * 4 + val("f") * 9), p: val("p"), c: val("c"), f: val("f") };
        if (!it.k) { err.textContent = "Add the calories, or the protein, carbs and fat."; return null; }
        it = F.day({ items: [it] }).items[0]; err.textContent = "";
        return { n: it.n, s: it.s, k: it.k, p: it.p, c: it.c, f: it.f };
    }

    // ---------- scanning ----------
    var WHY = { missing: "That barcode isn't in the free database yet. Type in the label once and it'll scan next time.", nofacts: "The database has this product but not its nutrition facts. Type them in once and it'll scan next time.",
        offline: "You're offline, so the app can't look this up. You can type in the label instead.", busy: "The food database is busy. Try again in a minute, or type in the label.", failed: "Couldn't reach the food database. Try again, or type in the label." };
    // o is the same as for portion().
    function scan(o) {
        window.SCAN.open(function (code, ui) {
            ui.say("Looking it up…");
            byCode(code).then(function (r) {
                if (!ui.open()) { return; }
                ui.close();
                if (r.food) { var kept = r.saved ? r.food : keep(r.food) || r.food; kept.odd = r.food.odd; portion(kept, next(o)); return; }
                var retry = r.why !== "missing" && r.why !== "nofacts", d = sheet(retry ? "Couldn't look that up" : "New food", '<p class="sheet-sub">' + WHY[r.why in WHY ? r.why : "failed"] + '</p>' + (retry ? '<div class="day-actions"><button type="button" class="btn" id="scan-retry">Scan again</button></div>' : "") + '<form id="scan-new" class="facts" novalidate>' + factFields({ n: r.name || "" }) + '<p class="form-error" role="alert"></p><button type="submit" class="btn' + (retry ? " secondary" : "") + '">Save food</button></form><p class="section-note">Barcode ' + esc(code) + '</p>', "Cancel");
                if (retry) { $("scan-retry").addEventListener("click", function () { d.close(); scan(o); }); }
                $("scan-new").addEventListener("submit", function (e) { e.preventDefault(); var f = readFacts(e.target); if (!f) { return; } f.code = code; var kept = keep(f); if (kept) { d.close(); portion(kept, next(o)); } });
            });
        });
        function next(o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); c.done = function (it, q, m, again) { o.done(it, q, m, again); if (again) { o.m = m; scan(o); } }; return c; }
    }

    // ---------- pick a food ----------
    /* o: { title, t, m: meal or null, plain, once: true to close after one, left, add(food, q, m) } */
    function picker(o) {
        var often = recent(), tab = often.length ? "Recent" : "Protein", added = 0, m = o.m;
        var d = sheet(o.title || "Add food", '<div class="find"><input type="search" class="picker-search" id="food-q" placeholder="Search foods" autocomplete="off" aria-label="Search foods"><button type="button" class="mini-btn" id="food-scan">Scan</button></div>' + (m === null ? "" : mealChips(m)) + '<div class="chip-row scroll" id="food-tabs" role="group" aria-label="Food group"></div>' +
            '<p class="sr-only" role="status" id="food-status"></p><ul class="log-list foods" id="food-list"></ul><div id="food-net"></div>' +
            '<details class="own"><summary>Add your own food</summary><form id="food-form" class="facts" novalidate>' + factFields() + '<p class="form-error" role="alert"></p><button type="submit" class="btn">Save and add</button></form></details><p class="section-note">Foods here use USDA figures for the serving shown. Packaged foods come from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>. Go by the label when there is one.</p>');
        d.classList.add("tall");
        var list = [], net = [], asked = "";
        function row(f, i, kind) {
            return '<li><button type="button" class="food-add" data-' + kind + '="' + i + '"><span class="row-main"><span class="log-name">' + esc(f.n) + '</span><span class="row-sub">' + esc(f.items ? f.items.length + (f.items.length === 1 ? " food" : " foods") + " · " + macros(F.total(f.items), o.plain) : (f.s ? f.s + " · " : "") + macros(f, o.plain)) + '</span></span><span class="picker-add">+ Add</span></button>' +
                (f.items || f.g === "Mine" ? '<button type="button" class="picker-del" data-' + (f.items ? "delmeal" : "del") + '="' + esc(f.id) + '" aria-label="Delete ' + esc(f.n) + '">Delete</button>' : "") + '</li>';
        }
        function draw() {
            var typed = $("food-q").value.trim(), q = typed.toLowerCase().split(/\s+/).filter(Boolean), own = mine().reverse(), sets = meals(), tabs = (often.length ? ["Recent"] : []).concat(sets.length ? ["Meals"] : [], own.length ? ["Mine"] : [], window.FOOD_GROUPS);
            if (tabs.indexOf(tab) < 0) { tab = tabs[0]; }
            $("food-tabs").innerHTML = tabs.map(function (t) { return '<button type="button" class="pick-chip" data-tab="' + esc(t) + '" aria-pressed="' + (t === tab && !q.length) + '">' + esc(t) + '</button>'; }).join("");
            list = q.length ? sets.concat(own, window.FOODS).filter(function (f) { return q.every(function (w) { return f.n.toLowerCase().indexOf(w) >= 0; }); }) : tab === "Recent" ? often : tab === "Mine" ? own : tab === "Meals" ? sets : window.FOODS.filter(function (f) { return f.g === tab; });
            $("food-list").innerHTML = list.map(function (f, i) { return row(f, i, "i"); }).join("") || '<li><span class="row-sub">Nothing here matches.</span></li>';
            if (typed !== asked) { net = []; asked = ""; $("food-net").innerHTML = typed.length >= 3 ? '<div class="day-actions"><button type="button" class="btn secondary" id="net-go">Search packaged foods</button></div>' : ""; }
        }
        function add(f, q) {
            if (f.items) { f.items.forEach(function (i) { o.add(i, i.q, m); }); } else { o.add(f, q, m); }
            added++; $("food-status").textContent = "Added " + f.n;
            if (o.once) { d.close(); return; }
            d.querySelector("[data-heading]").textContent = added + " added";
        }
        function ask4(f) { portion(f, { t: o.t, m: m, left: o.left, done: function (it, q, meal) { if (meal) { m = meal; } add(it, q); } }); }
        d.addEventListener("click", function (e) {
            var t = e.target.closest("[data-tab]"), a = e.target.closest("[data-i]"), x = e.target.closest("[data-del]"), y = e.target.closest("[data-delmeal]"), w = e.target.closest("[data-net]"), c = e.target.closest("[data-meal]");
            if (c) { m = c.getAttribute("data-meal"); d.querySelectorAll("[data-meal]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === c)); }); }
            if (t) { tab = t.getAttribute("data-tab"); $("food-q").value = ""; draw(); }
            if (a) { var f = list[+a.getAttribute("data-i")]; if (f.code) { ask4(f); } else { add(f, 1); var s = a.querySelector(".picker-add"); s.textContent = "Added"; setTimeout(function () { s.textContent = "+ Add"; }, 900); } }
            if (w) { var z = net[+w.getAttribute("data-net")], kept = keep(z) || z; kept.odd = z.odd; ask4(kept); }
            if (x) { drop(x.getAttribute("data-del")); draw(); }
            if (y) { dropMeal(y.getAttribute("data-delmeal")); draw(); }
            if (e.target.id === "net-go") {
                var words = $("food-q").value.trim(); e.target.disabled = true; e.target.textContent = "Searching…";
                search(words).then(function (l) {
                    if (!$("food-q") || $("food-q").value.trim() !== words) { return; }
                    net = l; asked = words;
                    $("food-net").innerHTML = '<h3>Packaged foods</h3>' + (l.length ? '<ul class="log-list foods">' + l.map(function (f, i) { return row(f, i, "net"); }).join("") + '</ul>' : '<p class="section-note">No packaged foods match. Try fewer words, or scan the barcode.</p>');
                }, function (err) { if ($("food-net")) { $("food-net").innerHTML = '<p class="notice">' + (err.message === "offline" ? "You're offline. Packaged foods need a connection." : "Couldn't reach the food database. Try again in a minute, or scan the barcode.") + '</p>'; asked = ""; } });
            }
        });
        $("food-q").addEventListener("input", draw);
        $("food-q").addEventListener("keydown", function (e) { if (e.key === "Enter" && $("net-go")) { e.preventDefault(); $("net-go").click(); } });
        $("food-scan").addEventListener("click", function () { d.close(); scan({ t: o.t, m: m, left: o.left, again: !o.once, done: function (it, q, meal) { o.add(it, q, meal || m); } }); });
        $("food-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var f = readFacts(e.target); if (!f) { return; }
            var kept = keep(f); if (!kept) { e.target.querySelector(".form-error").textContent = "Your browser isn't letting this page save."; return; }
            add(kept, 1); if (o.once) { return; }
            e.target.reset(); e.target.closest("details").open = false; tab = "Mine"; $("food-q").value = ""; draw();
        });
        draw();
        return d;
    }
    function bar(name, have, goal, unit) {
        var left = goal - have, say = Math.abs(left) < 0.5 ? "Done" : left > 0 ? n0(left) + unit + " to go" : n0(-left) + unit + " over";
        return '<li class="nu-' + name.toLowerCase() + '"><span class="nu-top"><span>' + name + '</span><span><strong>' + n0(have) + '</strong> of ' + n0(goal) + unit + '</span></span><span class="nu-track"><span style="width:' + Math.min(100, goal ? have / goal * 100 : 0).toFixed(1) + '%"></span></span><small>' + say + '</small></li>';
    }
    window.NU = { MEALS: MEALS, $: $, esc: esc, n0: n0, save: save, profile: profile, guide: guide, match: match, dayAt: dayAt, putDay: putDay, planAt: planAt, putPlan: putPlan, planKey: planKey, goalFor: goalFor, mealNow: mealNow, macros: macros, times: times, amount: amount, nice: nice,
        sheet: sheet, mine: mine, keep: keep, meals: meals, keepMeal: keepMeal, log: log, fromOFF: fromOFF, valid: valid, longUPC: longUPC, byCode: byCode, search: search, portion: portion, scan: scan, picker: picker, bar: bar };
})();
