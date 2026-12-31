/* Runs the programs in plans.js: the home tile (index.html), the week list (plan.html) and the workout (plan-day.html).
   It builds the same markup as the Ultimate PPL pages, so app.js and gym.js work on it unchanged. */
(function () {
    "use strict";
    var WK = window.WK, PLANS = window.PLANS || [];
    var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var CARD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M12 8.500l3 3.500-3 3.500-3-3.500z" fill="currentColor"/></svg>';
    var ID = { warm: "warm", work: "work", back: "back", drop: "more", pause: "more", cluster: "more", myo: "more", partial: "more", hold: "more" };   // kind of set → field id
    var OPTIONAL = /, optional$/;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function find(id) { return PLANS.filter(function (p) { return p.id === id; })[0] || null; }
    function param(k) { var m = new RegExp("[?&]" + k + "=([a-z0-9]+)").exec(location.search); return m ? m[1] : ""; }
    function phaseOf(p, w) { return p.phases.filter(function (f) { return w >= f.from && w <= f.to; })[0] || null; }
    function dayOf(p, w, d) { var f = phaseOf(p, w), k = f && f.days[d - 1]; var x = k ? p.days[k + "-" + w] || p.days[k] : null; if (x && x.alt && WK.get("pl:test:" + p.id) === "max") { x = x.alt; } if (x && x.fit) { return x.fit(gearFor(p, w, d)); } return x && x.live ? live(p, w, d, x) : x; }   // "d1-4" is d1 in week 4, when weeks differ
    // ---------- programs that go by what you have at home ----------
    function gearNow(p) { var g = WK.get("pl:gear:" + p.id) || ""; return p.gear.map(function (x) { return x[0]; }).filter(function (k) { return g.indexOf(k) >= 0; }).join(""); }
    // A workout with something logged keeps the gear it was started with, saved as "=" and then the letters.
    function gearFor(p, w, d) {
        var at = base(p, w, d), was = WK.get(at + "gear");
        if (was === null || was.charAt(0) !== "=") { return gearNow(p); }
        for (var x = 1; x <= 12; x++) { for (var j = 1; j <= 4; j++) { for (var k = 0; k < 3; k++) { var v = WK.get(at + "ex" + x + "-work" + j + ["-done", "-reps", "-w"][k]); if (v && v !== "false") { return was.slice(1); } } } }
        return gearNow(p);
    }
    function gearText(p, g) { return p.gear.filter(function (x) { return g.indexOf(x[0]) >= 0; }).map(function (x) { return x[1].toLowerCase(); }).join(", ") || "nothing, just floor space"; }
    function gearForm(p) {
        var g = gearNow(p), f = p.phases[0];
        return '<div id="gear"><h2 class="section-title">What do you have?</h2><p class="section-note">Pick any you can use, or none.</p><div class="chip-row" role="group" aria-label="What do you have?">' + p.gear.map(function (x) { return '<button type="button" class="pick-chip" data-gear="' + x[0] + '" aria-pressed="' + (g.indexOf(x[0]) >= 0) + '">' + esc(x[1]) + '</button>'; }).join("") + '</div>' +
            '<p class="section-note" role="status">Set up for: ' + esc(gearText(p, g)) + '.</p><div class="guide"><details class="own"><summary>See the exercises</summary>' + f.days.map(function (k, i) { var day = p.days[k + "-" + f.from].fit(g); return '<h3 class="gear-day">Day ' + (i + 1) + ": " + esc(day.n) + (f.opt === i + 1 ? " (optional)" : "") + '</h3><p class="section-note">' + day.ex.map(function (e) { return esc(e.n); }).join(", ") + '</p>'; }).join("") + '</details></div></div>';
    }
    function wireGear(p) {
        document.getElementById("plan").addEventListener("click", function (e) {
            var b = e.target.closest("[data-gear]"), k = b && b.getAttribute("data-gear"), g = gearNow(p), open;
            if (!b) { return; }
            WK.put("pl:gear:" + p.id, g.indexOf(k) >= 0 ? g.replace(k, "") : g + k);
            open = document.querySelector("#gear details").open;
            document.getElementById("gear").outerHTML = gearForm(p);
            document.querySelector("#gear details").open = open;
            document.querySelector('[data-gear="' + k + '"]').focus({ preventScroll: true });
        });
    }
    function base(p, w, d) { return "pl-" + p.id + "-w" + w + "-d" + d + "-"; }
    function href(p, w, d) { return "plan-day.html?p=" + p.id + "&w=" + w + "&d=" + d; }
    // [ [ field id without its ending, set ], ... ] for one exercise
    function rows(prefix, x, ex) {
        var n = {};
        return ex.s.map(function (s) { var k = ID[s[0]]; n[k] = (n[k] || 0) + 1; return [prefix + "ex" + (x + 1) + "-" + k + n[k], s, n[k]]; });
    }

    // ---------- programs that go by what you did before ----------
    // One logged exercise in an earlier week: { name, sets: [ { ok: got the reps, n, w, e }, ... ] } for the sets you checked off, in order.
    function logged(p, k, d, x, planned, reps) {
        var id = base(p, k, d) + "ex" + (x + 1), out = { name: WK.get(id + "-sub") || "", sets: [] };
        for (var j = 1; j <= 30; j++) {
            if (j > planned && j < 21) { continue; }   // sets you added are numbered from 21
            var a = id + "-work" + j;
            if (WK.get(a + "-done") !== "true") { continue; }
            var n = parseInt(WK.get(a + "-reps"), 10), e = parseFloat(WK.get(a + "-rpe"));
            out.sets.push({ j: j, ok: !(n < reps), n: n || 0, w: parseFloat(WK.get(a + "-w")) || 0, e: e || 0 });
        }
        return out;
    }
    // How far a lift's training max has moved by week w, from how its last sets went.
    function moved(p, w, d, x) {
        var tm = 1, note = "";
        for (var k = 1; k < w; k++) {
            var ex = dayOf(p, k, d).ex[x], a = ex.auto;
            if (!a) { continue; }
            var log = logged(p, k, d, x, a.sets || a.hi, a.reps), last = log.sets.filter(function (s) { return s.j === a.sets; })[0];
            if (!log.sets.length || log.name && log.name !== ex.n) { continue; }
            var ok = log.sets.filter(function (s) { return s.ok; }).length;
            var by = window.SBS.RULES[a.rule](a, { ok: ok, bad: log.sets.length - ok, last: last || null, end: log.sets[log.sets.length - 1].e });
            tm *= 1 + by;
            note = by ? (by > 0 ? "up " : "down ") + Math.abs(Math.round(by * 1000) / 10) + "% after last time" : "same as last time";
        }
        return { tm: tm, note: note };
    }
    // Novice programs: this week's sets and reps depend on whether you got them all last time.
    function ladder(p, w, d, x, ex) {
        var at = { sets: 3, reps: ex.ladder.body ? 5 : 8 }, first = true, give = null;
        for (var k = 1; k < w; k++) {
            var log = logged(p, k, d, x, 5, at.reps), got = log.sets.filter(function (s) { return s.ok && s.j <= 5; }), heavy = Math.max.apply(null, [0].concat(log.sets.map(function (s) { return s.w; })));
            if (!log.sets.length) { continue; }
            if (first && ex.ladder.body && got.length >= 3) { at.reps = Math.max(5, Math.min.apply(null, got.map(function (s) { return s.n || 5; }))); }   // pull-ups start from what you can do
            first = false;
            var all = got.length >= at.sets, next = all ? window.SBS.climb(at, ex.ladder.body) : { sets: at.sets, reps: at.reps, up: false };
            give = { name: log.name || ex.n, w: heavy, up: next.up, why: !all ? "You missed some reps last time, so repeat it." : next.up ? "You finished 5 sets of 12, so add about 10%." : next.reps > at.reps ? "You got every set, so go for more reps with the same weight." : "You got every rep, so add a set with the same weight." };
            at = next;
        }
        return { sets: at.sets, reps: at.reps, give: give };
    }
    // Pull-ups and push-ups: practice reps are a share of your last test, which is the first set of day 1 in a test week.
    function practice(p, w, d, x, ex) {
        var k = ex.skill, best = null;
        k.tests.forEach(function (t) {
            if (t > w || t === w && k.test) { return; }
            var a = base(p, t, 1) + "ex" + (x + 1) + "-work1", n = WK.get(a + "-done") === "true" ? parseInt(WK.get(a + "-reps"), 10) : 0;
            if (n > 0) { best = { n: n, week: t }; }
        });
        var out = {}, what = ex.n.toLowerCase() + "s", s = [];
        Object.keys(ex).forEach(function (q) { out[q] = ex[q]; });
        if (k.test) { s.push(["work", "AMRAP", "Your test"]); } else {
            for (var j = 0; j < k.sets; j++) { s.push(["work", best ? String(Math.max(1, Math.round(best.n * k.share / 100))) : k.share === 50 ? "Half your best" : k.share + "% of best", "Easy"]); }
        }
        out.s = s;
        out.say = best ? (k.test ? "Last test: " + best.n + " " + what + ", in week " + best.week + ". Beat it." : "Based on your week " + best.week + " test: " + best.n + " " + what + ".") : k.test ? "" : "Do the test in week " + k.tests.filter(function (t) { return t <= w; }).pop() + ", day 1 to get your reps here.";
        return out;
    }
    var memo = null;   // the same answer is needed many times while a page is being built
    function live(p, w, d, day) {
        if (!memo) { memo = {}; setTimeout(function () { memo = null; }, 0); }
        var key = p.id + "-" + w + "-" + d;
        if (!memo[key]) {
            memo[key] = { n: day.n, twist: day.twist, ex: day.ex.map(function (ex, x) {
                if (ex.skill) { return practice(p, w, d, x, ex); }
                if (!ex.ladder) { return ex; }
                var at = ladder(p, w, d, x, ex), n = at.sets, s = ex.ladder.warm ? [["warm", ex.ladder.warm + (ex.ladder.warm > 1 ? " sets" : " set")]] : [];
                for (var j = n + 1; j <= 5; j++) { if (WK.get(base(p, w, d) + "ex" + (x + 1) + "-work" + j + "-done") === "true") { n = j; } }   // never hide a set you've logged
                for (j = 0; j < n; j++) { s.push(["work", String(at.reps), ex.ladder.body && w === 1 ? "Or more, same each set" : "Same weight"]); }
                return { n: ex.n, u: ex.u, c: ex.c, t: ex.t, tt: ex.tt, s: s, give: at.give };
            }) };
        }
        return memo[key];
    }

    // ---------- progress ----------
    function week(id, w, d) {
        var p = find(id), f = p && phaseOf(p, w), out = { done: 0, total: 0 };
        if (!f) { return out; }
        f.days.forEach(function (k, i) {
            if (d && d !== i + 1) { return; }
            var was = out.total, had = out.done;
            dayOf(p, w, i + 1).ex.forEach(function (ex, x) {
                rows(base(p, w, i + 1), x, ex).forEach(function (r) {
                    var did = WK.get(r[0] + "-done") === "true";
                    if (r[1][0] === "warm" || !did && (OPTIONAL.test(r[1][2]) || WK.get(r[0] + "-off") === "true")) { return; }
                    out.total++;
                    if (did) { out.done++; }
                });
            });
            if (!d && f.opt === i + 1) { out.total = was + out.done - had; }   // an optional day adds what you did, and never leaves a week unfinished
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
    // Everything the home page says about one workout: its week, and how many of that week's workouts are done.
    function about(p, w, d) {
        var f = phaseOf(p, w), n = 0, s = week(p.id, w, d), last = p.phases[p.phases.length - 1].to;
        var all = f.days.length - (f.opt ? 1 : 0);
        for (var i = 1; i <= f.days.length; i++) { var x = week(p.id, w, i); if (x.done === x.total) { n++; if (i === f.opt) { all++; } } }
        return { href: href(p, w, d), name: dayOf(p, w, d).n, week: "Week " + w + " of " + last, weekNo: w, days: all, daysDone: n, sets: s.total, setsDone: s.done, lifts: dayOf(p, w, d).ex.length };
    }
    function here(link) { var m = /^plan-day\.html\?p=([a-z0-9]+)&w=(\d+)&d=(\d+)$/.exec(link), p = m && find(m[1]); return p && dayOf(p, +m[2], +m[3]) ? about(p, +m[2], +m[3]) : null; }
    // The workout to show on the home page: this one, or the next unfinished one when it's done. Null when nothing is left.
    function next(link) {
        var m = /^plan-day\.html\?p=([a-z0-9]+)&w=(\d+)&d=(\d+)$/.exec(link), p = m && find(m[1]), w = m && +m[2], d = m && +m[3], f, s;
        if (p && (f = phaseOf(p, w)) && f.opt === d) {   // after an optional day, go back to the first workout you haven't done that week
            s = week(p.id, w, d);
            if (s.done && s.done < s.total) { return about(p, w, d); }
            d = 1;
        }
        for (; p && (f = phaseOf(p, w)); w++, d = 1) {
            for (; d <= f.days.length; d++) {
                if (d === f.opt) { continue; }
                s = week(p.id, w, d);
                if (s.done < s.total) { return about(p, w, d); }
            }
        }
        return null;
    }
    // The exercises in each workout of a week, without the optional day. For counting sets on the Muscles page.
    function days(id, w) {
        var p = find(id), f = p && phaseOf(p, w);
        return !f ? [] : f.days.map(function (k, i) { return f.opt === i + 1 ? null : dayOf(p, w, i + 1).ex; }).filter(Boolean);
    }
    window.PLAN = { days: days, stats: stats, week: week, has: has, next: next, here: here };

    function tile(link, attrs, title, sub) {
        return '<a class="tile" href="' + esc(link) + '" ' + attrs + '><span class="tile-check">' + CHECK + '</span><span class="tile-title">' + esc(title) + '</span>' +
            (sub ? '<span class="tile-sub">' + esc(sub) + '</span>' : "") + '<span class="tile-sub" data-sub></span><span class="tile-bar"><span></span></span></a>';
    }

    // ---------- programs that come in several versions, like 3 to 6 days a week ----------
    function versions(p) { return PLANS.filter(function (x) { return x.group && x.group.key === p.group.key; }); }
    // The version to show in a list: the one you're on, then one you've started, then 4 days a week.
    function pickOne(p) {
        var all = versions(p), last = WK.readJSON("lastDay"), m = /[?&]p=([a-z0-9]+)&/.exec(last && String(last.href) || "");
        return all.filter(function (x) { return m && m[1] === x.id; })[0] || all.filter(function (x) { return WK.planLogged(x.id); })[0] || all.filter(function (x) { return x.group.days === 4; })[0] || all[0];
    }
    function programTile(p) { return tile("plan.html?p=" + p.id, 'data-scope="plan" data-ref="' + p.id + '" data-days="' + (p.phases[0].days.length - (p.phases[0].opt ? 1 : 0)) + '"', p.group ? p.group.n : p.n, p.group && p.group.id !== "sbs" && !WK.planLogged(p.id) ? p.group.sub : p.sub); }

    // ---------- home page ----------
    var home = document.querySelector('.tile[data-scope="program"]');
    if (home) {
        var first = PLANS.filter(function (p) { return !p.group || versions(p)[0] === p; }), heads = first.filter(function (p) { return p.group && p.group.id === "sbs"; }), solo = first.filter(function (p) { return heads.indexOf(p) < 0; }).map(function (p) { return p.group ? pickOne(p) : p; }), box = home.parentNode, front = document.getElementById("current");
        if (!front && param("g") === "sbs") {   // the Stronger By Science folder
            home.remove(); document.querySelector('[aria-label="Build a program"]').remove();
            var h1 = document.querySelector(".hero h1"), link = document.querySelector(".back-link"); h1.textContent = "Stronger By Science"; document.title = "Stronger By Science | Marco's Training";
            link.href = "programs.html"; link.lastChild.textContent = "Programs";
            h1.insertAdjacentHTML("afterend", '<p class="hero-lede">Six programs by Greg Nuckols. Your weights go up or down with how you do. The first two get people the best results, by his count.</p>');
            box.innerHTML = heads.map(function (p) { var v = pickOne(p); return programTile(v).replace('<span class="tile-sub">' + esc(v.sub) + '</span>', '<span class="tile-sub">' + esc(p.group.say) + '</span><span class="tile-sub">' + esc(p.group.sub) + '</span>'); }).join("");
        } else {
            var going = heads.map(pickOne).filter(function (p) { return WK.planLogged(p.id) || String((WK.readJSON("lastDay") || {}).href).indexOf("p=" + p.id + "&") > 0; });
            box.setAttribute("data-count", solo.length + heads.length + 2);
            home.insertAdjacentHTML("afterend", solo.concat(going).map(programTile).join(""));
            var dealt = WK.readJSON("card:now");
            if (!front) { box.insertAdjacentHTML("beforeend", '<a class="tile" href="card.html"><span class="tile-icon">' + CARD + '</span><span class="tile-title">C.A.R.D. Workout</span><span class="tile-sub">' + (dealt && dealt.deck ? dealt.at + " of " + dealt.deck.length + " cards done" : "Bodyweight, different every time") + '</span></a>'); }
            if (!front && heads.length) { box.insertAdjacentHTML("beforeend", '<a class="tile" href="programs.html?g=sbs"><span class="tile-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18V6.500a1.500 1.500 0 0 1 1.500-1.500H9l2.500 3h8A1.500 1.500 0 0 1 21 9.500V18a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18z"/></svg></span><span class="tile-title">Stronger By Science</span><span class="tile-sub">' + heads.length + ' programs, 3 to 6 days a week</span></a>'); }
        }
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
    // This week's cardio, with a box to check for each session. It's the same list on every workout that week.
    function cardioList(p, w, phase, d) {   // d: on a workout page, sessions that go with other days are left out
        var n = 0, all = p.cardio && p.cardio[w] || phase.cardio;
        return !all ? "" : '<h2 class="section-title">' + (!p.after ? "Cardio this week" : d ? "After you lift" : "Cardio and stretching this week") + '</h2><ul class="log-list cardio">' + all.map(function (c) {
            var li = "";
            for (var i = 1; i <= c[1]; i++) {
                n++;
                if (c[3] && d && c[3][i - 1] !== d) { continue; }
                li += '<li><span class="row-main"><span class="log-name">' + esc(c[0] + (c[2] && c[1] > 1 && !(c[3] && d) ? " " + i : "")) + '</span>' + (c[2] ? '<span class="row-sub">' + esc(c[2]) + '</span>' : "") + '</span><label class="done"><input type="checkbox" class="cardio-box" id="' + base(p, w, 1) + 'cardio' + n + '-done" aria-label="' + (c[2] ? esc(c[0]) + " " + i : "Cardio " + n) + ' done"><span class="done-box">' + CHECK + '</span></label></li>';
            }
            return li;
        }).join("") + '</ul>';
    }
    function wireCardio() {
        document.querySelectorAll(".cardio-box").forEach(function (b) {
            b.checked = WK.get(b.id) === "true";
            b.addEventListener("change", function () { WK.put(b.id, String(b.checked)); });
        });
    }
    function list(lines) { return '<ul class="nu-tips">' + lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>'; }
    // The buttons that move between versions of a program: days a week, and for some also the kind of split and the time it takes.
    function switcher(p) {
        var g = p.group, all = versions(p);
        function values(list, k) { return list.map(function (v) { return v.group[k]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); }
        function row(title, k, list) {   // each button opens the version most like this one
            var opts = values(list, k);
            return opts.length < 2 ? "" : '<h2 class="section-title">' + title + '</h2><nav class="days-pick' + (k === "days" ? "" : " words") + '" aria-label="' + title + '">' + opts.map(function (x) {
                var best = list.filter(function (v) { return v.group[k] === x; }).sort(function (a, b) { return like(b) - like(a); })[0];
                return '<a href="plan.html?p=' + best.id + '"' + (x === g[k] ? ' aria-current="page"' : "") + (k === "days" ? ' aria-label="' + x + ' days a week"' : "") + '>' + esc(x) + '</a>';
            }).join("") + '</nav>';
        }
        function like(v) { return (v === p ? 4 : 0) + (v.group.kind === g.kind ? 2 : 0) + (v.group.time === g.time ? 1 : 0); }
        var same = all.filter(function (v) { return v.group.days === g.days; });
        return row("Days a week", "days", all) + row(g.ask || "Kind of week", "kind", same) + row("Time per workout", "time", same.filter(function (v) { return v.group.kind === g.kind; }));
    }
    function setTitle(t) { document.querySelector("[data-title]").textContent = t; document.title = t + " | Marco's Training"; }
    // ---------- your one-rep maxes ----------
    function maxForm(p) {
        var m = WK.maxes();
        return '<h2 class="section-title" id="maxes">Your maxes</h2><p class="section-note">' + esc(p.maxnote || "The most you can lift once, in pounds. Your main lifts are worked out from these.") + '</p><ul class="log-list maxes">' +
            p.max.map(function (k) {
                var guess = WK.maxGuess(k);
                return '<li><label class="row-main" for="max-' + k + '"><span class="log-name">' + esc(WK.MAXES[k]) + '</span>' + (guess ? '<span class="row-sub">About ' + guess + ' lb, going by your logged sets</span>' : "") + '</label>' +
                    '<input class="in" id="max-' + k + '" data-max="' + k + '" type="number" inputmode="decimal" min="20" max="1500" step="any" placeholder="lb" value="' + (m[k] || "") + '"></li>';
            }).join("") + '</ul>' + (p.guess ? '<div class="day-actions"><button type="button" class="btn secondary" id="guess">Estimate the blanks</button></div><p class="section-note" id="guess-out" role="status">Uses your logged sets, or a low share of your squat, bench, deadlift or overhead press.</p>' : "") + '<details class="own"><summary>Not sure? Work it out</summary><div class="from-set"><p class="section-note">Use a recent hard set of 6 reps or fewer.</p>' +
            '<div class="pair-in"><label>Weight<input class="in" id="set-w" type="number" inputmode="decimal" min="0" max="1500" step="any" placeholder="lb"></label><label>Reps<input class="in" id="set-n" type="number" inputmode="numeric" min="1" max="6" step="1"></label></div>' +
            '<p class="section-note" id="set-out" role="status"></p></div></details>';
    }
    function wireMaxes() {
        var w = document.getElementById("set-w"), n = document.getElementById("set-n"), out = document.getElementById("set-out");
        document.querySelectorAll("[data-max]").forEach(function (i) {
            i.addEventListener("input", function () {
                var v = parseFloat(i.value), ok = i.value === "" || (v >= 20 && v <= 1500);
                if (ok) { i.removeAttribute("aria-invalid"); } else { i.setAttribute("aria-invalid", "true"); }
                WK.setMax(i.getAttribute("data-max"), v);
            });
        });
        var fill = document.getElementById("guess");
        if (fill) { fill.addEventListener("click", function () {
            var n = 0, need = [];
            p.max.forEach(function (k) {
                var m = WK.maxes(), g = p.guess[k], v = m[k] ? 0 : WK.maxGuess(k) || (g && m[g[0]] ? Math.floor(m[g[0]] * g[1] / 5) * 5 : 0);
                if (v >= 20) { WK.setMax(k, v); document.getElementById("max-" + k).value = v; n++; } else if (!m[k]) { need.push(WK.MAXES[g ? g[0] : k].toLowerCase()); }
            });
            need = need.filter(function (x, i) { return need.indexOf(x) === i; });
            document.getElementById("guess-out").textContent = (n ? "Filled in " + n + ". They're set low on purpose, and your weights correct themselves within a few weeks. " : "") + (need.length ? "Add your " + need.join(", ") + " max first." : n ? "" : "Nothing left to fill in.");
        }); }
        function work() {
            var lb = parseFloat(w.value), r = parseInt(n.value, 10);
            out.textContent = !(lb > 0) || !(r > 0) ? "" : r > 6 ? "Use a set of 6 reps or fewer. Higher reps make the guess less accurate." : "Your max is about " + Math.round((r === 1 ? lb : lb * (1 + r / 30)) / 5) * 5 + " lb.";
        }
        w.addEventListener("input", work); n.addEventListener("input", work);
    }
    if (view === "home") {
        var only = +param("w");
        setTitle(only ? "Week " + only : p.n);
        if (only) {   // one week of a program with several days a week
            var g = phaseOf(p, only);
            if (!g) { lost(); return; }
            var up = document.querySelector(".back-link"); up.href = "plan.html?p=" + p.id; up.lastChild.textContent = "Weeks";
            var pickTest = p.test && p.test.week === only ? p.test : null, chosen = WK.get("pl:test:" + p.id) === "max" ? "max" : "reps";
            document.getElementById("plan").innerHTML = (pickTest ? '<h2 class="section-title">How do you want to test?</h2><p class="section-note">' + esc(pickTest.say) + '</p><div class="days-pick" role="group" aria-label="How do you want to test?">' + pickTest.on.map(function (o) { return '<button type="button" data-test="' + o[0] + '" aria-pressed="' + (o[0] === chosen) + '">' + esc(o[1]) + '</button>'; }).join("") + '</div>' : "") + '<nav class="tiles" aria-label="Workouts">' + g.days.map(function (k, i) {
                return tile(href(p, only, i + 1), 'data-scope="plan-week" data-ref="' + p.id + '" data-week="' + only + '" data-day="' + (i + 1) + '"', "Day " + (i + 1) + ": " + dayOf(p, only, i + 1).n, g.opt === i + 1 ? "Optional, skip it any time" : (dayOf(p, only, i + 1).twist || [""])[0]);
            }).join("") + '</nav>' + (p.instead ? '<nav class="tiles" aria-label="Bodyweight option"><a class="tile" href="' + p.instead[0] + '"><span class="tile-icon">' + CARD + '</span><span class="tile-title">' + esc(p.instead[1]) + '</span><span class="tile-sub">' + esc(p.instead[2]) + '</span></a></nav>' : "") + (p.cardio ? cardioList(p, only, g) : "");
            wireCardio();
            document.querySelectorAll("[data-test]").forEach(function (b) { b.addEventListener("click", function () { WK.put("pl:test:" + p.id, b.getAttribute("data-test")); location.reload(); }); });
            return;
        }
        if (p.group) { setTitle(p.group.n); }
        if (p.group && p.group.id === "sbs") { var out = document.querySelector(".back-link"); out.href = "programs.html?g=sbs"; out.lastChild.textContent = "Stronger By Science"; }
        document.getElementById("plan").innerHTML = '' + (p.about ? '<p class="hero-lede">' + esc(p.about) + '</p>' : "") + (p.group ? switcher(p) : "") + (p.max ? maxForm(p) : "") + (p.gear ? gearForm(p) : "") +
            p.phases.map(function (f) {
                var html = "";
                for (var w = f.from; w <= f.to; w++) {
                    html += tile(f.days.length === 1 ? href(p, w, 1) : "plan.html?p=" + p.id + "&w=" + w, 'data-scope="plan-week" data-ref="' + p.id + '" data-week="' + w + '"', "Week " + w, f.days.length === 1 ? dayOf(p, w, 1).n : "");
                }
                return '<h2 class="section-title">' + esc(f.n) + '</h2>' + (f.cardio ? '<p class="section-note">Cardio each week: ' + esc(cardio(f)) + '</p>' : "") + (f.note ? '<p class="section-note">' + esc(f.note) + '</p>' : "") + '<nav class="tiles" aria-label="' + esc(f.n) + '">' + html + '</nav>';
            }).join("") + (p.guide ? '<h2 class="section-title">How it works</h2><div class="guide">' + p.guide.map(function (t) { return '<details class="own"><summary>' + esc(t[0]) + '</summary>' + list(t[1]) + '</details>'; }).join("") + '</div>' : "") +
            '<div class="day-actions">' + (p.mine ? '<a class="btn secondary" href="build.html?id=' + p.id + '">Change this program</a>' : "") + '<button type="button" class="btn plain-red" id="restart" data-plan="' + p.id + '" data-name="' + esc(p.n) + '">Restart program</button>' + (p.mine ? '<button type="button" class="btn plain-red" id="delete-plan" data-plan="' + p.id + '" data-name="' + esc(p.n) + '">Delete program</button>' : "") + '</div>' +
            '<p class="section-note center">Clears your logged sets so you can start again from week 1. Your records stay.</p>' +
            (p.note ? '<p class="section-note">' + esc(p.note) + '</p>' : "") +
            '<p class="section-note">' + (p.own ? esc(p.own) + '</p>' : (p.mine && !p.by ? "You built this one in the app. If you have pain or a health condition, check with a doctor before you start." : (p.mine ? "You built this one, with days from " : "Program by ") + esc(p.by) + '. This is an unofficial personal tracker, not affiliated with or endorsed by its creators.') + '</p>');
        if (p.max) { wireMaxes(); }
        if (p.gear) { wireGear(p); }
        return;
    }

    // ---------- workout ----------
    var w = +param("w"), d = +param("d"), day = dayOf(p, w, d), phase = day && phaseOf(p, w);
    if (!day) { lost(); return; }
    var VIDEO = {};
    (window.EXERCISE_LIBRARY || []).forEach(function (e) { VIDEO[e.n] = e.u; });
    function video(n) { return VIDEO[n] || window.PPL_DAYS && window.PPL_DAYS.video[n] || "https://www.youtube.com/results?search_query=" + encodeURIComponent(n + " form"); }
    function restText(t) { return t % 60 ? (t > 60 ? Math.floor(t / 60) + " min " : "") + t % 60 + " sec" : t / 60 + " min"; }
    // Your weak point carries over from the same workout in an earlier week, or else from your latest workout that has one.
    function pickWeak(ex) {
        function saved(k, i) {
            var was = dayOf(p, k, i), found = "";
            (was ? was.ex : []).forEach(function (e, x) { if (e.n === ex.n) { found = WK.get(base(p, k, i) + "ex" + (x + 1) + "-sub") || ""; } });
            return ex.u.indexOf(found) >= 0 ? found : "";
        }
        var k, i, s;
        for (k = w; k >= 1; k--) { s = saved(k, d); if (s) { return s; } }
        for (k = w; k >= 1; k--) { for (i = k === w ? d - 1 : phaseOf(p, k).days.length; i >= 1; i--) { s = saved(k, i); if (s) { return s; } } }
        return ex.n;
    }
    // A swap you picked in an earlier week carries over until you change it.
    function pick(ex, x) {
        if (ex.groups) { return pickWeak(ex); }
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
        var rest = s[3] !== undefined ? s[3] : next === "drop" || next === "myo" || next === "partial" ? 0 : next === "pause" ? 30 : ex["with"] && ex["with"][0] === "first" && !ex["with"][2] ? 0 : ex.t, rpe = /^RPE ([\d.–-]+)(?:, optional)?$/.exec(s[2] || ""), pct = /^([\d.]+)% of max(?:, optional)?$/.exec(s[2] || "");
        if (s[5]) { pct = [0, s[5].pct]; rpe = s[5].rpe ? [0, s[5].rpe] : null; }   // sets whose label says something else
        var reps = s[1] || WORDS[kind][0], name = kind === "warm" ? "Warm-up " + r[2] : kind === "work" || kind === "cluster" ? "Set " + num : WORDS[kind][1] + " " + r[2];
        var head = '<span class="set-num">' + num + '</span><div class="target"><span class="reps">' + esc(/^[\d–+]+$/.test(reps) ? reps + (reps === "1" ? " rep" : " reps") : reps) + '</span><span class="goal">' + esc(s[2] || WORDS[kind][1]) + '</span></div>';
        var tick = '<label class="done"><input type="checkbox"' + (kind === "warm" ? "" : ' class="work-checkbox"' + (OPTIONAL.test(s[2]) ? ' data-optional' : "")) + ' id="' + id + '-done" onchange="saveData(this)" aria-label="' + esc(name) + ' done"><span class="done-box">' + CHECK + '</span></label>';
        if (kind === "hold") {
            return '<div class="set work hold" data-rest="' + (kind === "hold" ? ex.t : rest) + '" data-kind="hold">' + head + '<div class="hold-cell"><button type="button" class="hold-btn" data-hold="' + s[3] + '">Start ' + s[3] + 's</button></div>' + tick + '</div>';
        }
        return '<div class="set ' + (kind === "warm" ? "warm" : "work") + '"' + (kind === "warm" || kind === "work" ? "" : ' data-kind="' + kind + '"') + ' data-rest="' + rest + '"' + (kind === "work" && ex.up ? ' data-reps="' + stepDown(r, all) + '"' : "") + (s[4] ? ' data-less="' + s[4] + '"' : "") + (pct ? ' data-pct="' + Math.round(pct[1] * 10) / 1000 + '"' : "") + '>' + head +
            '<input type="number" class="field weight-input" id="' + id + '-w" inputmode="decimal" step="any" min="0" placeholder="lbs" oninput="saveData(this)" aria-label="' + esc(name) + ' weight in pounds">' +
            '<input type="number" class="field rpe-field" id="' + id + '-rpe" inputmode="none" readonly min="1" max="10" step="0.5" placeholder="RPE" data-goal="' + (rpe ? rpe[1].replace("–", "-") : "") + '" oninput="saveData(this)" aria-label="' + esc(name) + ' RPE, 1 to 10">' + tick + '</div>';
    }
    // "3-1-1-0" in words: lowering, pause at the bottom, lifting, squeeze at the top.
    function tempo(t) {
        var say = ["lower", "pause", "lift", "squeeze"];
        return t.split("-").map(function (n, i) { return n === "0" ? "" : say[i] + " " + n; }).filter(Boolean).join(", ").replace(/\d/, "$& sec");
    }
    // Your best set of an exercise on this day in an earlier week, for a program that asks you to beat it.
    function best(k, x, name) {
        var was = dayOf(p, k, d), top = null;
        if (!was || !was.ex[x] || (WK.get(base(p, k, d) + "ex" + (x + 1) + "-sub") || was.ex[x].n) !== name) { return ""; }
        rows(base(p, k, d), x, was.ex[x]).forEach(function (r) {
            var lb = parseFloat(WK.get(r[0] + "-w")), n = parseInt(WK.get(r[0] + "-reps"), 10);
            if (r[1][0] === "work" && WK.get(r[0] + "-done") === "true" && lb > 0 && n > 0 && (!top || lb > top[0] || lb === top[0] && n > top[1])) { top = [lb, n]; }
        });
        return top ? "Week " + k + " best: " + top[0] + " lb × " + top[1] : "";
    }
    function lift(ex, x) {
        var auto = ex.max && p.group && p.group.id === "sbs" ? moved(p, w, d, x) : null, give = ex.give && ex.give.w > 0 ? ex.give : null;
        var id = base(p, w, d) + "ex" + (x + 1), now = pick(ex, x), pair = ex["with"], all = rows(base(p, w, d), x, ex);
        var opts = [ex.n].concat(ex.u || []);
        function option(n) { return '<option value="' + esc(n) + '" data-url="' + esc(n === ex.n && ex.v || video(n)) + '"' + (n === now ? " selected" : "") + '>' + esc(n) + '</option>'; }
        var past = ex.ref ? best(ex.ref, x, now) : ex.say || "";
        return '<article class="lift" data-rest="' + ex.t + '"' + (ex.up ? ' data-climb="1"' : "") + (ex.free ? ' data-free="1"' : "") + (ex.easy ? ' data-easy="' + ex.easy + '"' : "") + (ex.max ? ' data-max="' + ex.max + '" data-maxfor="' + esc(ex.n) + '"' : "") + (auto ? ' data-tm="' + auto.tm + '" data-step="' + ex.step + '" data-moved="' + esc(auto.note) + '"' : "") + (give ? ' data-give="' + give.w + '" data-maxfor="' + esc(give.name) + '"' + (give.up ? ' data-up="1"' : "") + ' data-moved="' + esc(give.why) + '"' : "") + '><div class="lift-head"><div class="swap' + (opts.length > 1 ? "" : " single") + '">' +
            '<select class="swap-dropdown" id="' + id + '-sub" data-link-target="' + id + '-link" onchange="saveData(this)" aria-label="Exercise (swap for a substitution)">' +
            (ex.groups ? '<option value="' + esc(ex.n) + '" data-url="">' + esc(ex.pick) + '</option>' + ex.groups.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(option).join("") + '</optgroup>'; }).join("") : opts.map(option).join("")) + '</select></div></div>' +
            '<div class="lift-meta"><span class="chip">' + (pair && pair[0] === "first" && !ex.tt ? "No rest" : "Rest ~" + (ex.tt ? ex.tt + (/[a-z]/.test(ex.tt) ? "" : " min") : restText(ex.t))) + '</span><span class="chip last" hidden></span>' +
            '<a href="#" target="_blank" rel="noopener" class="yt-btn" id="' + id + '-link"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Form</a></div>' +
            (pair ? '<p class="pair">' + esc(pair[2] ? "Superset: after each set, rest " + pair[2] + ", then " + (pair[0] === "first" ? "do " : "go back to ") + pair[1] + "." : pair[0] === "first" ? "Superset: after each set, go straight to " + pair[1] + "." : "Superset: do each set right after " + pair[1] + ", then rest.") + '</p>' : "") +
            (ex.p ? '<p class="tempo"><strong>Tempo ' + esc(ex.p) + '</strong> ' + esc(tempo(ex.p)) + '</p>' : "") +
            (ex.groups ? '<p class="tempo" data-tips="' + esc(JSON.stringify(ex.tips)) + '" hidden></p>' : "") +
            (past ? '<p class="pair" data-past="' + esc(now) + '">' + esc(past) + '</p>' : "") + (ex.c ? '<p class="lift-note">' + esc(ex.c) + '</p>' : "") + '<div class="sets" role="group" aria-label="Sets">' +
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
    window.PLAN_EASY = p.easy ? new RegExp("^pl-" + p.id + "-w(?:" + p.easy.join("|") + ")-") : null;   // lighter weeks don't set the weight for the weeks after
    window.PLAN_RAMP = p.ramp || 0;   // the program has its own way of warming up
    if (p.gear) {
        window.PLAN_LOCK = function () { WK.put(base(p, w, d) + "gear", "=" + used); };
        var used = gearFor(p, w, d), later = used !== gearNow(p);
    }
    var html = (p.gear ? '<p class="section-note gear-line">Set up for: ' + esc(gearText(p, used)) + '. ' + (later ? "You started this workout with that, so it stays. " : "") + '<a href="plan.html?p=' + p.id + '#gear">' + (later ? "See your setup" : "Change") + '</a></p>' : "") + (p.warm ? '<details class="own first-up"><summary>Warm up first' + (p.warmFor ? ' (' + esc(p.warmFor) + ')' : "") + '</summary>' + list(p.warm) + '<p class="section-note">Then do each exercise\'s own warm-up sets. The barbell button works out the weights.</p></details>' : "") + (day.twist ? '<section class="twist"><h2>Today\'s twist: ' + esc(day.twist[0]) + '</h2><p>' + esc(day.twist[2]) + '</p><ul>' + day.twist[3].map(function (n) { return '<li>' + esc(n) + '</li>'; }).join("") + '</ul><p class="twist-by">From ' + esc(day.twist[1]) + '</p></section>' : "") + '<main class="lifts">' + day.ex.map(lift).join("") + '</main>';
    html += cardioList(p, w, phase, d);
    document.getElementById("plan").innerHTML = html;
    if (p.max) { body.setAttribute("data-maxpage", "plan.html?p=" + p.id + "#maxes"); }
    document.querySelectorAll("[data-tips]").forEach(function (tip) {   // how to do the weak point exercise you chose
        var art = tip.closest(".lift"), sel = art.querySelector("select"), tips = JSON.parse(tip.getAttribute("data-tips"));
        function show() { tip.textContent = tips[sel.value] || ""; tip.hidden = !tips[sel.value]; art.querySelector(".yt-btn").hidden = !sel.selectedIndex; }
        sel.addEventListener("change", show); show();
    });
    wireCardio();
    document.querySelectorAll("[data-past]").forEach(function (e) {   // that best was for the exercise shown, so hide it if you swap
        var sel = e.closest(".lift").querySelector("select");
        sel.addEventListener("change", function () { e.hidden = sel.value !== e.getAttribute("data-past"); });
    });
})();
