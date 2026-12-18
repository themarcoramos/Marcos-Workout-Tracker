/* Backup and restore: saves everything you've logged to one file, and loads it back on any device.
   Used by backup.html only. A backup file is JSON:
     { app: "marcos-workout-tracker", v: 1, exported: <ISO date>, data: { <storage key>: <saved text>, ... } }
   Only keys this app writes are read, saved or replaced (see isOurs). Other sites on the same
   github.io address share this browser storage, so anything that isn't ours is left alone.
   If a new page starts saving a new kind of key, add it to isOurs or it won't be backed up.
   Kept on this device only, never put in a backup:
     backup:last      when you last backed up
     backup:undo      what was here before the last restore, so it can be undone for a week
     backup:restored  when saved data was last replaced, so pages left open know to reload */
(function () {
    "use strict";

    var APP = "marcos-workout-tracker", VERSION = 1;
    var MAX_FILE = 10 * 1024 * 1024, UNDO_DAYS = 7;
    var K_LAST = "backup:last", K_UNDO = "backup:undo", K_RESTORED = "backup:restored";

    // ---------- which saved keys belong to this app ----------
    var PPL_FIELD = /^(?:p\d+(?:w\d+)?d\d+-|w\d+-(?:d\d+-)?|d\d+-)?(?:ex\d+-(?:warm|work\d+)-(?:w|rpe|done)|sub-[a-z0-9-]+)$/;
    var OWN_FIELD = /^cu-[A-Za-z0-9]{1,32}-\d+-[A-Za-z0-9]{1,32}-(?:sub|w\d+-(?:w|rpe|done))$/;
    var OWN_RUNS = /^custom:sess:[A-Za-z0-9]{1,32}$/;
    function isOurs(k) {
        return k === "lastDay" || k === "custom:program" || k === "custom:exercises" || k === "custom:log" ||
            k.indexOf("hist:") === 0 || PPL_FIELD.test(k) || OWN_FIELD.test(k) || OWN_RUNS.test(k);
    }
    // The few keys that hold structured data have to be the right shape, or the other pages can't read them.
    function isUsable(k, v) {
        if (typeof v !== "string") { return false; }
        var wantsList = k === "custom:exercises" || k === "custom:log";
        if (!wantsList && k !== "lastDay" && k !== "custom:program" && k.indexOf("hist:") !== 0) { return v.length <= 200; }
        var x = parse(v);
        if (wantsList) { return Array.isArray(x); }
        if (!x || typeof x !== "object" || Array.isArray(x)) { return false; }
        return k !== "custom:program" || Array.isArray(x.days);
    }
    function parse(s) { try { return JSON.parse(s); } catch (e) { return null; } }

    // ---------- storage ----------
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function drop(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
    function readAll() {
        var out = {};
        try {
            for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (k && isOurs(k)) { out[k] = localStorage.getItem(k); }
            }
        } catch (e) { /* ignore */ }
        return out;
    }
    function writeAll(data) {
        Object.keys(readAll()).forEach(drop);
        return Object.keys(data).every(function (k) { return put(k, data[k]); });
    }
    // All or nothing: if the new data doesn't fit, what was here goes straight back.
    function replaceAll(data) {
        var before = readAll();
        if (writeAll(data)) { put(K_RESTORED, String(Date.now())); return true; }
        writeAll(before);
        return false;
    }
    function isEmpty(data) { return !Object.keys(data).some(function (k) { return k !== "lastDay"; }); }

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
        var sets = 0;
        Object.keys(data).forEach(function (k) { if (/-work\d+-done$/.test(k) && data[k] === "true") { sets++; } });
        var prog = parse(data["custom:program"] || ""), log = parse(data["custom:log"] || "");
        return [
            ["Ultimate PPL", plural(sets, "set") + " done"],
            ["Your own program", plural(prog && Array.isArray(prog.days) ? prog.days.length : 0, "day") + " built"],
            ["Your own workouts", (Array.isArray(log) ? log.length : 0) + " finished"]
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
        if (!replaceAll(pending.data)) {
            say("restore-status", "There wasn't enough room to restore that backup. What you had here hasn't changed.");
            return;
        }
        var canUndo = hadData && put(K_UNDO, JSON.stringify({ t: Date.now(), data: before }));
        if (!canUndo) { drop(K_UNDO); }
        clearPending();
        refresh();
        say("restore-status", "Your workouts are restored.", true);
    }

    // ---------- undo ----------
    function undoData() {
        var u = parse(get(K_UNDO) || "");
        if (!u || !u.data || typeof u.data !== "object" || !(Date.now() - u.t < UNDO_DAYS * 864e5)) { drop(K_UNDO); return null; }
        return u;
    }
    function undo() {
        var u = undoData();
        if (!u) { refresh(); return; }
        if (!armed($("undo-btn"), "Tap again to undo")) { return; }
        if (!replaceAll(u.data)) { say("restore-status", "The undo didn't work. Your current workouts haven't changed."); return; }
        drop(K_UNDO);
        clearPending();
        refresh();
        say("restore-status", "Undone. This device is back to how it was before the restore.", true);
    }

    // ---------- page ----------
    function refresh() {
        var here = readAll(), none = isEmpty(here), last = parseInt(get(K_LAST), 10), u = undoData();
        renderSummary($("here-list"), here);
        $("backup-btn").disabled = none;
        $("last-backup").textContent = none ? "Nothing to back up yet. Log a workout first."
            : last ? "Last backup: " + fullDate(last) + "." : "You haven't backed up on this device yet.";
        $("undo").hidden = !u;
        if (u) { $("undo-note").textContent = "You restored a backup on " + fullDate(u.t) + ". Undoing brings back what was here before and removes anything logged since."; }
    }

    $("backup-btn").addEventListener("click", backUp);
    $("file").addEventListener("change", function () { chooseFile(this); });
    $("restore-btn").addEventListener("click", restore);
    $("cancel-btn").addEventListener("click", function () { clearPending(); $("file").focus(); });
    $("undo-btn").addEventListener("click", undo);
    window.addEventListener("pageshow", function (e) { if (e.persisted) { refresh(); } });
    refresh();
})();
