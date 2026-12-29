/* Meal planning math, with no page code: picks foods for each meal, then sets the amounts so the day lands on your
   protein, carbs and fat. Used by meals.js. Foods and their figures come from foods.js. */
(function () {
    "use strict";
    /* What each food is good for: [ roles, tags people can skip, most servings in one meal, whole servings only ]
       Roles: P main protein, Q plant protein for when P is ruled out, B breakfast protein, S snack protein, C main carb, D breakfast carb, K snack carb,
              V vegetable, R fruit, F fat for main meals, G breakfast fat, H snack fat */
    var INFO = {
        "05064": ["P", "meat", 3], "05098": ["P", "meat", 2.5], "05711": ["P", "meat", 3], "05666": ["P", "meat", 2.5], "23560": ["P", "meat", 2.5], "23563": ["P", "meat", 2], "10061": ["P", "meat pork", 3],
        "13454": ["P", "meat", 2.5], "23654": ["P", "meat", 2.5], "15209": ["P", "fish", 2], "15192": ["P", "fish", 3], "15037": ["P", "fish", 3], "15262": ["P", "fish", 3], "15271": ["P", "shellfish", 3], "15126": ["P", "fish", 2],
        "16126": ["Q", "soy", 3], "16174": ["Q", "soy", 2.5], "16070": ["Q", "legumes", 3], "01123": ["B", "eggs", 4, 1], "01124": ["B", "eggs", 8, 1], "01256": ["BS", "dairy", 2], "01015": ["BS", "dairy", 3], "14066": ["BS", "dairy", 2],
        "11212": ["SQ", "soy", 3], "01028": ["S", "dairy", 2],
        "20045": ["C", "", 3], "20037": ["C", "", 2.5], "20137": ["C", "", 2.5], "11508": ["C", "", 3], "11357": ["C", "", 2.5], "20125": ["C", "gluten", 3], "16015": ["C", "legumes", 3], "16057": ["C", "legumes", 3], "18449": ["C", "", 3],
        "08120": ["D", "gluten", 3], "08168": ["D", "", 3], "08107": ["D", "gluten", 2.5], "18406": ["D", "gluten", 1.5], "18439": ["D", "gluten", 2], "18075": ["D", "gluten", 4, 1],
        "19816": ["KD", "", 4], "19034": ["K", "", 2],
        "11091": ["V", "", 2], "11457": ["V", "", 2], "11012": ["V", "", 1.5], "11821": ["V", "", 1.5], "11099": ["V", "", 1.5], "11124": ["V", "", 1.5], "11136": ["V", "", 2], "11234": ["V", "", 1.5], "11251": ["V", "", 2], "11529": ["V", "", 1.5], "11478": ["V", "", 1.5],
        "09040": ["R", "", 2], "09003": ["R", "", 1.5], "09050": ["R", "", 1.5], "09200": ["R", "", 2], "09316": ["R", "", 2], "09132": ["R", "", 1.5], "09266": ["R", "", 1.5], "09252": ["R", "", 1.5],
        "04053": ["F", "", 2], "09037": ["FG", "", 2], "01009": ["F", "dairy", 1.5], "01001": ["F", "dairy", 1.5], "16158": ["FH", "sesame legumes", 2],
        "12061": ["HG", "nuts", 1.5], "12195": ["GH", "nuts", 1.5], "16098": ["GH", "peanuts", 1.5], "12087": ["H", "nuts", 1.5], "12155": ["HG", "nuts", 1.5]
    };
    var TAGS = [["meat", "Meat"], ["pork", "Pork"], ["fish", "Fish"], ["shellfish", "Shellfish"], ["dairy", "Dairy"], ["eggs", "Eggs"], ["nuts", "Tree nuts"], ["peanuts", "Peanuts"], ["soy", "Soy"], ["gluten", "Gluten"], ["legumes", "Beans"], ["sesame", "Sesame"]];
    // Each kind of meal: [ name, which log section, share of the day, roles ]
    var KINDS = {
        b: ["Breakfast", "b", 1, ["B", "D", "R", "G"]], l: ["Lunch", "l", 1.2, ["P", "C", "V", "F"]], d: ["Dinner", "d", 1.2, ["P", "C", "V", "F"]],
        s: ["Snack", "s", 0.6, ["S", "R", "H"]], m: ["Morning snack", "s", 0.55, ["S", "K", "H"]], e: ["Evening snack", "s", 0.5, ["S", "R", "H"]]
    };
    var DAYS = { 3: "bld", 4: "blsd", 5: "bmlsd", 6: "bmlsde" };
    var BACKUP = { B: "BQS", S: "SBQ", P: "PQ", G: "GHF", H: "HGF", F: "FG", D: "DKC", C: "C", K: "KRD", V: "V", R: "R" };   // when nothing suits a role

    function rng(seed) { var s = seed >>> 0 || 1; return function () { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296; }; }
    function info(id) { return INFO[id] || null; }
    function allowed(food, eat) {
        var i = info(food.id);
        return !!i && !i[1].split(" ").some(function (t) { return t && eat.skip.indexOf(t) >= 0; }) && eat.foods.indexOf(food.id) < 0;
    }
    function choices(role, eat, foods) {
        var out = [], roles = BACKUP[role].split("");
        for (var r = 0; r < roles.length && !out.length; r++) { out = foods.filter(function (f) { return allowed(f, eat) && info(f.id)[0].indexOf(roles[r]) >= 0; }); }
        return out;
    }
    function item(f, role) { return { id: f.id, n: f.n, s: f.s, k: f.k, p: f.p, c: f.c, f: f.f, q: 1, r: role }; }
    function sum(items) { return items.reduce(function (t, i) { t.k += i.k * i.q; t.p += i.p * i.q; t.c += i.c * i.q; t.f += i.f * i.q; return t; }, { k: 0, p: 0, c: 0, f: 0 }); }
    function all(meals) { return meals.reduce(function (a, m) { return a.concat(m.items); }, []); }
    function step(i) { var x = info(i.id); return x && x[3] ? 1 : 0.5; }
    function most(i) { var x = info(i.id); return x ? x[2] : 3; }
    function least(i) { return "FGHKR".indexOf(i.r) >= 0 ? 0 : step(i); }

    // How far off a day is, in calories: protein counts most, because it's the hardest to make up.
    function miss(t, goal) {
        var p = (t.p - goal.p) * 4, c = (t.c - goal.c) * 4, f = (t.f - goal.f) * 9, k = p + c + f;
        return p * p * (p < 0 ? 3 : 1.5) + c * c + f * f * 1.2 + k * k;
    }
    // Walks the amounts up and down until nothing gets closer. Pinned items (ones you added or changed) stay put.
    function balance(meals, goal) {
        var items = all(meals), free = items.filter(function (i) { return !i.pin; }), share = meals.reduce(function (n, m) { return n + (m.w || 1); }, 0);
        function cost() {
            var c = miss(sum(items), goal), k = goal.p * 4 + goal.c * 4 + goal.f * 9;
            meals.forEach(function (m) { var d = sum(m.items).k - k * (m.w || 1) / share; c += d * d * 0.06; });   // keep meals a sensible size
            free.forEach(function (i) { if (i.r === "V" || i.r === "R") { var x = i.q - 1; c += x * x * 900; } });   // about one serving of fruit or veg
            return c;
        }
        function can(i, d) { var q = i.q + d; return q >= least(i) - 1e-9 && q <= most(i) + 1e-9; }
        var best = cost(), moved = true, turns = 0, a, b, x, y, d, e, c, pick;
        while (moved && turns++ < 250) {
            moved = false; pick = null;
            for (a = 0; a < free.length; a++) {
                for (d = -1; d <= 1; d += 2) {
                    x = free[a]; if (!can(x, d * step(x))) { continue; }
                    x.q += d * step(x); c = cost();
                    if (c < best - 1e-6) { best = c; pick = [x, d * step(x), null, 0]; }
                    for (b = a + 1; b < free.length; b++) {
                        for (e = -1; e <= 1; e += 2) {
                            y = free[b]; if (!can(y, e * step(y))) { continue; }
                            y.q += e * step(y); c = cost(); y.q -= e * step(y);
                            if (c < best - 1e-6) { best = c; pick = [x, d * step(x), y, e * step(y)]; }
                        }
                    }
                    x.q -= d * step(x);
                }
            }
            if (pick) { pick[0].q += pick[1]; if (pick[2]) { pick[2].q += pick[3]; } moved = true; }
        }
        meals.forEach(function (m) { m.items = m.items.filter(function (i) { return i.q > 0; }); });
        return best;
    }
    /* A day of meals. eat: { meals: 3 to 6, skip: tags, foods: ids to leave out }. used: ids from nearby days, so the week has variety.
       only: which kinds of meal to fill, for the rest of today. */
    function day(goal, eat, foods, seed, used, only) {
        var top = null;
        for (var t = 0; t < 6; t++) {
            var rand = rng(seed * 7919 + t * 104729 + 17), taken = {}, meals = (only || DAYS[eat.meals] || DAYS[4]).split("").map(function (k) {
                var kind = KINDS[k], picks = [];
                kind[3].forEach(function (role) {
                    var list = choices(role, eat, foods).filter(function (f) { return !picks.some(function (p) { return p.id === f.id; }); });
                    if (!list.length) { return; }
                    var fresh = list.filter(function (f) { return !taken[f.id]; }), rested = fresh.filter(function (f) { return (used || []).indexOf(f.id) < 0; });
                    var from = rested.length ? rested : fresh.length ? fresh : list, f = from[Math.floor(rand() * from.length)];
                    taken[f.id] = 1; picks.push(item(f, role));
                });
                return { n: kind[0], m: kind[1], w: kind[2], items: picks };
            });
            var c = balance(meals, goal);
            if (!top || c < top.c) { top = { c: c, meals: meals }; }
        }
        top.meals = top.meals.filter(function (m) { return m.items.length; });
        return top.meals;
    }
    // Another food for the same job, with that meal's amounts worked out again to match what it had.
    function swap(meals, m, x, eat, foods) {
        var meal = meals[m], old = meal.items[x], role = old.r, want = sum(meal.items), here = all(meals).map(function (i) { return i.id; });
        var list = role ? choices(role, eat, foods) : [], at = list.map(function (f) { return f.id; }).indexOf(old.id), n;
        for (n = 1; n <= list.length; n++) {
            var f = list[(at + n + list.length) % list.length];
            if (f.id !== old.id && here.indexOf(f.id) < 0) {
                meal.items[x] = item(f, role);
                balance([meal], want);
                return f;
            }
        }
        return null;
    }
    // How far a finished day is from its goal, in words, or "" when it's close.
    function short(t, goal) {
        var out = [];
        if (goal.p - t.p > Math.max(12, goal.p * 0.08)) { out.push(Math.round(goal.p - t.p) + " g short on protein"); }
        if (Math.abs(goal.k - t.k) > Math.max(120, goal.k * 0.07)) { out.push(Math.round(Math.abs(goal.k - t.k) / 10) * 10 + " calories " + (t.k > goal.k ? "over" : "under")); }
        return out.join(" and ");
    }
    window.PLANNER = { INFO: INFO, TAGS: TAGS, KINDS: KINDS, DAYS: DAYS, day: day, balance: balance, swap: swap, sum: sum, all: all, short: short, allowed: allowed, info: info };
})();
