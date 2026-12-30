/* Records page: lifetime total, latest records, recent workouts, and the best set for every exercise.
   Worked out from the workout history in data.js each time the page opens. */
(function () {
    "use strict";
    var WK = window.WK, host = document.getElementById("records"), DAYS = 5, more = 5;

    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    function row(main, sub, meta) {
        return '<span class="row-main"><span class="log-name">' + esc(main) + '</span>' + (sub ? '<span class="row-sub">' + esc(sub) + '</span>' : "") + '</span><span class="log-meta">' + esc(meta) + '</span>';
    }
    // "185 lb × 8, 8, 7": sets at the same weight share a line.
    function sets(list) {
        var groups = [];
        list.forEach(function (s) {
            var g = groups[groups.length - 1];
            if (!g || g.w !== s.w) { g = { w: s.w, n: [] }; groups.push(g); }
            g.n.push(s.n === null ? "–" : s.n);
        });
        return groups.map(function (g) { return (g.w > 0 ? WK.commas(g.w) + " lb" : WK.noWeight(list[0].x)) + " × " + g.n.join(", "); }).join("; ");
    }
    function lift(e) {
        var when = e.t ? WK.ago(e.t) : "From your earlier logs";
        if (!e.days.length) { return '<li>' + row(e.x, when, WK.setText(e.w, e.n, e.x)) + '</li>'; }
        return '<li><details><summary>' + row(e.x, when, WK.setText(e.w, e.n, e.x)) + '</summary><ul class="day-sets">' +
            e.days.slice(-DAYS).reverse().map(function (d) { return '<li><span>' + esc(WK.ago(d.t)) + '</span><span>' + esc(sets(d.sets)) + '</span></li>'; }).join("") +
            '</ul></details></li>';
    }
    function list(rows) { return '<ul class="log-list">' + rows.map(function (r) { return '<li>' + r + '</li>'; }).join("") + '</ul>'; }

    function render() {
        var o = WK.overview();
        if (!o.lifts.length) {
            host.innerHTML = '<div class="empty"><strong>No records yet</strong>Check off a set in any workout and it shows up here. The first time you do an exercise sets the mark to beat.</div>';
            return;
        }
        var like = WK.compare(o.total, "lifetime"), n = o.workouts.length;
        host.innerHTML =
            (o.total > 0 ? '<section class="lifetime"><p class="summary-total">' + WK.commas(o.total) + ' <small>lb</small></p><p class="summary-like">Lifted over ' + n + " workout" + (n === 1 ? "" : "s") +
                (like ? ", " + esc(like.text) : "") + '.</p></section>' : "") +
            (o.recent.length ? '<h2 class="section-title">Latest records</h2>' + list(o.recent.slice(0, 5).map(function (f) {
                return row(f.x, WK.ago(f.t) + (f.kind === "weight" ? ", heaviest yet" : ", most reps at this weight"), WK.setText(f.w, f.n, f.x));
            })) : "") +
            (n ? '<h2 class="section-title">Recent workouts</h2><p class="section-note">Tap one to see it, fix a mistake or delete it.</p>' + list(o.workouts.slice(-more).reverse().map(function (r) {
                return '<button type="button" class="as-row" data-wk="' + esc(r.id) + '">' + row(r.l || "Workout", WK.ago(r.t), WK.commas(WK.volume(r)) + " lb") + '</button>';
            })) + (n > more ? '<div class="day-actions"><button type="button" class="btn secondary" id="more">Show more</button></div>' : "") : "") +
            '<h2 class="section-title">Best sets</h2><p class="section-note">Tap an exercise to see your last few workouts.</p><ul class="log-list best">' + o.lifts.map(lift).join("") + '</ul>' +
            '<p class="section-note">Records are saved on this device. Use <a href="backup.html">Backup and restore</a> to move them to another one.</p>';
    }
    render();
    host.addEventListener("click", function (e) {
        var b = e.target.closest("[data-wk]");
        if (e.target.id === "more") { more += 20; render(); return; }
        var r = b && WK.workouts().filter(function (x) { return x.id === b.getAttribute("data-wk"); })[0];
        if (r) { window.HISTORY.show([r]); }
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { render(); } });
})();
