/* Marco's Training: shared behaviour for every page. Needs data.js, which does the saving.
   Everything you log is saved in this browser (localStorage), keyed by each field's id. */
(function () {
    "use strict";

    var WK = window.WK, readJSON = WK.readJSON;
    var store = { get: WK.get, set: WK.put };

    var PAGE = (document.body && document.body.dataset.page) || location.pathname.split("/").pop();
    // This workout's id in the history. Pages of the PPL program get a new one each time the program is restarted.
    var WORKOUT = /^(?:custom|plan)-day\.html/.test(PAGE) ? PAGE : WK.pplId(PAGE);

    // ---------- RPE helpers ----------
    var RPE_TEXT = {
        10: "Max effort, nothing left",
        9: "1 rep left in the tank",
        8: "2 reps left",
        7: "3 reps left, bar still moves fast",
        6: "4 reps left",
        5: "5 or more reps left",
        4: "Easy, warm-up pace",
        3: "Very easy",
        2: "Barely working",
        1: "Almost no effort"
    };
    function hue(v) { return Math.max(0, Math.min(210, 210 - (v - 1) * (210 / 9))); }
    function parseGoal(s) {
        var m = /^(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?$/.exec((s || "").trim());
        if (!m) { return null; }
        var lo = parseFloat(m[1]), hi = m[2] ? parseFloat(m[2]) : lo;
        return [lo, hi];
    }
    function renderRpe(el) {
        el.classList.remove("is-set", "is-invalid");
        el.removeAttribute("aria-invalid");
        if (el.value === "") { return; }
        var v = parseFloat(el.value);
        if (isNaN(v) || v < 1 || v > 10) {
            el.classList.add("is-invalid");
            el.setAttribute("aria-invalid", "true");
            return;
        }
        el.style.setProperty("--h", hue(v));
        el.classList.add("is-set");
    }

    // ---------- public hooks used by the page markup ----------
    window.updateLink = function (select) {
        var link = document.getElementById(select.getAttribute("data-link-target"));
        var opt = select.options[select.selectedIndex];
        var url = opt && opt.getAttribute("data-url");
        if (link && url) { link.href = url; }
        if (opt) { select.classList.toggle("is-long", opt.text.length > 25); }   // smaller type, so long names fit
    };

    // The home page shows the program you last ticked a set in. Just looking at a workout doesn't change it.
    // Pages that are the same file with different contents (Design your own program) say where "resume" should go.
    function markCurrent() {
        store.set("lastDay", JSON.stringify({ href: document.body.dataset.resume || PAGE, label: document.body.dataset.label || "", t: Date.now() }));
    }
    window.saveData = function (el) {
        if (window.PLAN_LOCK) { window.PLAN_LOCK(); }   // remembers what you had when you started (see gearFor in plan.js)
        var lift = el.closest(".lift"), set = el.closest(".set");
        if (el.type === "checkbox") {
            if (el.checked && set && set.classList.contains("work") && !hasWeight(lift, set)) { el.checked = false; return; }
            store.set(el.id, el.checked);
            if (el.checked) { markCurrent(); }
            if (el.checked && set && set.matches(".work, .warm")) { onSetDone(el); }
            if (set && el.checked) { recordHistory(set); }
        } else {
            store.set(el.id, el.value);
            if (el.tagName === "SELECT") {
                window.updateLink(el);
                if (lift) { renderLast(lift); refreshHints(lift); }
            } else {
                if (el.classList.contains("rpe-field")) { renderRpe(el); }
                var box = set && set.querySelector("input[type=checkbox]");
                if (set && box && box.checked) { recordHistory(set); }
                if (el.classList.contains("weight-input") && el.value !== "") { stopAsking(set); }
                if (lift && el.classList.contains("weight-input")) { refreshHints(lift); }
            }
        }
        if (lift) {
            saveWorkout();
            renderRecords(el.type === "checkbox" && el.checked ? el : null);
        }
        updateProgress();
    };

    // A lift done with weights needs one before it's checked off. Checking it a second time leaves it blank on purpose.
    function hasWeight(lift, set) {
        var w = set.querySelector(".weight-input");
        if (!w || set.classList.contains("asking") || WK.kindOf(exerciseName(lift)) !== "load") { stopAsking(set); return true; }
        accept(w);
        if (w.value !== "") { return true; }
        document.querySelectorAll(".set.asking").forEach(stopAsking);
        set.classList.add("asking");
        set.insertAdjacentHTML("afterend", '<p class="ask-weight" role="alert">Add the weight first. To leave it blank, tap the check again.</p>');
        w.focus();
        return false;
    }
    function stopAsking(set) {
        if (!set || !set.classList.contains("asking")) { return; }
        set.classList.remove("asking");
        var p = set.nextElementSibling; if (p && p.classList.contains("ask-weight")) { p.remove(); }
    }

    // ---------- history ("last time" per exercise) ----------
    function exerciseName(lift) {
        var sel = lift.querySelector("select.swap-dropdown");
        return sel ? sel.value : "";
    }
    function recordHistory(setEl) {
        if (!setEl.classList.contains("work") || setEl.dataset.kind) { return; }   // not drop, rest-pause or back-off sets
        var lift = setEl.closest(".lift");
        var w = setEl.querySelector(".weight-input");
        var r = setEl.querySelector(".rpe-field"), n = setEl.querySelector(".reps-field");
        if (!lift || !w || w.value === "") { return; }
        // Keep the set before this workout too (b), so "Last time" doesn't vanish once you log today's.
        var key = "hist:" + exerciseName(lift), old = readJSON(key);
        var b = !old ? null : old.p === WORKOUT ? old.b : { w: old.w, n: old.n, r: old.r };
        store.set(key, JSON.stringify({ w: w.value, n: n ? n.value : "", r: r ? r.value : "", t: Date.now(), p: WORKOUT, b: b || undefined }));
    }
    // The last set of an exercise from an earlier workout, so it stays up while you log today's.
    var earlier = null;
    function lastTime(name) {
        if (!earlier) {
            var mine = WK.workout(WORKOUT), until = mine ? mine.t : Date.now();
            earlier = WK.workouts().filter(function (r) { return r.id !== WORKOUT && r.t <= until; });
        }
        for (var i = earlier.length - 1; i >= 0; i--) {
            var s = earlier[i].s.filter(function (x) { return WK.clean(x.x) === WK.clean(name) && x.w > 0 && WK.mainSet(x); }).pop();
            if (s) { return { w: String(s.w), n: s.n, r: s.e }; }
        }
        var h = readJSON("hist:" + name);   // logged before workout history existed
        if (h && h.p === WORKOUT) { h = h.b; }
        return h && h.w ? h : null;
    }
    // Every main set's weight from the last workout with this exercise, in order.
    function lastClimb(name) {
        lastTime(name);
        for (var i = earlier.length - 1; i >= 0; i--) {
            var s = earlier[i].s.filter(function (x) { return WK.clean(x.x) === WK.clean(name) && x.w > 0 && WK.mainSet(x); });
            if (s.length) { return s.map(function (x) { return String(x.w); }); }
        }
        return [];
    }
    function renderLast(lift) {
        var chip = lift.querySelector(".chip.last"), h = chip && lastTime(exerciseName(lift));
        if (!chip) { return; }
        chip.hidden = !h;
        if (h) { chip.textContent = "Last time " + h.w + " lb" + (h.n ? " × " + h.n : "") + (h.r ? " at RPE " + h.r : ""); }
    }
    function refreshHints(lift) {
        var h = lastTime(exerciseName(lift)), carry = h && !lift.dataset.free ? h.w : "", drop = "", typed = 0;
        // Sets that climb in weight each start from the same set last time, not from last time's heaviest.
        var climb = lift.dataset.climb ? lastClimb(exerciseName(lift)) : null, at = 0;
        if (climb && climb.length) { carry = climb[0]; }
        lift.querySelectorAll(".set.work .weight-input").forEach(function (inp) {
            // Drop and back-off sets suggest about 20% less, or what the program says: each drop from the one before it, a back-off from your main sets.
            var kind = inp.closest(".set").dataset.kind, w = parseFloat(kind === "drop" ? drop || carry : carry);
            if (kind === "drop" || kind === "back") {
                var less = w > 0 ? String(Math.max(5, Math.round(w * (parseFloat(inp.closest(".set").dataset.less) || 0.8) / 5) * 5)) : "";
                inp.placeholder = less || "lbs";
                drop = inp.value || less;
                return;
            }
            var set = inp.closest(".set"), pct = set.dataset.pct && lift.dataset.maxfor === exerciseName(lift) ? WK.percentFor(lift, +set.dataset.pct) : 0;
            if (pct) { inp.placeholder = String(pct); if (inp.value !== "") { carry = inp.value; } return; }   // a set percentage of your max
            if (climb && climb.length) { carry = String(Math.max(typed, parseFloat(climb[Math.min(at++, climb.length - 1)]) || 0)); }
            inp.placeholder = carry || "lbs";
            if (inp.value !== "" && !lift.dataset.free) { carry = inp.value; typed = Math.max(typed, parseFloat(carry) || 0); }
            drop = "";
        });
    }
    // Ticking a set without typing accepts the grey numbers: last time's weight and the low end of the rep target.
    function accept(field) {
        if (field && field.value === "" && /^\d+(\.\d+)?$/.test(field.placeholder)) {
            field.value = field.placeholder;
            store.set(field.id, field.value);
        }
    }
    function onSetDone(box) {
        var set = box.closest(".set");
        if (set) { accept(set.querySelector(".weight-input")); accept(set.querySelector(".reps-field")); }
        var lift = box.closest(".lift");
        var secs = parseInt((set && set.dataset.rest) || (lift && lift.dataset.rest) || "0", 10);
        if (secs > 0) { startRest(secs, "Rest"); }
    }

    // ---------- reps ----------
    // "10–12 reps" starts at 10, "8+8 reps" is 16, and AMRAP or timed sets have no number to suggest.
    function targetReps(text) {
        var t = text.replace(/\s*reps?\s*$/i, "").trim(), plus = /^\d+(\s*\+\s*\d+)+$/.test(t);
        if (plus) { return String(t.split("+").reduce(function (n, x) { return n + parseInt(x, 10); }, 0)); }
        var m = /^(\d+)(?:\s*[-–]\s*\d+)?$/.exec(t);
        return m ? m[1] : "";
    }
    // "2–3 sets" of warm-ups gets a row for each one. All of them are optional and never count toward finishing the workout.
    function addWarmups() {
        document.querySelectorAll(".lift").forEach(function (lift) {
            var rows = lift.querySelectorAll(".set.warm"), first = rows[0], said = rows.length === 1 && /^(\d+)(?:–(\d+))? sets?$/.exec(first.querySelector(".reps").textContent);
            if (!said) { return; }
            var least = +said[1], most = +(said[2] || least), rest = Math.min(120, +(first.dataset.rest || lift.dataset.rest || 0)), after = first;
            lift.dataset.warmups = most;
            for (var n = 1; n <= most; n++) {
                var row = n === 1 ? first : first.cloneNode(true);
                if (n > 1) {
                    row.querySelectorAll("[id]").forEach(function (el) { el.id = el.id.replace(/-warm1?-/, "-warm" + n + "-"); });
                    after.parentNode.insertBefore(row, after.nextSibling); after = row;
                }
                row.dataset.rest = n < most ? 60 : rest;   // a minute between them, then a bit longer before the first real set
                if (most > 1) {
                    row.querySelector(".reps").textContent = "Set " + n;
                    row.querySelector(".goal").textContent = n > least ? "Optional" : "Warm-up";
                    row.querySelectorAll("[aria-label]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute("aria-label").replace(/^Warm-up(?: 1)?/, "Warm-up " + n)); });
                }
            }
        });
    }
    // Adds a box for the reps you actually did to every set; the target stays beside it.
    function addRepFields() {
        document.querySelectorAll(".set.head").forEach(function (head) {
            var label = document.createElement("span");
            label.textContent = "Reps";
            head.insertBefore(label, head.children[3]);
        });
        document.querySelectorAll(".set.work, .set.warm").forEach(function (set) {
            if (set.querySelector(".reps-field")) { return; }
            var w = set.querySelector(".weight-input"), target = set.classList.contains("warm") ? null : set.querySelector(".reps");
            if (!w) { return; }
            var r = document.createElement("input");
            r.type = "number"; r.className = "field reps-field"; r.id = w.id.replace(/-w$/, "-reps");
            r.inputMode = "numeric"; r.min = "0"; r.max = "999"; r.step = "1";
            r.placeholder = set.dataset.reps || (target && targetReps(target.textContent)) || "–";
            r.setAttribute("aria-label", (w.getAttribute("aria-label") || "").replace(/weight in pounds$/, "reps you did"));
            r.setAttribute("oninput", "saveData(this)");
            w.parentNode.insertBefore(r, w.nextSibling);
        });
    }

    // ---------- workout history and records ----------
    var before = {};   // sets that were already ticked before history existed, so they get no date
    function saveWorkout() {
        var old = WK.workout(WORKOUT), seen = {}, now = Date.now(), sets = [];
        if (old) { old.s.forEach(function (s) { seen[s.i] = s; }); }
        document.querySelectorAll(".lift").forEach(function (lift) {
            lift.querySelectorAll(".set.work").forEach(function (set) {
                var w = set.querySelector(".weight-input"), box = set.querySelector("input[type=checkbox]");
                if (!w || !box || !box.checked) { return; }
                var n = set.querySelector(".reps-field"), e = set.querySelector(".rpe-field"), id = box.id;
                sets.push({
                    i: id, x: exerciseName(lift), w: parseFloat(w.value) || 0, n: n && n.value !== "" ? parseInt(n.value, 10) || 0 : null,
                    e: e ? e.value : "", t: seen[id] ? seen[id].t : before[id] ? null : now
                });
            });
        });
        if (!sets.length) { WK.drop("wk:" + WORKOUT); return; }
        var ok = store.set("wk:" + WORKOUT, JSON.stringify({
            t: old ? old.t : now, u: now, l: document.body.dataset.label || "", p: PAGE,
            q: counted(document).length, s: sets
        }));
        if (!ok) { banner("Couldn't save that set", "Your browser's storage is full or turned off."); }
    }
    function recordText(f) {
        return f.kind === "weight" ? "Heaviest yet, up from " + WK.commas(f.was) + " lb" : "Most reps at this weight, up from " + f.was;
    }
    var announced = {};
    function renderRecords(ticked) {
        var marks = {};
        WK.recordsIn(WORKOUT).forEach(function (f) { marks[f.i] = f; });
        document.querySelectorAll(".work-checkbox").forEach(function (box) {
            var num = box.closest(".set").querySelector(".set-num"), pr = num.querySelector(".pr");
            if (marks[box.id] && !pr) {
                pr = document.createElement("span"); pr.className = "pr"; pr.textContent = "PR";
                num.appendChild(pr);
            } else if (!marks[box.id] && pr) { pr.remove(); }
        });
        var f = ticked && marks[ticked.id], said = f && f.x + f.w + f.kind + f.n;
        if (f && announced[f.i] !== said) {
            announced[f.i] = said;
            banner("New record: " + f.x, WK.setText(f.w, f.n, f.x) + ". " + recordText(f) + ".", null, "🏆");
            if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
        }
    }

    // What gym.js (plates, warm-ups, notes, weight suggestions) needs from this page.
    window.DAY = { rest: startRest, stopRest: function () { if (timer.el) { stopRest(); } }, bind: bindFields, progress: function () { updateProgress(); }, hints: function (l) { renderLast(l); refreshHints(l); }, save: saveWorkout, workout: WORKOUT, name: exerciseName, targetReps: targetReps, parseGoal: parseGoal };

    // ---------- banner and confirmation ----------
    var bannerEl = null, bannerT = null;
    function banner(title, text, action, icon) {
        if (!bannerEl) {
            bannerEl = document.createElement("div");
            bannerEl.className = "banner"; bannerEl.setAttribute("role", "status");
            document.body.appendChild(bannerEl);
        }
        bannerEl.textContent = "";
        function part(tag, cls, str, host) { var x = document.createElement(tag); x.className = cls; x.textContent = str; (host || bannerEl).appendChild(x); return x; }
        if (icon) { part("span", "banner-icon", icon).setAttribute("aria-hidden", "true"); }
        var body = part("div", "banner-body", "");
        part("strong", "", title, body); part("span", "", text, body);
        if (action) {
            var b = part("button", "banner-btn", action.label); b.type = "button";
            b.addEventListener("click", action.run);
        }
        clearTimeout(bannerT);
        requestAnimationFrame(function () { bannerEl.classList.add("is-on"); });
        bannerT = setTimeout(function () { bannerEl.classList.remove("is-on"); }, action ? 10000 : 5000);
    }
    function confirmFirst(opts) {
        var d = document.createElement("dialog");
        d.className = "alert"; d.setAttribute("aria-labelledby", "alert-title"); d.setAttribute("aria-describedby", "alert-text");
        d.innerHTML = '<h2 id="alert-title"></h2><p id="alert-text"></p><div class="alert-btns"><button type="button" data-no autofocus>Cancel</button><button type="button" data-yes></button></div>';
        d.querySelector("h2").textContent = opts.title;
        d.querySelector("p").textContent = opts.text;
        d.querySelector("[data-yes]").textContent = opts.action;
        d.addEventListener("click", function (e) {
            if (e.target.closest("[data-yes]")) { d.close(); opts.run(); } else if (e.target.closest("[data-no]")) { d.close(); }
        });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d);
        d.showModal();
    }
    // After a reset the page reloads, then offers to take it back.
    function reloadWith(title, text) {
        try { sessionStorage.setItem("note", JSON.stringify({ title: title, text: text })); } catch (e) { /* ignore */ }
        location.reload();
    }
    window.reloadWith = reloadWith;
    function showNote() {
        var n = null;
        try { n = JSON.parse(sessionStorage.getItem("note")); sessionStorage.removeItem("note"); } catch (e) { /* ignore */ }
        if (!n) { return; }
        banner(n.title, n.text, WK.undoInfo() ? { label: "Undo", run: function () { if (WK.undo()) { location.reload(); } } } : null);
    }
    function initRestart() {
        var b = document.getElementById("restart"), del = document.getElementById("delete-plan");
        if (del) {
            del.addEventListener("click", function () {
                confirmFirst({
                    title: "Delete " + del.dataset.name + "?",
                    text: "This removes the program and the sets you logged in it. Your records and workout history stay. You can undo it for a week from Backup and restore.",
                    action: "Delete",
                    run: function () {
                        WK.removePlan(del.dataset.plan);
                        try { sessionStorage.setItem("note", JSON.stringify({ title: "Program deleted", text: "Your records and history are still here." })); } catch (e) { /* ignore */ }
                        location.href = "programs.html";
                    }
                });
            });
        }
        if (!b) { return; }
        var plan = b.dataset.plan;   // one of the programs in plans.js, or Ultimate PPL
        b.disabled = plan ? !WK.planLogged(plan) : !WK.anyLogged();
        b.addEventListener("click", function () {
            if (plan) {
                confirmFirst({
                    title: "Restart the program?",
                    text: "This clears every weight, rep count, RPE and checkmark in " + b.dataset.name + ". Your records, workout history and exercise swaps stay.",
                    action: "Restart",
                    run: function () { WK.restartPlan(plan); reloadWith("Program restarted", "Every week is ready to go again."); }
                });
                return;
            }
            confirmFirst({
                title: "Restart the program?",
                text: "This clears every weight, rep count, RPE and checkmark in all 13 weeks. Your records, workout history and exercise swaps stay.",
                action: "Restart",
                run: function () { WK.restartProgram(); reloadWith("Program restarted", "Every week is ready to go again."); }
            });
        });
    }

    // ---------- after the workout ----------
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function dayName(label) { return String(label).split(", ").pop(); }
    function row(a, b, sub) {
        return '<li><span class="row-main"><span class="log-name">' + esc(a) + '</span>' + (sub ? '<span class="row-sub">' + esc(sub) + '</span>' : "") + '</span><span class="log-meta">' + esc(b) + '</span></li>';
    }
    // Shows the summary for the workout on this page. done() runs when it's closed with the Done button.
    window.showSummary = function (done, always) {
        stopRest();
        if (bannerEl) { bannerEl.classList.remove("is-on"); }
        if (!WK.workout(WORKOUT)) { saveWorkout(); }   // sets ticked before history existed
        var r = WK.workout(WORKOUT);
        if (!r) {
            if (always) { done(); } else { banner("Nothing to add up yet", "Check off a set first, then finish the workout."); }
            return;
        }
        var total = WK.volume(r), like = WK.compare(total, WORKOUT), prs = WK.topRecords(WK.recordsIn(WORKOUT)), name = dayName(r.l);
        var last = WK.workouts().filter(function (o) { return o.id !== WORKOUT && o.t < r.t && dayName(o.l) === name; }).pop();
        var noReps = r.s.filter(function (s) { return s.w > 0 && s.n === null; }).length;
        var d = document.createElement("dialog");
        d.className = "sheet summary"; d.setAttribute("aria-labelledby", "summary-title");
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div>' +
            '<p class="summary-kicker">' + esc(r.l) + '</p>' +
            '<h2 id="summary-title">' + (r.s.length >= r.q || document.body.classList.contains("is-complete-day") ? "Workout complete" : "Nice work") + '</h2>' +
            (total > 0
                ? '<div class="summary-hero">' + (like ? '<div class="summary-icon" aria-hidden="true">' + like.icon + '</div>' : "") +
                  '<p class="summary-total">' + WK.commas(total) + ' <small>lb</small></p>' +
                  '<p class="summary-like">You lifted ' + (like ? esc(like.text) : "that in total") + '.</p></div>'
                : '<p class="summary-like">Add weight and reps to your sets to see how much you lifted.</p>') +
            (prs.length ? '<h3>' + (prs.length === 1 ? "New record" : prs.length + " new records") + '</h3><ul class="log-list gold">' +
                prs.map(function (f) { return row(f.x, WK.setText(f.w, f.n, f.x), recordText(f)); }).join("") + '</ul>' : "") +
            '<ul class="log-list">' +
            row("Sets", document.querySelectorAll(".work-checkbox:checked").length + " of " + r.q) + row("Reps", WK.commas(WK.reps(r))) +
            (last && WK.volume(last) > 0 ? row("Last " + name + " workout", WK.commas(WK.volume(last)) + " lb", WK.ago(last.t)) : "") + '</ul>' +
            '<p class="summary-note">Total is weight times reps for every set you checked off. Warm-ups aren\'t included.' +
            (noReps ? " " + plural(noReps, "set") + " without reps " + (noReps === 1 ? "isn't" : "aren't") + " counted." : "") + '</p>' +
            (WK.backupDue() ? '<div class="next-up backup-ask"><span class="next-main"><strong>Back up your workouts</strong><span>' + (WK.backupAge() < 0 ? "They're only on this device." : "Your last backup was " + plural(WK.backupAge(), "day") + " ago.") + '</span></span><button type="button" class="mini-btn" data-backup>Back up</button></div>' : "") +
            '<button type="button" class="btn" data-done>Done</button></div>';
        var finished = false;
        d.addEventListener("click", function (e) {
            if (e.target.closest("[data-backup]")) {
                WK.saveBackup(function () { var b = d.querySelector(".backup-ask"); if (b) { b.innerHTML = '<span class="next-main"><strong>Backed up</strong><span>Keep the file somewhere other than this device.</span></span>'; } });
                return;
            }
            if (e.target === d) { d.close(); } else if (e.target.closest("[data-done]")) { finished = true; d.close(); }
        });
        d.addEventListener("close", function () { d.remove(); if (finished || always) { done(); } });
        document.body.appendChild(d);
        d.showModal();
        d.scrollTop = 0;
    };
    function addDayActions() {
        var host = document.getElementById("day-actions"), back = document.querySelector(".back-link");
        if (!host) {
            host = document.createElement("div");
            host.className = "day-actions";
            host.innerHTML = '<button type="button" class="btn" data-finish>Finish workout</button>';
            document.querySelector(".lifts").insertAdjacentElement("afterend", host);
            host.querySelector("[data-finish]").addEventListener("click", function () {
                window.showSummary(function () { location.href = back ? back.href : "index.html"; });
            });
        }
        var clear = document.createElement("button");
        clear.type = "button"; clear.className = "btn plain-red"; clear.textContent = "Clear this workout";
        clear.addEventListener("click", function () {
            confirmFirst({
                title: "Clear this workout?",
                text: "This removes the weights, reps, RPE and checkmarks on this page, and takes them out of your records.",
                action: "Clear",
                run: function () {
                    var ids = [];
                    document.querySelectorAll(".lift input[id]").forEach(function (f) { ids.push(f.id); if (/-done$/.test(f.id)) { ids.push(f.id.replace(/done$/, "off")); } });
                    document.querySelectorAll(".lift[data-added] select").forEach(function (f) { ids.push(f.id); });
                    WK.clearWorkout(WORKOUT, ids);
                    reloadWith("Workout cleared", "This page is empty again.");
                }
            });
        });
        host.appendChild(clear);
    }

    // ---------- progress ----------
    // An optional set only counts once you've done it.
    function counted(where) { return Array.prototype.filter.call(where.querySelectorAll(".work-checkbox"), function (b) { return !b.closest(".set").hidden && (b.checked || !b.hasAttribute("data-optional")); }); }
    function updateProgress() {
        var boxes = counted(document);
        if (!document.querySelector(".work-checkbox")) { return; }
        var done = 0;
        boxes.forEach(function (b) { if (b.checked) { done++; } });
        var total = boxes.length;
        var text = document.querySelector("[data-progress-text]");
        if (text) { text.innerHTML = "<strong>" + done + "</strong> of " + total + " sets"; }
        var bar = document.querySelector("[data-progress-bar]");
        if (bar) { bar.style.width = (total ? (done / total) * 100 : 0) + "%"; }
        document.body.classList.toggle("is-complete-day", done === total);
        document.querySelectorAll(".lift").forEach(function (lift) {
            var bs = counted(lift);
            var all = bs.length > 0;
            bs.forEach(function (b) { if (!b.checked) { all = false; } });
            var was = lift.classList.contains("is-complete");
            lift.classList.toggle("is-complete", all);
            if (was !== all) { lift.dispatchEvent(new CustomEvent("liftdone", { bubbles: true, detail: all })); }
        });
    }

    // ---------- rest timer ----------
    var timer = { end: 0, total: 0, id: null, el: null, hide: null };
    function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
    function ensureTimer() {
        if (timer.el) { return timer.el; }
        var el = document.createElement("div");
        el.className = "rest-timer";
        el.setAttribute("role", "timer");
        el.innerHTML =
            '<div><div class="rest-label" data-rest-label>Rest</div><div class="rest-time" data-rest-time aria-live="off">0:00</div></div>' +
            '<div class="rest-btns"><button type="button" data-rest="-15" aria-label="Subtract 15 seconds">-15s</button>' +
            '<button type="button" data-rest="15" aria-label="Add 15 seconds">+15s</button>' +
            '<button type="button" data-rest="skip">Skip</button></div>' +
            '<div class="rest-bar"><span></span></div>';
        el.addEventListener("click", function (e) {
            var b = e.target.closest("button[data-rest]");
            if (!b) { return; }
            var v = b.getAttribute("data-rest");
            if (v === "skip") { stopRest(); return; }
            timer.end += parseInt(v, 10) * 1000;
            timer.total = Math.max(timer.total, (timer.end - Date.now()) / 1000);
            saveRest();
            tick();
        });
        document.body.appendChild(el);
        timer.el = el;
        return el;
    }
    // Saved, so the countdown carries on if the page reloads or you open another one.
    function saveRest() { store.set("timer:now", JSON.stringify({ end: timer.end, total: timer.total, label: timer.label })); }
    function restoreRest() {
        var t = readJSON("timer:now");
        if (!t || !(t.end > Date.now()) || !(t.end - Date.now() < 36e5)) { WK.drop("timer:now"); return false; }
        startRest(t.total, String(t.label || "Rest"), t.end);
        return true;
    }

    // Phones only allow sound after a tap, so the first tap on the page gets the sound ready.
    var audio = null;
    function readySound() {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !WK.opts().sound) { return; }
        try {
            // "transient" plays over your music instead of stopping it.
            if (navigator.audioSession) { navigator.audioSession.type = "transient"; }
            audio = audio || new AC();
            if (audio.state !== "running") { audio.resume().catch(function () { /* no sound, the timer still shows */ }); }
        } catch (e) { audio = null; }
    }
    function chime() {
        if (!audio || !WK.opts().sound) { return; }
        function play() {
            [[880, 0], [880, 0.22], [1318.5, 0.44]].forEach(function (n, i) {
                var o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + 0.02 + n[1], len = i === 2 ? 0.5 : 0.16;
                o.type = "triangle"; o.frequency.value = n[0];
                g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.7, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
                o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + len + 0.02);
            });
        }
        try { if (audio.state === "running") { play(); } else { audio.resume().then(play, function () { /* ignore */ }); } } catch (e) { /* ignore */ }
    }
    window.restSound = { ready: readySound, play: chime };
    document.addEventListener("click", function () { if (timer.end > Date.now() || document.querySelector(".lift")) { readySound(); } }, true);

    function startRest(seconds, label, end) {
        var el = ensureTimer();
        clearTimeout(timer.hide);
        clearInterval(timer.id);
        timer.total = seconds;
        timer.label = label || "Rest";
        timer.end = end || Date.now() + seconds * 1000;
        saveRest();
        el.classList.remove("is-over");
        el.querySelector("[data-rest-label]").textContent = label || "Rest";
        el.classList.add("is-on");
        tick();
        timer.id = setInterval(tick, 250);
    }
    function tick() {
        var left = (timer.end - Date.now()) / 1000;
        var el = timer.el;
        el.querySelector("[data-rest-time]").textContent = fmt(left);
        var frac = timer.total ? Math.max(0, Math.min(1, left / timer.total)) : 0;
        el.querySelector(".rest-bar span").style.transform = "scaleX(" + frac + ")";
        if (left <= 0) {
            clearInterval(timer.id);
            el.classList.add("is-over");
            el.querySelector("[data-rest-label]").textContent = "Next set";
            el.querySelector("[data-rest-time]").textContent = "Go";
            WK.drop("timer:now");
            if (left > -5) { chime(); }   // not if the phone was locked and it ended a while ago
            if (navigator.vibrate) { try { navigator.vibrate([200, 100, 200]); } catch (e) { /* ignore */ } }
            timer.hide = setTimeout(stopRest, 10000);
        } else {
            el.classList.remove("is-over");
        }
    }
    function stopRest() {
        clearInterval(timer.id);
        clearTimeout(timer.hide);
        WK.drop("timer:now");
        if (timer.el) { timer.el.classList.remove("is-on"); }
    }

    // ---------- pull a sheet down to close it ----------
    // Every sheet opens with showModal, so this is the one place to hook them all. A pull works from anywhere on the sheet
    // while it's scrolled to the top, and from its header at any time. Sideways swipes and scrolling are left alone.
    function pullable(d) {
        var g = null;
        function clear() { ["transform", "transition", "animation", "pointer-events", "--pull"].forEach(function (p) { d.style.removeProperty(p); }); g = null; d.pulled = false; }
        function atTop(t) { for (var e = t; e && e !== d.parentNode; e = e.parentNode) { if (e.scrollTop > 0) { return false; } } return true; }
        function start(t, x, y) {
            g = null;
            if (t === d || d.pulled || !t.closest || t.closest("textarea, input[type=range], .chart")) { return; }
            if (t.closest(".sheet-grab, .picker-top, .picker-head") || atTop(t)) { g = { x: x, y: y, h: d.offsetHeight, by: 0, on: false, was: [[Date.now(), y]] }; }
        }
        function move(x, y, e) {
            if (!g) { return; }
            var by = y - g.y;
            if (!g.on) {
                if (by <= 0 || Math.abs(x - g.x) > by) { if (by || x !== g.x) { g = null; } return; }
                if (e.cancelable) { e.preventDefault(); } else { g = null; return; }   // the page is already scrolling
                if (by < 4) { return; }
                g.on = true; g.y += 4; d.style.animation = "none"; d.style.transition = "none";
            } else if (e.cancelable) { e.preventDefault(); }
            g.by = Math.max(0, y - g.y);
            g.was.push([Date.now(), y]); if (g.was.length > 6) { g.was.shift(); }
            d.style.transform = "translateY(" + g.by + "px)"; d.style.setProperty("--pull", Math.min(1, g.by / g.h));
        }
        function end(stay) {
            if (!g || !g.on) { g = null; return; }
            var old = g.was.filter(function (p) { return Date.now() - p[0] < 120; })[0], last = g.was[g.was.length - 1], speed = old && last[0] > old[0] ? (last[1] - old[1]) / (last[0] - old[0]) : 0;
            var shut = !stay && speed > -0.2 && (g.by > Math.min(160, g.h * 0.35) || speed > 0.3 && g.by > 20), left = g.h - g.by, slow = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            var ms = !slow ? 1 : shut ? Math.max(120, Math.min(260, left / Math.max(1.2, speed))) : 320;
            g = null;
            d.style.transition = "transform " + ms + "ms " + (shut ? "cubic-bezier(0.2, 0.6, 0.4, 1)" : "cubic-bezier(0.2, 0.9, 0.3, 1)");
            d.style.transform = shut ? "translateY(100%)" : "translateY(0)"; d.style.setProperty("--pull", shut ? 1 : 0);
            if (shut) { d.pulled = true; d.style.pointerEvents = "none"; setTimeout(function () { if (d.open) { d.close(); } clear(); }, ms + 10); }
        }
        d.addEventListener("touchstart", function (e) { if (e.touches.length > 1) { end(true); return; } start(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
        d.addEventListener("touchmove", function (e) { move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
        d.addEventListener("touchend", function () { end(false); });
        d.addEventListener("touchcancel", function () { end(true); });
        d.addEventListener("close", clear);
        d.addEventListener("mousedown", function (e) {   // on a computer, drag it by the handle
            if (e.button || !e.target.closest(".sheet-grab")) { return; }
            start(e.target, e.clientX, e.clientY);
            var m = function (v) { move(v.clientX, v.clientY, v); }, u = function () { document.removeEventListener("mousemove", m); document.removeEventListener("mouseup", u); end(false); };
            document.addEventListener("mousemove", m); document.addEventListener("mouseup", u); e.preventDefault();
        });
    }
    if (window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) {
        var showModal = HTMLDialogElement.prototype.showModal;
        HTMLDialogElement.prototype.showModal = function () {
            if (this.classList.contains("sheet") && !this.canPull) { this.canPull = true; pullable(this); }
            return showModal.apply(this, arguments);
        };
    }

    // ---------- RPE sheet ----------
    var sheet = null, sheetTarget = null;
    function buildSheet() {
        if (sheet) { return sheet; }
        var d = document.createElement("dialog");
        d.className = "sheet";
        d.id = "rpe-sheet";
        d.setAttribute("aria-labelledby", "rpe-title");
        var rows = "";
        for (var v = 10; v >= 1; v--) {
            rows += '<button type="button" class="rpe-row" data-v="' + v + '" style="--h:' + hue(v) + '" aria-pressed="false">' +
                '<span class="rpe-num">' + v + '</span><span class="rpe-text">' + RPE_TEXT[v] + '</span><span class="rpe-tag">Target</span></button>';
        }
        d.innerHTML =
            '<div class="sheet-inner"><div class="sheet-grab"></div>' +
            '<h2 id="rpe-title">How hard was that set?</h2>' +
            '<p class="sheet-sub" data-goal-text>RPE runs from 1 to 10.</p>' +
            '<label class="half"><input type="checkbox" data-half> Add a half point (8 becomes 8.5)</label>' +
            '<div class="ladder">' + rows + '</div>' +
            '<div class="sheet-actions"><button type="button" data-clear>Clear</button><button type="button" data-close>Close</button></div></div>';
        d.addEventListener("click", function (e) {
            if (e.target === d) { closeSheet(); return; }
            var row = e.target.closest(".rpe-row");
            if (row && sheetTarget) {
                var v = parseInt(row.getAttribute("data-v"), 10);
                if (d.querySelector("[data-half]").checked && v < 10) { v += 0.5; }
                sheetTarget.value = String(v);
                window.saveData(sheetTarget);
                closeSheet();
                return;
            }
            if (e.target.closest("[data-clear]") && sheetTarget) {
                sheetTarget.value = "";
                window.saveData(sheetTarget);
                closeSheet();
                return;
            }
            if (e.target.closest("[data-close]")) { closeSheet(); }
        });
        d.addEventListener("close", function () {
            if (sheetTarget) { sheetTarget.focus({ preventScroll: true }); }
            sheetTarget = null;
        });
        document.body.appendChild(d);
        sheet = d;
        return d;
    }
    function closeSheet() {
        if (!sheet) { return; }
        if (typeof sheet.close === "function") { sheet.close(); } else { sheet.removeAttribute("open"); }
    }
    function openRpe(input) {
        var d = buildSheet();
        sheetTarget = input;
        var cur = parseFloat(input.value);
        var valid = !isNaN(cur) && cur >= 1 && cur <= 10;
        d.querySelector("[data-half]").checked = valid && cur % 1 !== 0;
        var goal = parseGoal(input.getAttribute("data-goal"));
        var gt = d.querySelector("[data-goal-text]");
        gt.textContent = goal
            ? "Target for this set: RPE " + (goal[0] === goal[1] ? goal[0] : goal[0] + " to " + goal[1]) + "."
            : "RPE runs from 1 to 10. Check the exercise note for this set's target.";
        d.querySelectorAll(".rpe-row").forEach(function (row) {
            var v = parseInt(row.getAttribute("data-v"), 10);
            row.setAttribute("aria-pressed", valid && Math.floor(cur) === v ? "true" : "false");
            row.classList.toggle("in-target", !!goal && v >= Math.floor(goal[0]) && v <= Math.ceil(goal[1]));
        });
        if (typeof d.showModal === "function") { d.showModal(); } else { d.setAttribute("open", ""); }
    }

    // ---------- day page ----------
    // Loads what's saved into the fields, and gives the RPE boxes their pop-up.
    function bindFields(root) {
        root.querySelectorAll(".lift select, .lift input[id], .set input[id]").forEach(function (el) {
            var saved = store.get(el.id);
            if (saved !== null) {
                if (el.type === "checkbox") { el.checked = saved === "true"; } else { el.value = saved; }
            }
            if (el.tagName === "SELECT") { window.updateLink(el); }
            if (el.classList && el.classList.contains("rpe-field")) {
                renderRpe(el);
                el.addEventListener("click", function () { openRpe(el); });
                el.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openRpe(el); }
                });
            }
        });
    }
    function initDay() {
        addWarmups();
        addRepFields();
        addDayActions();
        bindFields(document);
        if (!WK.workout(WORKOUT)) {
            document.querySelectorAll(".work-checkbox").forEach(function (b) { if (b.checked) { before[b.id] = true; } });
        }
        renderRecords(null);
        if (store.get("pr:base") === null) {   // first visit since records were added, and not through the home page
            var s = document.createElement("script");
            s.src = "program.js"; s.onload = function () { WK.carryOver(); renderRecords(null); };
            document.body.appendChild(s);
        }
        document.querySelectorAll(".lift").forEach(function (lift) {
            renderLast(lift);
            refreshHints(lift);
        });
        // Correcting a set that's already ticked can make it a record too. Wait until the number is finished.
        document.querySelector(".lifts").addEventListener("change", function (e) {
            var set = e.target.matches(".weight-input, .reps-field") && e.target.closest(".set.work");
            var box = set && set.querySelector(".work-checkbox");
            if (box && box.checked) { renderRecords(box); }
        });
        document.querySelectorAll(".lift-note").forEach(function (note) {
            if (note.textContent.length > 110) {
                note.classList.add("is-long");
                var more = document.createElement("button");
                more.type = "button"; more.className = "note-more"; more.textContent = "More";
                more.setAttribute("aria-expanded", "false");
                more.addEventListener("click", function () {
                    var open = note.classList.toggle("is-open");
                    more.textContent = open ? "Less" : "More";
                    more.setAttribute("aria-expanded", String(open));
                });
                note.parentNode.insertBefore(more, note.nextSibling);
            }
        });
        document.querySelectorAll(".hold-btn").forEach(function (b) {
            b.addEventListener("click", function () { startRest(parseInt(b.getAttribute("data-hold"), 10) || 30, "Hold"); });
        });
        updateProgress();
    }

    // ---------- menu pages: progress on tiles ----------
    function daysDone(day) {
        var done = 0;
        var off = 0;
        for (var i = 0; i < day.ids.length; i++) { if (store.get(day.ids[i]) === "true") { done++; } else if (store.get(day.ids[i].replace(/done$/, "off")) === "true") { off++; } }
        return { done: done, total: day.ids.length - off };
    }
    function weekStats(week) {
        var s = { done: 0, total: 0, daysDone: 0, days: week.days.length };
        week.days.forEach(function (d) {
            var r = daysDone(d);
            s.done += r.done; s.total += r.total;
            if (r.done === r.total) { s.daysDone++; }
        });
        return s;
    }
    function setTile(tile, done, total, sub) {
        var sp = tile.querySelector(".tile-sub[data-sub]");
        if (sp) { sp.textContent = sub; }
        if (tile.querySelector(".tile-bar")) {
            var ring = tile.querySelector(".ring-fill");
            if (!ring) {
                tile.insertAdjacentHTML("afterbegin", '<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="ring-fill" cx="22" cy="22" r="19" pathLength="100"/></svg>');
                tile.classList.add("has-ring");
                ring = tile.querySelector(".ring-fill");
            }
            var pct = total ? (done / total) * 100 : 0;
            ring.style.strokeDasharray = pct + " 100";
            ring.style.opacity = pct ? 1 : 0;
        }
        tile.classList.toggle("is-done", total > 0 && done === total);
    }
    // A program in the home list: one mark for each day a week, in colour once you've started it.
    function setProgram(tile, done, total, weeks, all) {
        var sub = tile.querySelector(".tile-sub[data-sub]"), days = +tile.getAttribute("data-days") || 1;
        sub.textContent = !done ? "" : done === total ? "Complete" : weeks + " of " + all + " weeks done";
        tile.querySelector(".tile-bar span").style.width = (total ? done / total * 100 : 0).toFixed(1) + "%";
        if (!tile.querySelector(".week-plates")) { tile.insertAdjacentHTML("afterbegin", '<span class="week-plates" aria-hidden="true">' + new Array(days + 1).join("<i></i>") + '</span>'); }
        tile.classList.toggle("is-started", done > 0 && done < total);
        tile.classList.toggle("is-done", total > 0 && done === total);
    }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function hasLogs() {
        try {
            for (var i = 0; i < localStorage.length; i++) { if (/^hist:|^custom:program$/.test(localStorage.key(i))) { return true; } }
        } catch (e) { /* ignore */ }
        return false;
    }
    function initMenu() {
        var P = window.PROGRAM || (window.PLAN && { phases: [] });
        if (!P) { return; }
        var byFile = {}, byWeek = {}, byPhase = {};
        P.phases.forEach(function (ph) {
            byPhase[ph.n] = ph;
            ph.weeks.forEach(function (w) {
                byWeek[w.id] = w;
                w.days.forEach(function (d) { byFile[d.file] = d; });
            });
        });
        document.querySelectorAll(".tile[data-scope]").forEach(function (tile) {
            var scope = tile.getAttribute("data-scope");
            if (scope === "day") {
                var r = daysDone(byFile[tile.getAttribute("data-file")]);
                var sub = r.done === 0 ? plural(r.total, "set") : r.done === r.total ? "Complete" : r.done + " of " + plural(r.total, "set");
                setTile(tile, r.done, r.total, sub);
            } else if (scope === "week") {
                var s = weekStats(byWeek[tile.getAttribute("data-ref")]);
                setTile(tile, s.done, s.total, s.daysDone === s.days ? "Complete" : s.daysDone + " of " + s.days + " days done");
            } else if (scope === "phase") {
                var ph = byPhase[tile.getAttribute("data-ref")], wd = 0;
                var sets = 0, setsDone = 0;
                ph.weeks.forEach(function (w) {
                    var st = weekStats(w); sets += st.total; setsDone += st.done;
                    if (st.total && st.done === st.total) { wd++; }
                });
                setTile(tile, setsDone, sets, wd === ph.weeks.length ? "Complete" : wd + " of " + ph.weeks.length + " weeks done");
            } else if (scope === "plan") {
                var pl = window.PLAN.stats(tile.getAttribute("data-ref"));
                setProgram(tile, pl.done, pl.total, pl.weeksDone, pl.weeks);
            } else if (scope === "plan-week") {
                var pw = window.PLAN.week(tile.getAttribute("data-ref"), +tile.getAttribute("data-week"), +tile.getAttribute("data-day") || 0);
                setTile(tile, pw.done, pw.total, pw.done === 0 ? plural(pw.total, "set") : pw.done === pw.total ? "Complete" : pw.done + " of " + plural(pw.total, "set"));
            } else if (scope === "custom") {
                var cp = readJSON("custom:program"), nd = cp && Array.isArray(cp.days) ? cp.days.length : 0;
                setTile(tile, 0, 0, nd ? plural(nd, "day") + " added" : "Single days and quick plans");
            } else if (scope === "records") {
                var nw2 = WK.workouts().length;
                setTile(tile, 0, 0, nw2 ? plural(nw2, "workout") + " saved" : "Personal bests and past workouts");
            } else if (scope === "nutrition") {
                setTile(tile, 0, 0, "Track your macros and plan meals");
            } else if (scope === "progress") {
                setTile(tile, 0, 0, WK.workouts().length ? "Charts, calendar and sets per muscle" : "Charts show up after your first workout");
            } else if (scope === "backup") {
                var lastB = parseInt(store.get("backup:last"), 10), days = lastB ? Math.floor((Date.now() - lastB) / 864e5) : 0;
                var due = hasLogs() && WK.backupDue();
                setTile(tile, 0, 0, lastB ? "Last backup " + (days < 1 ? "in the past day" : plural(days, "day") + " ago") : "Keep a copy of your workouts");
                var flag = tile.querySelector("[data-backup-due]");
                if (flag) { flag.hidden = !due; }
            } else if (scope === "program") {
                var wk = 0, nw = 0, st2 = 0, dn2 = 0;
                P.phases.forEach(function (p) { p.weeks.forEach(function (w) {
                    var st = weekStats(w); nw++; st2 += st.total; dn2 += st.done;
                    if (st.total && st.done === st.total) { wk++; }
                }); });
                setProgram(tile, dn2, st2, wk, nw);
            }
        });
        arrangeHome(P, byFile);
    }

    // ---------- home page: a barbell that gains a plate on each side for every workout you finish this week ----------
    function barbell(days, done, fresh) {
        var W = 390, H = 100, mid = H / 2, wide = [15, 14, 13, 12, 9, 7], tall = [92, 92, 92, 92, 60, 44], x = 126, plates = "", knurl = "";
        for (var i = 0; i < Math.min(6, days); i++) {
            x -= wide[i];
            plates += '<g' + (i === done - 1 && fresh ? ' class="is-new"' : "") + '><rect x="' + x + '" y="' + (mid - tall[i] / 2) + '" width="' + wide[i] + '" height="' + tall[i] + '" rx="3" ' + (i < done ? 'style="fill:var(--plate-' + (i + 1) + ')"/><path d="M' + (x + 2) + " " + (mid - tall[i] / 2 + 4) + "v" + (tall[i] - 8) + '" stroke="#fff" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round"/><path d="M' + (x + wide[i] - 1.5) + " " + (mid - tall[i] / 2 + 3) + "v" + (tall[i] - 6) + '" stroke="#000" stroke-opacity="0.28" stroke-width="1.5"/>' : 'fill="#101214" stroke="#454c55" stroke-width="1.5"/>') + '</g>';
            x -= 2;
        }
        for (i = 150; i < 240; i += 3) { if (i < 180 || i > 208) { knurl += "M" + i + " " + (mid - 3) + "l3 6M" + (i + 3) + " " + (mid - 3) + "l-3 6"; } }
        var side = '<rect x="14" y="' + (mid - 6) + '" width="114" height="12" rx="2" fill="#a9b0b9"/><rect x="14" y="' + (mid - 6) + '" width="114" height="3.500" rx="1.500" fill="#d5dae0"/><rect x="128" y="' + (mid - 13) + '" width="8" height="26" rx="2" fill="#c3c9d0"/><rect x="128" y="' + (mid - 13) + '" width="2" height="26" fill="#eef1f4"/>' + plates;
        return '<svg class="barbell" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + done + " of " + plural(days, "workout") + ' done"><rect x="136" y="' + (mid - 3) + '" width="118" height="6" fill="#9aa2ab"/><rect x="136" y="' + (mid - 3) + '" width="118" height="1.500" fill="#d5dae0"/><path d="' + knurl + '" stroke="#5b636d" stroke-width="0.7" fill="none"/><g>' + side + '</g><g class="right" transform="translate(' + W + ' 0) scale(-1 1)">' + side + '</g></svg>';
    }
    function arrangeHome(P, byFile) {
        var list = document.getElementById("programs"), rack = document.getElementById("current");
        if (!list) { return; }
        var last = readJSON("lastDay"), href = last && typeof last.href === "string" ? last.href : "", tiles = [].slice.call(list.children), mine = null, go = null, was = null;
        var m = /^plan-day\.html\?p=([a-z0-9]+)&/.exec(href), cm = /^custom-day\.html\?d=([A-Za-z0-9]+)$/.exec(href), cprog = readJSON("custom:program");
        function tile(q) { return document.querySelector(".tile" + q); }
        if (m && window.PLAN && window.PLAN.has(href)) {
            mine = tile('[data-ref="' + m[1] + '"]'); go = window.PLAN.next(href); was = window.PLAN.here(href);
        } else if (byFile[href]) {
            mine = tile('[data-scope="program"]');
            var days = []; P.phases.forEach(function (ph) { ph.weeks.forEach(function (w) { w.days.forEach(function (d) { days.push({ d: d, w: w, ph: ph }); }); }); });
            var about = function (x) { var s = weekStats(x.w), r = daysDone(x.d), no = x.w.id.replace(/^.*w/, ""); return { href: x.d.file, name: x.d.name, week: "Phase " + x.ph.n + ", Week " + no, weekNo: no, days: s.days, daysDone: s.daysDone, sets: r.total, setsDone: r.done, lifts: x.d.lifts.length }; };
            var at = days.map(function (x) { return x.d; }).indexOf(byFile[href]); was = about(days[at]);
            for (var i = at; i < days.length && !go; i++) { var r = daysDone(days[i].d); if (r.done < r.total) { go = about(days[i]); } }
        } else if (cm && cprog && Array.isArray(cprog.days) && cprog.days.some(function (d) { return d && d.id === cm[1]; })) {
            mine = tile('[data-scope="custom"]');
            var n = WK.workouts().filter(function (x) { return x.t > Date.now() - 7 * 864e5; }).length;
            go = { href: href, name: last.label.replace(/^Your program, /, ""), week: "", days: Math.min(6, n), daysDone: Math.min(6, n), count: plural(n, "workout") + " in the past 7 days" };
        }
        if (!rack) {   // programs.html: the one you're on comes first, then ones you've started
            tiles.forEach(function (t, n) {
                if (!t.hasAttribute("data-order")) { t.setAttribute("data-order", n); }
                var flag = t.querySelector(".tile-flag"); if (flag) { flag.remove(); }
                if (t === mine) { t.querySelector(".tile-title").insertAdjacentHTML("afterend", '<span class="tile-flag now">Current</span>'); }
            });
            var rank = function (t) { return (t === mine ? -100 : t.classList.contains("is-started") ? 0 : 100) + +t.getAttribute("data-order"); };
            tiles.sort(function (x, y) { return rank(x) - rank(y); }).forEach(function (t) { list.appendChild(t); });
            return;
        }
        var own = tile('[data-scope="custom"]'); own.hidden = own === mine;   // already shown above
        document.querySelector("[data-programs]").textContent = plural(+list.getAttribute("data-count") || tiles.length, "program") + ", or build your own";

        function put(q, text) { var e = rack.querySelector(q); e.textContent = text; e.hidden = !text; }
        var now = document.getElementById("now"), btn = document.getElementById("resume"), show = go || was;
        // the day you finish a week, the full bar stays up
        if (was && was.daysDone === was.days && new Date(last.t).toDateString() === new Date().toDateString()) { show = was; }
        now.hidden = !mine; btn.hidden = false;
        if (!mine) { document.getElementById("barbell").innerHTML = barbell(4, 0); put("[data-count]", ""); put("[data-resume-label]", "Pick a program"); put("[data-resume-sub]", "Each workout you finish loads a plate on the bar."); btn.textContent = "See programs"; btn.href = "programs.html"; return; }
        now.href = mine.getAttribute("href");
        put("[data-now]", mine.querySelector(".tile-title").textContent);
        put("[data-week]", show.week || "Edit");
        var key = href.replace(/&w=.*/, "") + show.week + show.daysDone, seen = "";
        try { seen = sessionStorage.getItem("bar"); sessionStorage.setItem("bar", key); } catch (e) { seen = key; }
        document.getElementById("barbell").innerHTML = barbell(show.days, show.daysDone, seen && seen !== key);
        put("[data-count]", show.count || (show.daysDone === show.days ? "Every workout this week is done" : show.daysDone + " of " + plural(show.days, "workout") + " done this week"));
        if (!go) {
            put("[data-resume-label]", "Program finished"); put("[data-resume-sub]", "Run it again, or pick another from Programs."); btn.textContent = "See the program"; btn.href = now.href; return;
        }
        put("[data-resume-label]", go.name);
        put("[data-resume-sub]", !go.sets ? "" : go.setsDone ? go.setsDone + " of " + plural(go.sets, "set") + " done" : (go.weekNo !== show.weekNo ? "Week " + go.weekNo + ", " : "") + plural(go.lifts, "exercise") + ", " + plural(go.sets, "set"));
        btn.href = go.href; btn.textContent = !go.sets ? "Open workout" : go.setsDone ? "Continue workout" : "Start workout";
    }

    document.addEventListener("DOMContentLoaded", function () {
        if (document.querySelector(".lift")) { initDay(); } else { initMenu(); initRestart(); }
        showNote();
        restoreRest();
        // The top bar turns to frosted glass once the page scrolls under it.
        var bar = document.querySelector(".topbar");
        if (bar) {
            var onScroll = function () { bar.classList.toggle("is-stuck", window.scrollY > 4); };
            window.addEventListener("scroll", onScroll, { passive: true });
            onScroll();
        }
    });

    // Coming back with the back button can show an old copy of the page. Refresh the tiles, and reload
    // completely if a backup was restored in the meantime.
    var restoredAt = store.get("backup:restored");
    var today = document.getElementById("today");   // the date on the home page, kept right if the app stays open overnight
    function showDate() { if (today) { today.textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }); } }
    showDate();
    document.addEventListener("visibilitychange", showDate);
    window.addEventListener("pageshow", function (e) {
        if (!e.persisted) { return; }
        if (store.get("backup:restored") !== restoredAt) { location.reload(); return; }
        if (!document.querySelector(".lift")) { initMenu(); }
        if (!restoreRest()) { stopRest(); }   // it may have been changed or skipped on another page
    });

    // ---------- quicker typing ----------
    // Tapping a number box selects what's in it, so typing replaces it. Enter goes to the next box.
    document.addEventListener("focusin", function (e) {
        var el = e.target;
        if (el.matches && el.matches("input[type=number]:not([readonly])")) { setTimeout(function () { if (document.activeElement === el) { try { el.select(); } catch (x) { /* ignore */ } } }, 0); }
    });
    document.addEventListener("keydown", function (e) {
        var el = e.target;
        if (e.key !== "Enter" || !el.matches || !el.matches(".lift .weight-input, .lift .reps-field")) { return; }
        var all = [].filter.call(document.querySelectorAll(".lift .weight-input, .lift .reps-field"), function (f) { return f === el || f.offsetParent; }), to = all[all.indexOf(el) + 1];
        e.preventDefault();
        if (to) { to.focus(); } else { el.blur(); }
    });

    // ---------- installable app: offline support ----------
    // Pages all live in one folder, so "sw.js" resolves next to them wherever the site is hosted.
    if ("serviceWorker" in navigator && window.isSecureContext) {
        window.addEventListener("load", function () {
            navigator.serviceWorker.register("sw.js").catch(function () { /* offline support is optional */ });
        });
    }
    // When opened from the home screen, ask the browser not to clear saved workouts to free space.
    var installed = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    if (installed && navigator.storage && navigator.storage.persist) {
        try { navigator.storage.persist(); } catch (e) { /* ignore */ }
    }
})();
