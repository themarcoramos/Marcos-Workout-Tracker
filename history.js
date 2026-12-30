/* Looking back at finished workouts, and correcting them. Used by the Progress and Records pages. Saving is in data.js. */
(function () {
    "use strict";
    var WK = window.WK;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function date(t) { return new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
    function setsText(list) { return list.map(function (s) { return esc(WK.setText(s.w, s.n, s.x)) + (s.e ? " at RPE " + esc(s.e) : ""); }).join("<br>"); }
    function sheet(title, html, close) {
        document.querySelectorAll("dialog.detail").forEach(function (x) { x.remove(); });
        var d = document.createElement("dialog"); d.className = "sheet detail"; d.setAttribute("aria-label", title);
        d.innerHTML = '<div class="sheet-inner"><div class="sheet-grab"></div><div class="picker-top"><h2>' + esc(title) + '</h2><button type="button" class="mini-btn" data-close>' + close + '</button></div>' + html + '</div>';
        d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) { d.close(); } });
        d.addEventListener("close", function () { d.remove(); });
        document.body.appendChild(d); d.showModal(); d.scrollTop = 0; return d;
    }
    function byLift(r) {
        var by = [], ix = {};
        r.s.forEach(function (s) { var x = WK.clean(s.x); if (!Object.prototype.hasOwnProperty.call(ix, x)) { ix[x] = by.length; by.push([x, []]); } by[ix[x]][1].push(s); });
        return by;
    }
    // One or more workouts from the same day.
    function show(list) {
        var d = sheet(date(list[0].t), list.map(function (r, n) {
            return '<h3>' + esc(r.l || "Workout") + '</h3><p class="section-note">' + r.s.length + (r.s.length === 1 ? " set, " : " sets, ") + WK.commas(WK.volume(r)) + ' lb lifted</p><ul class="log-list sets-list">' +
                byLift(r).map(function (b) { return '<li><span class="log-name">' + esc(b[0]) + '</span><span class="log-meta">' + setsText(b[1]) + '</span></li>'; }).join("") + '</ul>' +
                '<div class="two-btns"><button type="button" class="btn secondary" data-edit="' + n + '">Edit</button><button type="button" class="btn plain-red" data-del="' + n + '">Delete</button></div>';
        }).join(""), "Done");
        d.addEventListener("click", function (e) {
            var ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
            if (ed) { edit(list[+ed.getAttribute("data-edit")]); }
            if (del) {
                if (!del.classList.contains("is-armed")) { del.classList.add("is-armed"); del.textContent = "Tap again to delete"; setTimeout(function () { del.classList.remove("is-armed"); del.textContent = "Delete"; }, 4500); return; }
                if (WK.deleteWorkout(list[+del.getAttribute("data-del")].id)) { window.reloadWith("Workout deleted", "It's out of your history and records."); }
            }
        });
    }
    function box(k, v, label, extra) { return '<input class="in" type="number" step="any" data-k="' + k + '" value="' + esc(v) + '" aria-label="' + esc(label) + '" ' + extra + '>'; }
    function edit(r) {
        var d = sheet("Edit workout", '<p class="sheet-sub">' + esc((r.l || "Workout") + ", " + date(r.t)) + '</p><form novalidate>' + byLift(r).map(function (b) {
            return '<fieldset class="fix"><legend>' + esc(b[0]) + '</legend><div class="fix-row fix-head" aria-hidden="true"><span>Weight</span><span>Reps</span><span>RPE</span><span></span></div>' + b[1].map(function (s, n) {
                var say = b[0] + ", set " + (n + 1) + " ";
                return '<div class="fix-row" data-i="' + esc(s.i) + '">' + box("w", s.w > 0 ? s.w : "", say + "weight in pounds", 'inputmode="decimal" min="0" max="2000" placeholder="lbs"') + box("n", s.n === null ? "" : s.n, say + "reps", 'inputmode="numeric" min="0" max="999" placeholder="–"') +
                    box("e", s.e, say + "RPE, 1 to 10", 'inputmode="decimal" min="1" max="10" placeholder="–"') + '<button type="button" class="fix-del" aria-label="Remove ' + esc(say) + '">×</button></div>';
            }).join("") + '</fieldset>';
        }).join("") + '<p class="form-error" role="alert"></p><div class="day-actions sticky"><button type="submit" class="btn">Save changes</button></div></form>', "Cancel"), form = d.querySelector("form"), err = d.querySelector(".form-error");
        d.addEventListener("click", function (e) {
            var x = e.target.closest(".fix-del"); if (!x) { return; }
            var row = x.closest(".fix-row"), set = row.parentNode; row.remove(); if (!set.querySelector("[data-i]")) { set.remove(); }
        });
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var by = {}, bad = null, out = []; r.s.forEach(function (s) { by[s.i] = s; });
            form.querySelectorAll(".fix-row[data-i]").forEach(function (row) {
                var old = by[row.getAttribute("data-i")], v = {};
                row.querySelectorAll("input").forEach(function (f) {
                    var k = f.getAttribute("data-k"), n = f.value === "" ? null : parseFloat(f.value), ok = f.validity.badInput ? false : n === null || (n >= +f.min && n <= +f.max && (k !== "n" || n === Math.round(n)));
                    if (ok) { f.removeAttribute("aria-invalid"); } else { f.setAttribute("aria-invalid", "true"); bad = bad || [k, f]; }
                    v[k] = n;
                });
                row.v = { i: old.i, x: old.x, w: v.w || 0, n: v.n, e: v.e === null ? "" : String(v.e), t: old.t };
            });
            if (bad) { err.textContent = { w: "Weights go up to 2,000 lb.", n: "Reps are whole numbers up to 999.", e: "RPE runs from 1 to 10." }[bad[0]]; bad[1].focus(); return; }
            // Keep the sets in the order you did them.
            var now = {}; form.querySelectorAll(".fix-row[data-i]").forEach(function (row) { now[row.v.i] = row.v; });
            r.s.forEach(function (s) { if (now[s.i]) { out.push(now[s.i]); } });
            if (!out.length) { err.textContent = "That's every set. To remove the whole workout, go back and tap Delete."; return; }
            if (WK.editWorkout(r.id, out)) { window.reloadWith("Workout updated", "Your records and charts are up to date."); } else { err.textContent = "Your browser isn't letting this page save."; }
        });
    }
    window.HISTORY = { show: show, edit: edit, setsText: setsText };
})();
