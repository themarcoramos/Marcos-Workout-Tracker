/* Backup and restore: saves everything you've logged to one file, and loads it back on any device.
   Used by backup.html only. A backup file is JSON:
     { app: "marcos-workout-tracker", v: 1, exported: <ISO date>, data: { <storage key>: <saved text>, ... } }
   Only keys this app writes are read, saved or replaced. They're listed in data.js (isOurs): if a new
   page starts saving a new kind of key, add it there or it won't be backed up.
   Kept on this device only, never put in a backup:
     backup:last      when you last backed up
     backup:undo      what was here before the last restore or reset, so it can be undone for a week
     backup:restored  when saved data was last replaced, so pages left open know to reload */
(function () {
    "use strict";

    var APP = "marcos-workout-tracker", VERSION = 1;
    var MAX_FILE = 10 * 1024 * 1024;
    var K_LAST = "backup:last";

    var WK = window.WK, get = WK.get, put = WK.put, drop = WK.drop, parse = WK.parse, readAll = WK.readAll, isOurs = WK.isOurs, isUsable = WK.isUsable;
    function isEmpty(data) { return !Object.keys(data).some(function (k) { return k !== "lastDay" && k !== "pr:base" && k !== "ppl:run" && k !== "opts"; }); }

    // ---------- small helpers ----------
    function $(id) { return document.getElementById(id); }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function fullDate(t) { return new Date(t).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }); }
    function fileName() {
        var d = new Date();
        return "workout-backup-" + d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) + ".json";
    }
    function say(id, text, good) {
        var el = $(id);
        el.textContent = text;
        el.classList.toggle("good", !!good);
        el.hidden = !text;
    }
    // Two-tap confirmation, same as the delete buttons elsewhere.
    function disarm(btn) {
        if (!btn._armed) { return; }
        clearTimeout(btn._armT); btn._armed = false;
        btn.classList.remove("is-armed"); btn.textContent = btn._label;
    }
    function armed(btn, text) {
        if (btn._armed) { disarm(btn); return true; }
        btn._label = btn.textContent; btn._armed = true;
        btn.classList.add("is-armed"); btn.textContent = text;
        btn._armT = setTimeout(function () { disarm(btn); }, 4500);
        return false;
    }

    // ---------- what's in a set of saved data ----------
    function summarize(data) {
        var sets = 0, others = 0, history = 0;
        Object.keys(data).forEach(function (k) { if (k.indexOf("wk:") === 0) { history++; } if (/-(?:work|more|back)\d+-done$/.test(k) && data[k] === "true") { if (k.indexOf("pl-") === 0) { others++; } else { sets++; } } });
        var mine = parse(data["my:plans"] || ""), prog = parse(data["custom:program"] || ""), log = parse(data["custom:log"] || "");
        return [
            ["Ultimate PPL", plural(sets, "set") + " done"],
            ["Other programs", plural(others, "set") + " done"],
            ["Programs you built", plural(Array.isArray(mine) ? mine.length : 0, "program")],
            ["Your single days", plural(prog && Array.isArray(prog.days) ? prog.days.length : 0, "day") + " built"],
            ["Nutrition", plural(Object.keys(data).filter(function (k) { return k.indexOf("nu:day:") === 0; }).length, "day") + " logged"],
            ["Workout history", plural(Math.max(history, Array.isArray(log) ? log.length : 0), "workout")]
        ];
    }
    function renderSummary(host, data) {
        host.textContent = "";
        summarize(data).forEach(function (row) {
            var li = document.createElement("li");
            [["log-name", row[0]], ["log-meta", row[1]]].forEach(function (c) {
                var s = document.createElement("span");
                s.className = c[0]; s.textContent = c[1];
                li.appendChild(s);
            });
            host.appendChild(li);
        });
    }

    // ---------- back up ----------
    function download(blob, name) {
        var url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    }
    function backedUp(text) {
        put(K_LAST, String(Date.now()));
        refresh();
        say("backup-status", text, true);
    }
    function backUp() {
        var data = readAll(), name = fileName();
        var text = JSON.stringify({ app: APP, v: VERSION, exported: new Date().toISOString(), data: data }, null, 1);
        var blob = new Blob([text], { type: "application/json" });
        var saved = "Backup file created: " + name + ". Keep it somewhere other than this device, like your email or cloud storage.";
        say("backup-status", "");
        // On a phone, open the share sheet (Save to Files, email, Drive...). Everywhere else, download it.
        var file = null, touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
        try { file = new File([blob], name, { type: "application/json" }); } catch (e) { /* old browser: download instead */ }
        if (touch && file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).then(function () { backedUp(saved); }, function (e) {
                if (e && e.name === "AbortError") { say("backup-status", "Backup cancelled. Nothing was saved."); return; }
                download(blob, name); backedUp(saved);
            });
            return;
        }
        download(blob, name); backedUp(saved);
    }

    // ---------- spreadsheet ----------
    function cell(v) {
        v = String(v == null ? "" : v);
        if (/^[=+\-@\t\r]/.test(v)) { v = "'" + v; }   // so a spreadsheet never runs it as a formula
        return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }
    function csv() {
        var rows = [["Date", "Workout", "Exercise", "Set", "Weight (lb)", "Reps", "RPE"]];
        WK.workouts().forEach(function (r) {
            var d = new Date(r.t), day = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2), n = {};
            r.s.forEach(function (s) { var x = WK.clean(s.x); n[x] = (n[x] || 0) + 1; rows.push([day, r.l, x, n[x], s.w || "", s.n, s.e]); });
        });
        return rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n");
    }
    function exportCsv() {
        var name = "workouts.csv", blob = new Blob(["\uFEFF" + csv()], { type: "text/csv" }), file = null;
        var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
        function done() { say("csv-status", "Exported " + name + ".", true); }
        try { file = new File([blob], name, { type: "text/csv" }); } catch (e) { /* old browser: download instead */ }
        if (touch && file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).then(done, function (e) { if (!e || e.name !== "AbortError") { download(blob, name); done(); } });
            return;
        }
        download(blob, name); done();
    }

    // ---------- restore ----------
    var pending = null;
    function readBackup(text) {
        var b = parse(text);
        if (!b || typeof b !== "object" || b.app !== APP || !b.data || typeof b.data !== "object" || Array.isArray(b.data)) {
            return { error: "That isn't a backup from this app. Look for a file named workout-backup, ending in .json." };
        }
        if (typeof b.v !== "number" || b.v > VERSION) {
            return { error: "That backup was made by a newer version of this app. Close and reopen the app to update it, then try again." };
        }
        var data = {}, skipped = 0;
        Object.keys(b.data).forEach(function (k) {
            if (isOurs(k) && isUsable(k, b.data[k])) { data[k] = b.data[k]; } else { skipped++; }
        });
        if (isEmpty(data)) { return { error: "That backup doesn't have any workouts in it." }; }
        var t = Date.parse(b.exported);
        return { data: data, skipped: skipped, when: isNaN(t) ? null : t };
    }
    function clearPending() {
        pending = null;
        disarm($("restore-btn"));
        $("preview").hidden = true;
    }
    function showPreview(b) {
        pending = b;
        var here = readAll();
        $("preview-title").textContent = b.when ? "Backup from " + fullDate(b.when) : "Backup with no date";
        renderSummary($("preview-list"), b.data);
        $("preview-note").textContent =
            (isEmpty(here) ? "Nothing is logged on this device yet, so nothing will be overwritten."
                : "This replaces everything logged on this device. The two aren't combined.") +
            (b.skipped ? " " + plural(b.skipped, "item") + " in the file couldn't be read and will be skipped." : "");
        $("preview").hidden = false;
        $("preview").scrollIntoView({ block: "nearest" });
    }
    function chooseFile(input) {
        var f = input.files && input.files[0];
        if (!f) { return; }
        clearPending();
        say("restore-status", "");
        if (f.size > MAX_FILE) { input.value = ""; say("restore-status", "That file is too big to be a workout backup."); return; }
        var r = new FileReader();
        r.onload = function () {
            var b = readBackup(String(r.result).replace(/^\uFEFF/, ""));
            if (b.error) { say("restore-status", b.error); } else { showPreview(b); }
        };
        r.onerror = function () { say("restore-status", "That file couldn't be opened. Try choosing it again."); };
        r.readAsText(f);
        input.value = "";   // so choosing the same file again still works
    }
    function restore() {
        if (!pending) { return; }
        var before = readAll(), hadData = !isEmpty(before);
        if (hadData && !armed($("restore-btn"), "Tap again to replace")) { return; }
        if (!WK.replaceAll(pending.data)) {
            say("restore-status", "There wasn't enough room to restore that backup. What you had here hasn't changed.");
            return;
        }
        if (hadData) { WK.saveUndo("restore", before); } else { drop("backup:undo"); }
        clearPending();
        refresh();
        say("restore-status", "Your workouts are restored.", true);
    }

    // ---------- undo ----------
    var UNDO = {
        restore: ["Restored the wrong file?", "You restored a backup", "Undo the restore"],
        restart: ["Didn't mean to restart?", "You restarted the program", "Undo the restart"],
        clear: ["Cleared the wrong workout?", "You cleared a workout", "Undo the clear"],
        "delete": ["Deleted the wrong program?", "You deleted a program", "Undo the delete"]
    };
    function undo() {
        if (!WK.undoInfo()) { refresh(); return; }
        if (!armed($("undo-btn"), "Tap again to undo")) { return; }
        if (!WK.undo()) { say("restore-status", "The undo didn't work. Your current workouts haven't changed."); return; }
        clearPending();
        refresh();
        say("restore-status", "Undone. This device is back to how it was before.", true);
    }

    // ---------- page ----------
    function refresh() {
        var here = readAll(), none = isEmpty(here), last = parseInt(get(K_LAST), 10), u = WK.undoInfo();
        renderSummary($("here-list"), here);
        $("backup-btn").disabled = none;
        $("csv-btn").disabled = !WK.workouts().length;
        $("last-backup").textContent = none ? "Nothing to back up yet. Log a workout first."
            : last ? "Last backup: " + fullDate(last) + "." : "You haven't backed up on this device yet.";
        $("undo").hidden = !u;
        if (u) {
            var words = UNDO[u.why] || UNDO.restore;
            $("undo-title").textContent = words[0];
            $("undo-note").textContent = words[1] + " on " + fullDate(u.t) + ". Undoing brings back what was here before and removes anything logged since.";
            if (!$("undo-btn")._armed) { $("undo-btn").textContent = words[2]; }
        }
    }

    $("backup-btn").addEventListener("click", backUp);
    $("csv-btn").addEventListener("click", exportCsv);
    $("file").addEventListener("change", function () { chooseFile(this); });
    $("restore-btn").addEventListener("click", restore);
    $("cancel-btn").addEventListener("click", function () { clearPending(); $("file").focus(); });
    $("undo-btn").addEventListener("click", undo);
    window.addEventListener("pageshow", function (e) { if (e.persisted) { refresh(); } });
    refresh();
})();
