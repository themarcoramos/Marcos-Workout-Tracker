/* Barcode scanner. The camera picture is read on this device and never leaves it.
   Reading is done by zxing-wasm (MIT, in vendor/zxing), because iPhones don't have a built-in reader for web apps.
   Home Screen apps on iPhone sometimes get a black or sideways picture, so a photo or the typed number works too. */
(function () {
    "use strict";
    var loading = null, READ = { formats: ["EAN13", "EAN8", "UPCA", "UPCE"], tryHarder: true, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 1, textMode: "Plain" };
    function reader() {
        if (!loading) {
            loading = new Promise(function (ok, no) {
                var s = document.createElement("script");
                s.src = "vendor/zxing/reader.js"; s.onerror = function () { no(new Error("load")); };
                s.onload = function () {
                    window.ZXingWASM.prepareZXingModule({ overrides: { locateFile: function (p, base) { return /\.wasm$/.test(p) ? "vendor/zxing/" + p : base + p; } }, fireImmediately: true }).then(function () { ok(window.ZXingWASM); }, no);
                };
                document.head.appendChild(s);
            });
            loading.catch(function () { loading = null; });
        }
        return loading;
    }
    function read(image) {   // resolves to the barcode's digits, or ""
        return reader().then(function (z) { return z.readBarcodes(image, READ); }).then(function (r) {
            var code = r.length && r[0].isValid !== false ? String(r[0].text).replace(/\D/g, "") : "";
            return window.NU.valid(code) || window.NU.longUPC(code) ? code : "";
        });
    }
    function pixels(src, sx, sy, sw, sh, most) {
        var k = Math.min(1, most / Math.max(sw, sh)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
        var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
        return x.getImageData(0, 0, c.width, c.height);
    }
    function fromPhoto(file) {
        return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(file); i.onload = function () { ok(i); URL.revokeObjectURL(u); }; i.onerror = no; i.src = u; }).then(function (i) {
            var w = i.naturalWidth, h = i.naturalHeight;
            return read(pixels(i, 0, 0, w, h, 1600)).then(function (c) { return c || read(pixels(i, w * 0.2, h * 0.2, w * 0.6, h * 0.6, 1600)); });
        });
    }
    // found(code, ui) runs once per barcode. ui: { say(text), close(), open() }
    function open(found) {
        var NU = window.NU, $ = NU.$, stream = null, stopped = false, busy = false, got = false, dark = 0;
        var d = NU.sheet("Scan a barcode", '<div class="cam" id="cam"><video id="cam-v" playsinline muted autoplay></video><span class="cam-box" aria-hidden="true"></span><button type="button" class="cam-light" id="cam-light" hidden aria-pressed="false">Light</button></div>' +
            '<p class="scan-say" id="cam-say" role="status">Starting the camera…</p>' +
            '<div class="day-actions"><label class="btn secondary" for="cam-photo">Take a photo instead</label><input class="sr-only" type="file" id="cam-photo" accept="image/*" capture="environment"></div>' +
            '<form class="inline-form" id="cam-form" novalidate><input class="in" id="cam-code" type="text" inputmode="numeric" maxlength="20" placeholder="Or type the number" aria-label="Barcode number" autocomplete="off"><button type="submit" class="btn">Look up</button></form>' +
            '<p class="section-note">The picture stays on this device. Only the barcode number is sent, to Open Food Facts.</p>', "Cancel");
        d.classList.add("tall");
        var v = $("cam-v"), ui = { say: function (t) { if ($("cam-say")) { $("cam-say").textContent = t; } }, close: function () { d.close(); }, open: function () { return d.isConnected && d.open; } };
        function stop() { stopped = true; if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
        d.addEventListener("close", stop);
        document.addEventListener("visibilitychange", function hide() { if (document.hidden && stream) { stop(); $("cam") && ($("cam").hidden = true); ui.say("The camera stopped when you left. Close this and scan again."); } if (!d.isConnected) { document.removeEventListener("visibilitychange", hide); } });
        function hit(code) { if (got) { return; } got = true; stop(); if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } } if ($("cam")) { $("cam").classList.add("is-hit"); } found(code, ui); }
        function noCamera(text) { $("cam").hidden = true; ui.say(text); }
        function loop() {
            if (stopped || !d.isConnected) { return; }
            var w = v.videoWidth, h = v.videoHeight;
            if (busy || !w) { setTimeout(loop, 120); return; }
            busy = true;
            var side = Math.min(w, h), img = pixels(v, (w - side) / 2, (h - side) / 2, side, side, 1080);
            if (dark >= 0) {   // some Home Screen apps get a black picture: say so instead of scanning nothing
                var sum = 0; for (var i = 0; i < img.data.length; i += 4000) { sum += img.data[i] + img.data[i + 1] + img.data[i + 2]; }
                if (sum === 0) { dark++; if (dark === 15) { ui.say("The camera picture is black. Take a photo of the barcode instead."); } } else { dark = -1; ui.say("Hold the barcode inside the frame."); }
            }
            read(img).then(function (code) { busy = false; if (code && !stopped) { hit(code); } else { setTimeout(loop, 90); } }, function () { busy = false; noCamera("The scanner couldn't load. Check your connection, or type the number."); });
        }
        $("cam-photo").addEventListener("change", function (e) {
            var f = e.target.files[0]; if (!f) { return; }
            ui.say("Reading the photo…");
            fromPhoto(f).then(function (c) { if (c) { hit(c); } else { ui.say("Couldn't find a barcode in that photo. Get closer, keep it flat and sharp, or type the number."); } }, function () { ui.say("Couldn't read that photo. Try another, or type the number."); });
            e.target.value = "";
        });
        $("cam-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var c = $("cam-code").value.replace(/\D/g, "");
            if (NU.valid(c) || NU.longUPC(c)) { hit(c); } else { ui.say("That number doesn't look right. Type every digit under the barcode, including the small ones at each end."); }
        });
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { noCamera("This browser can't open the camera here. Take a photo of the barcode, or type the number."); return d; }
        reader().catch(function () { /* said when the first picture is read */ });
        navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(function (s) {
            stream = s;
            if (stopped || !d.isConnected) { stop(); return; }
            v.srcObject = s; var p = v.play(); if (p && p.catch) { p.catch(function () { /* autoplay covers it */ }); }
            ui.say("Hold the barcode inside the frame.");
            var track = s.getVideoTracks()[0], can = track.getCapabilities ? track.getCapabilities() : {};
            if (can.torch) {
                var b = $("cam-light"); b.hidden = false;
                b.addEventListener("click", function () { var on = b.getAttribute("aria-pressed") !== "true"; track.applyConstraints({ advanced: [{ torch: on }] }).then(function () { b.setAttribute("aria-pressed", String(on)); }, function () { b.hidden = true; }); });
            }
            loop();
        }, function (e) {
            if (!d.isConnected) { return; }
            noCamera(e && e.name === "NotAllowedError" ? "Camera access is off for this app. Allow it in your phone's settings, or take a photo of the barcode instead." : "Couldn't open the camera. Take a photo of the barcode, or type the number.");
        });
        return d;
    }
    window.SCAN = { open: open, fromPhoto: fromPhoto, read: read };
})();
