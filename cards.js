/* The C.A.R.D. Workout by Jeff Nippard: deal some cards, and each one tells you the exercise and the reps.
   The rules follow his guide. The wording, cues, videos and swaps are this app's.
     card:now    the deal you're in the middle of: { t, deck: ["7h", ...], at, gear, sets: [ { c, x, w, n, t } ] }
     card:opts   how you like it: { deal, gear, swap: { "s1": exercise }, w: { exercise: last weight } }
   Finished sets go in the workout history like any other workout, as wk:card-<when it started>. */
(function () {
    "use strict";
    var WK = window.WK, root = document.getElementById("card"), LIB = {};
    (window.EXERCISE_LIBRARY || []).forEach(function (e) { LIB[e.n] = e; });
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

    // Each suit goes through its 4 exercises in order. [ with dumbbells, with nothing, other choices, cue, "leg" or "arm" when reps are per side ]
    var JUGS = "No dumbbells? Milk jugs, water bottles or a loaded backpack work.";
    var SUITS = {
        s: { n: "Push", mark: "♠", name: "spades", list: [
            ["Push-Up", "", ["Incline Push-Up", "Kneeling Modified Push-Up", "Decline Push-Up"], "Too hard? Drop to your knees or put your hands on a couch. Too easy? Lower slower."],
            ["Pike Push-Up", "", ["Decline Push-Up", "Incline Push-Up"], "Hips high, and lower the top of your head toward the floor."],
            ["Standing DB Shoulder Press", "", ["Seated DB Shoulder Press", "Pike Push-Up"], "Glutes tight, no leaning back. " + JUGS],
            ["DB Lateral Raise", "", ["Cable Lateral Raise"], "Lead with your elbows. " + JUGS + " Or stand in a doorway and push out against the frame, holding a second for each rep."]] },
        c: { n: "Pull", mark: "♣", name: "clubs", list: [
            ["Pull-Up", "", ["Chin-Up", "Inverted Row", "Lat Pulldown"], "Can't get them all at once? Break them up with short breaths until you've done the lot, or use a band."],
            ["Single-Arm DB Row", "Inverted Row", ["Inverted Row", "Cable Seated Row"], "", "arm"],
            ["Bent-Over Reverse DB Flye", "", ["Reverse Pec Deck", "Band Pull-Apart"], "Bend over, arms wide, no swinging. " + JUGS],
            ["DB Upright Row", "", ["Cable Upright Row"], "Stop when your upper arms are level with the floor. " + JUGS]] },
        h: { n: "Legs", mark: "♥", name: "hearts", list: [
            ["Walking Lunge", "", ["Bodyweight Reverse Lunge", "DB Lunge"], "Long steps, push through your front heel. A backpack adds weight.", "leg"],
            ["Bulgarian Split Squat", "", ["Bodyweight Reverse Lunge", "DB Step-Up"], "Back foot on a chair or bench.", "leg"],
            ["Single-Leg Hip Thrust", "", ["Glute Bridge", "Barbell Hip Thrust"], "Shoulders on a couch or bench. Squeeze hard at the top.", "leg"],
            ["Nordic Ham Curl", "", ["Sliding Leg Curl", "Glute Bridge"], "Hook your feet under something heavy and lower as slowly as you can. Push off the floor to get back up."]] },
        d: { n: "Isolation", mark: "♦", name: "diamonds", list: [
            ["DB Curl", "", ["Hammer Curl", "EZ-Bar Curl"], "Both arms at once. " + JUGS + " With nothing at all, curl slowly and squeeze as hard as you can."],
            ["DB Floor Skull Crusher", "Close-Grip Push-Up", ["Close-Grip Push-Up", "Rope Pushdown"], "Elbows stay in."],
            ["Bicycle Crunch", "", ["Reverse Crunch", "Crunch"], "Slow, and twist from your ribs."],
            ["Standing Calf Raise", "", ["Leg Press Toe Press"], "Pause at the top. Hold something heavy if you can."]] }
    };
    var FACE = { J: "Jack", Q: "Queen", K: "King", A: "Ace" }, REST = 120;
    function rank(c) { return c.slice(0, -1); }
    function suit(c) { return c.slice(-1); }
    function reps(c) { var r = rank(c); return r === "A" ? 0 : FACE[r] ? 20 : +r + 10; }
    function shuffled() {
        var all = [], out = [], n;
        "schd".split("").forEach(function (s) { ["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"].forEach(function (r) { all.push(r + s); }); });
        while (all.length) {
            n = 0;
            if (window.crypto && crypto.getRandomValues) { var b = new Uint32Array(1); crypto.getRandomValues(b); n = b[0] % all.length; } else { n = Math.floor(Math.random() * all.length); }
            out.push(all.splice(n, 1)[0]);
        }
        return out;
    }
    // ---------- what's saved ----------
    function opts() {
        var o = WK.readJSON("card:opts") || {};
        return { deal: [10, 20, 30].indexOf(o.deal) >= 0 ? o.deal : 20, gear: o.gear === "none" ? "none" : "db", swap: o.swap && typeof o.swap === "object" ? o.swap : {}, w: o.w && typeof o.w === "object" ? o.w : {} };
    }
    function setOpts(change) { var o = opts(); Object.keys(change).forEach(function (k) { o[k] = change[k]; }); WK.put("card:opts", JSON.stringify(o)); }
    function current() {
        var g = WK.readJSON("card:now");
        return g && g.t > 0 && Array.isArray(g.deck) && g.deck.length && g.deck.every(function (c) { return /^(?:[2-9]|10|[JQKA])[schd]$/.test(c); }) && g.at >= 0 && g.at <= g.deck.length && Array.isArray(g.sets) ? g : null;
    }
    function id(g) { return "card-" + g.t; }
    function save(g) {
        WK.put("card:now", JSON.stringify(g));
        if (!g.sets.length) { WK.drop("wk:" + id(g)); return; }
        // "back" keeps these tired, no-rest sets out of your weight suggestions, while still counting toward records
        WK.put("wk:" + id(g), JSON.stringify({ t: g.t, u: Date.now(), l: "C.A.R.D. Workout", p: "card.html", q: g.deck.filter(reps).length, s: g.sets.map(function (s) { return { i: id(g) + "-back" + (s.c + 1) + "-done", x: s.x, w: s.w, n: s.n, e: "", t: s.t }; }) }));
    }
    function choices(key, gear) {
        var m = SUITS[key.charAt(0)].list[key.charAt(1) - 1], first = gear === "none" && m[1] || m[0];
        return [first].concat([m[0]].concat(m[2]).filter(function (n, i, all) { return n !== first && all.indexOf(n) === i; }));
    }
    // The exercise for the card at this place in the deck: how many of its suit came before it decides which of the 4.
    // Aces are a rest, so they don't use up a turn.
    function move(g, at) {
        var s = suit(g.deck[at]), before = g.deck.slice(0, at).filter(function (c) { return suit(c) === s && reps(c); }).length, key = s + (before % 4 + 1), all = choices(key, g.gear), want = opts().swap[key], m = SUITS[s].list[before % 4], n = all.indexOf(want) >= 0 ? want : all[0];
        return { key: key, n: n, all: all, cue: n === m[0] || n === m[1] ? m[3] : "", side: /Lunge|Split Squat|Single-Leg|Step-Up/.test(n) ? "each leg" : /Single-Arm/.test(n) ? "each arm" : "" };
    }
    function video(n) { return LIB[n] ? LIB[n].u : "https://www.youtube.com/results?search_query=" + encodeURIComponent(n + " form"); }
    function loaded(n) { return !LIB[n] || LIB[n].q !== "body" || /Lunge|Split Squat|Calf|Pull-Up|Chin-Up|Hip Thrust|Step-Up/.test(n); }

    // ---------- the pages ----------
    var count = document.querySelector("[data-progress-text]"), bar = document.querySelector("[data-progress-bar]");
    function top(done, all) { count.innerHTML = all ? "<strong>" + done + "</strong> of " + all + " cards" : ""; bar.style.width = (all ? done / all * 100 : 0) + "%"; }
    function title(show) { document.querySelector(".hero").hidden = !show; }
    function picks(name, list, on) { return '<div class="days-pick" role="group" aria-label="' + esc(name) + '">' + list.map(function (x) { return '<button type="button" data-' + x[2] + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + esc(x[1]) + '</button>'; }).join("") + '</div>'; }
    function start() {
        var o = opts(), past = WK.workouts().filter(function (r) { return /^card-/.test(r.id); }), last = past[past.length - 1];
        title(true); top(0, 0);
        root.innerHTML = '<h2 class="section-title">How many cards?</h2>' + picks("How many cards", [[10, "10", "deal"], [20, "20", "deal"], [30, "30", "deal"]], o.deal) +
            '<p class="section-note">20 is the standard workout. Go with 10 when you\'re short on time.</p>' +
            '<h2 class="section-title">What have you got?</h2>' + picks("Equipment", [["db", "Dumbbells", "gear"], ["none", "Nothing", "gear"]], o.gear) +
            '<div class="day-actions"><button type="button" class="btn" data-start>Shuffle and deal</button></div>' +
            (last ? '<p class="section-note center">Last time, ' + esc(WK.ago(last.t).replace(/^[TY]/, function (c) { return c.toLowerCase(); })) + ": " + plural(last.s.length, "set") + ", " + WK.commas(WK.reps(last)) + " reps</p>" : "") +
            '<h2 class="section-title">How it works</h2><div class="guide"><details class="own"><summary>The rules</summary><ul class="nu-tips"><li>Spades are push, clubs are pull, hearts are legs and diamonds are isolation.</li><li>Do the card\'s number plus 10. Jacks, queens and kings are 20.</li><li>Aces are 2 minutes of rest. That\'s the only rest you get.</li><li>Each suit has 4 exercises. Every new card of that suit moves to the next one.</li></ul></details>' +
            '<details class="own"><summary>Getting more out of it</summary><ul class="nu-tips"><li>Control every rep on the way down and use your full range.</li><li>Think about the muscle you\'re working.</li><li>If a set is too easy, slow down and squeeze harder. It should feel hard by the end, but it doesn\'t need to be all out.</li><li>One workout when you\'re bored, or 3 to 5 days a week. Both work.</li></ul></details>' +
            '<details class="own"><summary>Change the exercises</summary>' + Object.keys(SUITS).map(function (s) {
                return '<h3 class="suit-head ' + s + '">' + SUITS[s].mark + " " + SUITS[s].n + '</h3><ul class="log-list">' + SUITS[s].list.map(function (m, i) {
                    var key = s + (i + 1), all = choices(key, o.gear), on = all.indexOf(o.swap[key]) >= 0 ? o.swap[key] : all[0];
                    return '<li><label class="row-main" for="sw-' + key + '"><span class="row-sub">' + (i + 1) + '</span></label><select class="in" id="sw-' + key + '" data-swap="' + key + '" aria-label="' + SUITS[s].n + " exercise " + (i + 1) + '">' + all.map(function (n) { return '<option' + (n === on ? " selected" : "") + '>' + esc(n) + '</option>'; }).join("") + '</select></li>';
                }).join("") + '</ul>';
            }).join("") + '</details></div>' +
            '<p class="section-note">Workout by Jeff Nippard. This is an unofficial personal tracker, not affiliated with or endorsed by him. The form cues, videos and swaps are the app\'s. If you have pain or a health condition, check with a doctor before you start.</p>';
    }
    function face(c) {
        var r = rank(c), s = suit(c), corner = '<span class="corner">' + r + '<i>' + SUITS[s].mark + '</i></span>';
        return '<div class="playing ' + s + '" role="img" aria-label="' + (FACE[r] || r) + " of " + SUITS[s].name + '">' + corner + '<span class="pip">' + (FACE[r] && r !== "A" ? r : SUITS[s].mark) + '</span>' + corner.replace("corner", "corner flip") + '</div>';
    }
    function play(g) {
        title(false); top(g.at, g.deck.length);
        if (g.at >= g.deck.length) { finish(g); return; }
        var c = g.deck[g.at], n = reps(c), back = g.at ? '<button type="button" class="btn secondary" data-undo>Back a card</button>' : "", end = '<button type="button" class="btn plain-red" data-end>End workout</button>';
        if (!n) {
            root.innerHTML = '<div class="table">' + face(c) + '</div><div class="deal"><h1>Rest</h1><p class="deal-reps">2 minutes</p><p class="lift-note">Breathe, drink some water, and get ready for the next one.</p></div><div class="day-actions"><button type="button" class="btn" data-next>Next card</button>' + back + end + '</div>';
            return;
        }
        var m = move(g, g.at), w = opts().w[m.n];
        root.innerHTML = '<div class="table">' + face(c) + '</div><div class="deal"><p class="hero-context">' + SUITS[suit(c)].n + '</p><h1>' + esc(m.n) + '</h1><p class="deal-reps">' + n + " reps" + (m.side ? " " + m.side : "") + '</p>' + (m.cue ? '<p class="lift-note">' + esc(m.cue) + '</p>' : "") +
            '<div class="deal-links"><a class="yt-btn" href="' + esc(video(m.n)) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Form</a><select class="in" data-now="' + m.key + '" aria-label="Swap this exercise">' + '<option value="" selected>Swap</option>' + m.all.filter(function (x) { return x !== m.n; }).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join("") + '</select></div>' +
            '<div class="pair-in"><label>Reps you did<input class="in" id="c-n" type="number" inputmode="numeric" min="0" max="999" step="1" value="' + n + '"></label>' + (loaded(m.n) ? '<label>Weight, if any<input class="in" id="c-w" type="number" inputmode="decimal" min="0" max="2000" step="any" placeholder="lb" value="' + (w > 0 ? w : "") + '"></label>' : "") + '</div></div>' +
            '<div class="day-actions"><button type="button" class="btn" data-next>Done, next card</button>' + back + end + '</div>';
    }
    function finish(g) {
        WK.drop("card:now"); awake(false); title(false); top(g.deck.length, g.deck.length);
        if (window.DAY && DAY.stopRest) { DAY.stopRest(); }
        var by = {}, total = 0, mins = g.sets.length ? Math.max(1, Math.round((g.sets[g.sets.length - 1].t - g.t) / 6e4)) : 0, best = WK.recordsIn(id(g));
        g.sets.forEach(function (s) { var k = suit(g.deck[s.c]); by[k] = (by[k] || 0) + (s.n || 0); total += s.n || 0; });
        if (!g.sets.length) { WK.drop("wk:" + id(g)); start(); return; }
        root.innerHTML = '<div class="summary"><div class="summary-hero"><p class="summary-kicker">C.A.R.D. Workout done</p><p class="summary-total">' + WK.commas(total) + ' <small>reps</small></p><p class="summary-like">' + plural(g.sets.length, "set") + " in " + plural(mins, "minute") + '</p></div><ul class="log-list">' +
            Object.keys(SUITS).filter(function (s) { return by[s]; }).map(function (s) { return '<li><span class="log-name">' + SUITS[s].mark + " " + SUITS[s].n + '</span><span class="log-meta">' + by[s] + ' reps</span></li>'; }).join("") + '</ul>' +
            (best.length ? '<h3>New records</h3><ul class="log-list">' + WK.topRecords(best).map(function (f) { return '<li><span class="log-name">' + esc(f.x) + '</span><span class="log-meta">' + esc(WK.setText(f.w, f.n, f.x)) + '</span></li>'; }).join("") + '</ul>' : "") +
            '<div class="day-actions"><a class="btn" href="index.html">Done</a><button type="button" class="btn secondary" data-again>Deal again</button></div></div>';
        window.scrollTo(0, 0);
    }
    // Keeps the screen on while cards are out, if that's on in Settings.
    var lock = null;
    function awake(on) {
        if (!on) { if (lock) { lock.release(); lock = null; } return; }
        if (lock || !WK.opts().awake || !navigator.wakeLock || document.visibilityState !== "visible") { return; }
        navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }, function () { /* low battery or not allowed */ });
    }
    document.addEventListener("visibilitychange", function () { if (current()) { awake(true); } });

    function go(g) { play(g); awake(true); window.scrollTo(0, 0); if (g.at < g.deck.length && !reps(g.deck[g.at]) && window.DAY && DAY.rest) { DAY.rest(REST, "Rest"); } }
    root.addEventListener("click", function (e) {
        var b = e.target.closest("button"), g = current(); if (!b) { return; }
        if (b.dataset.deal) { setOpts({ deal: +b.dataset.deal }); start(); }
        else if (b.dataset.gear) { setOpts({ gear: b.dataset.gear }); start(); }
        else if (b.hasAttribute("data-start")) { g = { t: Date.now(), deck: shuffled().slice(0, opts().deal), at: 0, gear: opts().gear, sets: [] }; save(g); go(g); }
        else if (b.hasAttribute("data-again")) { start(); window.scrollTo(0, 0); }
        else if (!g) { start(); }
        else if (b.hasAttribute("data-next")) {
            var n = document.getElementById("c-n"), w = document.getElementById("c-w");
            if (n) {
                if (!n.reportValidity() || w && !w.reportValidity()) { return; }
                var x = move(g, g.at).n, lb = w ? parseFloat(w.value) || 0 : 0, o = opts().w, did = n.value === "" ? reps(g.deck[g.at]) : parseInt(n.value, 10);
                if (w) { if (lb) { o[x] = lb; } else { delete o[x]; } setOpts({ w: o }); }
                g.sets = g.sets.filter(function (s) { return s.c !== g.at; });
                if (did > 0) { g.sets.push({ c: g.at, x: x, w: lb, n: did, t: Date.now() }); }
            } else if (window.DAY && DAY.stopRest) { DAY.stopRest(); }
            g.at++; save(g); go(g);
        } else if (b.hasAttribute("data-undo")) {
            g.at--; g.sets = g.sets.filter(function (s) { return s.c !== g.at; }); if (window.DAY && DAY.stopRest) { DAY.stopRest(); } save(g); play(g); window.scrollTo(0, 0);
        } else if (b.hasAttribute("data-end")) {
            if (!b.classList.contains("is-armed")) { b.classList.add("is-armed"); b.textContent = g.sets.length ? "Tap again to finish here" : "Tap again to end"; setTimeout(function () { b.classList.remove("is-armed"); b.textContent = "End workout"; }, 4500); return; }
            finish(g);
        }
    });
    root.addEventListener("change", function (e) {
        var key = e.target.getAttribute("data-swap") || e.target.getAttribute("data-now"), o = opts().swap; if (!key || !e.target.value) { return; }
        o[key] = e.target.value; setOpts({ swap: o });
        if (e.target.hasAttribute("data-now")) { play(current()); }
    });
    var g = current();
    if (g) { play(g); awake(true); } else { start(); }
    window.CARDS = { SUITS: SUITS, reps: reps, shuffled: shuffled, move: move };
})();
