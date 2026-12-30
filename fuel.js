/* Nutrition math, with no page code. Calories come from the Mifflin-St Jeor equation times an activity level, which is
   usually within about 10% but can miss by more. Protein stays inside the 1.4 to 2.0 g per kg sports nutrition range
   unless a guide asks for a bit more while losing fat. */
(function () {
    "use strict";
    // Activity is two questions: your day outside the gym, and your workouts. Each workout a week adds 0.05, so a desk job
    // with 4 to 6 workouts comes to 1.5. The usual one-question scale runs from 1.2 to 1.9.
    var JOBS = { desk: ["Mostly sitting, like a desk job", 1.25], feet: ["On my feet a lot", 1.4], hard: ["Physical work", 1.55] };
    var WORKOUTS = [[0, "None"], [2, "1 to 3"], [5, "4 to 6"], [7, "Every day"]];
    function activity(job, wk) { return Math.round((JOBS[job][1] + wk * 0.05) * 1000) / 1000; }
    // Targets saved before there were two questions have only the number. This finds the closest answers to start from.
    function answers(p) { return p.job ? { job: p.job, wk: p.wk } : p.act >= 1.7 ? { job: "hard", wk: 2 } : { job: "desk", wk: p.act >= 1.5 ? 5 : p.act >= 1.3 ? 2 : 0 }; }
    var GOALS = { build: ["Build muscle", 1.1, 1.8], maintain: ["Stay about the same", 1, 1.8], lose: ["Lose fat slowly", 0.85, 2] };
    function round(x, to) { return Math.round(x / to) * to; }
    function clean(p) {
        if (!p || typeof p !== "object") { return null; }
        var n = function (v, lo, hi) { v = parseFloat(v); return v >= lo && v <= hi ? v : null; };
        var out = { sex: p.sex === "f" ? "f" : p.sex === "m" ? "m" : null, age: n(p.age, 1, 110), inches: n(p.inches, 48, 90), lb: n(p.lb, 70, 700), act: n(p.act, 1.2, 1.9), goal: GOALS[p.goal] ? p.goal : null, guide: String(p.guide || ""), plain: !!p.plain, kcal: n(p.kcal, 800, 8000), protein: n(p.protein, 30, 400), carbs: n(p.carbs, 0, 1200), fat: n(p.fat, 20, 400) };
        if (Object.prototype.hasOwnProperty.call(JOBS, p.job) && n(p.wk, 0, 7) !== null) { out.job = p.job; out.wk = n(p.wk, 0, 7); out.act = activity(out.job, out.wk); }
        return out.sex && out.age && out.inches && out.lb && out.act && out.goal ? out : null;
    }
    /* Returns { ok: false, why } or { ok, rest, big, water, notes } where rest and big are { k, p, c, f } a day. */
    function targets(p, guide) {
        if (p.age < 18) { return { ok: false, why: "These targets are for adults. If you're under 18, ask a doctor or dietitian what's right for you." }; }
        var kg = p.lb * 0.45359237, cm = p.inches * 2.54, m = cm / 100, bmi = kg / (m * m), notes = [], goal = p.goal;
        var rest = 9.99 * kg + 6.25 * cm - 4.92 * p.age + (p.sex === "m" ? 5 : -161);
        if (goal === "lose" && bmi < 20) {
            goal = "maintain";
            notes.push("At your height and weight, losing more could work against you, so these targets keep you where you are. A doctor or dietitian can help if you want to change that.");
        }
        if (bmi < 18.5) { notes.push("Your weight is low for your height. It's worth talking to a doctor or dietitian."); }
        var k = Math.max(rest, goal === "build" && guide.plus ? rest * p.act + guide.plus : rest * p.act * (goal === "build" && guide.build || GOALS[goal][1]));
        if (p.kcal) { if (p.kcal >= rest) { k = p.kcal; } else { notes.push("The calorie target you set is less than your body uses at rest, so the app is using its own. Eating that little needs a doctor or dietitian's help."); } }
        // Your own protein, carbs and fat together set the calories, as long as that's enough to live on.
        if (p.protein && p.carbs !== null && p.fat && !p.kcal) {
            var own = p.protein * 4 + p.carbs * 4 + p.fat * 9;
            if (own >= rest) { k = own; } else { notes.push("The protein, carbs and fat you set add up to less than your body uses at rest, so the app is using its own calories."); }
        }
        k = round(k, 10);
        // Protein goes by body weight up to a BMI of 27, so it doesn't overshoot at higher weights.
        var pr = p.protein || round(Math.min(kg, 27 * m * m) * (guide.protein ? guide.protein[goal === "lose" ? 1 : 0] : GOALS[goal][2]), 5);
        if (p.protein && p.protein > kg * 2.2 * 1.1) { notes.push("That's more protein than most people can use. About " + round(kg * 2, 5) + " g is plenty."); }
        // If you set carbs or fat, the other one takes what's left. Fat never goes below 15% of calories.
        var least = round(k * 0.15 / 9, 1), f = p.fat || (p.carbs !== null ? Math.max(least, round((k - pr * 4 - p.carbs * 4) / 9, 1)) : round(k * 0.28 / 9, 1));
        if (f < least) { f = least; notes.push("Very low fat can affect your hormones and energy, so the app keeps it at 15% of your calories or more."); }
        f = Math.min(f, Math.max(least, round((k - pr * 4) / 9, 1)));
        var c = Math.max(0, round((k - pr * 4 - f * 9) / 4, 5));
        var day = { k: k, p: pr, c: c, f: f }, big = null;
        if (guide.big) { var bk = round(k * (1 + guide.big.boost), 10); big = { k: bk, p: pr, c: c + round((bk - k) / 4, 5), f: f }; }   // the extra is carbs
        return { ok: true, rest: day, big: big, water: typeof guide.water === "number" ? guide.water : guide.water[p.sex], notes: notes };
    }
    function total(items) {
        return items.reduce(function (t, i) { t.k += i.k * i.q; t.p += i.p * i.q; t.c += i.c * i.q; t.f += i.f * i.q; return t; }, { k: 0, p: 0, c: 0, f: 0 });
    }
    function num(v, hi) { v = parseFloat(v); return v >= 0 ? Math.min(v, hi) : 0; }
    function day(d) {   // a saved day, made safe
        d = d && typeof d === "object" && !Array.isArray(d) ? d : {};
        return {
            big: typeof d.big === "boolean" ? d.big : null, water: num(d.water, 640),
            items: (Array.isArray(d.items) ? d.items : []).filter(function (i) { return i && typeof i.n === "string" && i.n; }).slice(0, 100).map(function (i) {
                return { m: /^[blds]$/.test(i.m) ? i.m : "", n: i.n.slice(0, 60), s: String(i.s || "").slice(0, 40), k: num(i.k, 5000), p: num(i.p, 500), c: num(i.c, 1000), f: num(i.f, 500), q: num(i.q, 50) || 1 };
            })
        };
    }
    // A planned day, made safe the same way. Items keep the food's id, its job in the meal, and whether you set the amount.
    function plan(x) {
        x = x && typeof x === "object" && Array.isArray(x.meals) ? x : { meals: [] };
        return { meals: x.meals.filter(function (m) { return m && typeof m.n === "string"; }).slice(0, 8).map(function (m) {
            var raw = (Array.isArray(m.items) ? m.items : []).filter(function (i) { return i && typeof i.n === "string" && i.n; }).slice(0, 30), safe = day({ items: raw }).items;
            safe.forEach(function (i, n) { i.id = String(raw[n].id || "").slice(0, 40); i.r = String(raw[n].r || "").slice(0, 1); i.pin = !!raw[n].pin; });
            return { n: m.n.slice(0, 30), m: /^[blds]$/.test(m.m) ? m.m : "s", w: num(m.w, 3) || 1, done: !!m.done, items: safe };
        }) };
    }
    function key(t) { var d = new Date(t); return "nu:day:" + d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    window.FUEL = { JOBS: JOBS, WORKOUTS: WORKOUTS, answers: answers, GOALS: GOALS, clean: clean, targets: targets, total: total, day: day, plan: plan, key: key };
})();
