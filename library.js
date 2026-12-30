/* Exercise library page: search every exercise, filter by muscle or equipment, and open its form video. */
(function () {
    "use strict";
    var WK = window.WK, LIB = window.EXERCISE_LIBRARY, best = {}, group = "All", gear = "";
    var search = document.getElementById("q"), list = document.getElementById("list"), count = document.getElementById("count");
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
    WK.overview().lifts.forEach(function (l) { best[l.x] = l; });
    var GEAR = {}; window.EXERCISE_GEAR.forEach(function (g) { GEAR[g[0]] = g[1]; });
    GEAR.plate = "Plate-loaded machine"; GEAR.other = "Other equipment"; GEAR.body = "No weights"; GEAR.mach = "Machine or cable";
    var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    function chips(id, rows, now) {
        document.getElementById(id).innerHTML = rows.map(function (r) { return '<button type="button" class="pick-chip" data-v="' + esc(r[0]) + '" aria-pressed="' + (r[0] === now) + '">' + esc(r[1]) + '</button>'; }).join("");
    }
    function draw() {
        chips("groups", ["All"].concat(window.EXERCISE_GROUPS).map(function (g) { return [g, g]; }), group);
        chips("gear", [["", "Any equipment"]].concat(window.EXERCISE_GEAR), gear);
        var words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        var hits = LIB.filter(function (e) {
            if (group !== "All" && e.g !== group) { return false; }
            if (gear && e.q !== gear && !(gear === "mach" && e.q === "plate")) { return false; }
            var hay = (e.n + " " + (e.a || []).join(" ") + " " + e.g).toLowerCase();
            return words.every(function (w) { return hay.indexOf(w) >= 0; });
        });
        count.textContent = hits.length + (hits.length === 1 ? " exercise" : " exercises");
        list.innerHTML = hits.map(function (e) {
            var b = best[WK.lift(e.n)];
            return '<li><span class="row-main"><span class="log-name">' + esc(e.n) + '</span><span class="row-sub">' + esc(e.g + " · " + GEAR[e.q]) +
                (b && b.w > 0 ? "<br>Your best: " + esc(WK.setText(b.w, b.n, b.x)) : "") + '</span></span>' +
                '<a class="yt-btn" href="' + esc(e.u) + '" target="_blank" rel="noopener" aria-label="Form video for ' + esc(e.n) + '">' + PLAY + 'Form</a></li>';
        }).join("");
        list.hidden = !hits.length;
        document.getElementById("none").hidden = !!hits.length;
    }
    search.addEventListener("input", draw);
    document.getElementById("groups").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { group = b.getAttribute("data-v"); draw(); } });
    document.getElementById("gear").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { gear = b.getAttribute("data-v"); draw(); } });
    draw();
})();
