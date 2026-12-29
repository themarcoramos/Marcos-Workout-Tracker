/* Settings page. Saved under "opts" (see data.js), and included in backups. */
(function () {
    "use strict";
    var WK = window.WK, o = WK.opts(), err = document.getElementById("save-error");
    function save(k, v) { if (!WK.setOpt(k, v)) { err.hidden = false; } o = WK.opts(); }
    document.querySelectorAll("input[data-opt]").forEach(function (box) {
        var k = box.getAttribute("data-opt");
        box.checked = o[k];
        box.addEventListener("change", function () { save(k, box.checked); });
    });
    document.getElementById("test-sound").addEventListener("click", function () {
        var was = WK.opts().sound;
        if (!was) { document.getElementById("sound-note").textContent = "Turn the timer sound on first."; return; }
        window.restSound.ready(); window.restSound.play();
        document.getElementById("sound-note").textContent = "Didn't hear it? Turn up the volume and check that silent mode is off.";
    });
    function chips(id, list, on, tap) {
        var host = document.getElementById(id);
        function draw() {
            host.innerHTML = list.map(function (x) { return '<button type="button" class="pick-chip" data-x="' + x + '" aria-pressed="' + on(x) + '">' + x + ' lb</button>'; }).join("");
        }
        host.addEventListener("click", function (e) { var b = e.target.closest("[data-x]"); if (b) { tap(+b.getAttribute("data-x")); draw(); } });
        draw();
    }
    chips("bars", [45, 35, 33, 25], function (x) { return o.bar === x; }, function (x) { save("bar", x); });
    chips("plates", [45, 35, 25, 10, 5, 2.5], function (x) { return o.plates.indexOf(x) >= 0; }, function (x) {
        save("plates", o.plates.indexOf(x) >= 0 ? o.plates.filter(function (p) { return p !== x; }) : o.plates.concat(x));
    });
})();
