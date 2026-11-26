/* FamilyGuard website – small helpers: mobile menu, reveal, unlock-code demo, QR codes, copy buttons, tabs */
(function () {
  "use strict";

  // mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("mainnav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -60px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  function toast(text) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 300); }, 1800);
  }

  // copy buttons: <button class="copy" data-copy="text"> or data-copy-from="#id"
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-copy],[data-copy-from]");
    if (!b) return;
    var text = b.getAttribute("data-copy");
    if (text === null) {
      var src = document.querySelector(b.getAttribute("data-copy-from"));
      text = src ? (src.value !== undefined ? src.value : src.textContent) : "";
    }
    var done = function () { toast(b.getAttribute("data-copied") || "✓"); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    ta.remove();
  }

  // QR codes: <div class="qr" data-qr="url">
  if (window.QRCode) {
    document.querySelectorAll("[data-qr]").forEach(function (el) {
      new QRCode(el, { text: el.getAttribute("data-qr"), width: 320, height: 320, colorDark: "#0e4442", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
      el.removeAttribute("title");
    });
  }

  // tabs: <div class="tabs" data-tabs> <button aria-controls="id">
  document.querySelectorAll("[data-tabs]").forEach(function (bar) {
    var buttons = bar.querySelectorAll("button");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (o) {
          o.setAttribute("aria-selected", o === btn ? "true" : "false");
          var p = document.getElementById(o.getAttribute("aria-controls"));
          if (p) p.hidden = o !== btn;
        });
      });
    });
  });

  // unlock-code demo (example rule: (floor(code / 2) - 13) * 2)
  var demo = document.getElementById("code-demo");
  if (demo) {
    var codeEl = demo.querySelector(".code");
    var input = demo.querySelector("input");
    var msg = demo.querySelector(".msg");
    var steps = demo.querySelector(".steps-out");
    var tries = 0, code = 0;
    var L = JSON.parse(demo.getAttribute("data-texts"));
    var answer = function (k) { return (Math.floor(k / 2) - 13) * 2; };
    var fresh = function () {
      code = 100 + Math.floor(Math.random() * 900);
      codeEl.textContent = code;
      input.value = ""; msg.textContent = ""; msg.className = "msg"; tries = 0;
      if (steps) steps.textContent = "";
    };
    demo.querySelector("form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = input.value.trim();
      if (!/^\d{1,3}$/.test(v)) { msg.textContent = L.digits; msg.className = "msg bad"; return; }
      if (parseInt(v, 10) === answer(code)) {
        msg.textContent = L.ok; msg.className = "msg ok";
        setTimeout(fresh, 2200);
      } else {
        tries++;
        msg.textContent = tries >= 3 ? L.wait : L.bad;
        msg.className = "msg bad";
      }
    });
    demo.querySelector("[data-new]").addEventListener("click", fresh);
    demo.querySelector("[data-show]").addEventListener("click", function () {
      var half = Math.floor(code / 2), exact = code % 2 ? (code / 2).toFixed(1).replace(".", L.dec) + " → " + half : String(half);
      steps.textContent = code + " ÷ 2 = " + exact + "  →  " + half + " − 13 = " + (half - 13) + "  →  " + (half - 13) + " × 2 = " + answer(code);
    });
    fresh();
  }
})();
