/* ============================================================
   AiT — interaction layer
   Reveals · magnetic CTAs · language · filters · accordion
   ============================================================ */
(function () {
  "use strict";

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Language — English ⇄ اردو
     --------------------------------------------------------- */
  var UR = window.AIT_UR || {};
  var base = new Map();
  $$("[data-i18n]").forEach(function (el) { base.set(el, { html: false, v: el.textContent }); });
  $$("[data-i18n-html]").forEach(function (el) { base.set(el, { html: true, v: el.innerHTML }); });

  var seg = $("#seg");
  var segPill = $("#segPill");
  var lang = "en";
  try { lang = localStorage.getItem("ait-lang") || "en"; } catch (e) {}

  function movePill() {
    if (!seg || !segPill) return;
    var active = seg.querySelector('.seg__btn[data-lang="' + lang + '"]');
    if (!active) return;
    segPill.style.width = active.offsetWidth + "px";
    segPill.style.transform = "translateX(" + (active.offsetLeft - 3) + "px)";
  }

  function applyLang(next) {
    var ur = next === "ur";

    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      el.textContent = ur && UR[k] != null ? UR[k] : base.get(el).v;
    });
    $$("[data-i18n-html]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-html");
      el.innerHTML = ur && UR[k] != null ? UR[k] : base.get(el).v;
    });

    document.documentElement.lang = ur ? "ur" : "en";
    document.documentElement.dir = ur ? "rtl" : "ltr";
    document.body.classList.toggle("ur", ur);

    $$(".seg__btn").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-lang") === next);
    });

    // The h1 is swapped wholesale, so its masked lines are new nodes. Commit
    // their start state with a forced reflow before arming the transition —
    // without it the transition can latch part-way and freeze the headline.
    var h1 = $("#heroH1");
    if (h1) {
      var lns = $$(".ln", h1);
      lns.forEach(function (l) { l.classList.remove("is-in"); });
      void h1.offsetHeight;
      requestAnimationFrame(function () {
        lns.forEach(function (l) { l.classList.add("is-in"); });
      });
    }
    // Keep an open answer correctly sized after the script change
    $$(".qa.is-open .qa__a").forEach(function (a) { a.style.maxHeight = a.scrollHeight + "px"; });

    requestAnimationFrame(movePill);
    try { localStorage.setItem("ait-lang", next); } catch (e) {}
  }

  if (seg) {
    seg.addEventListener("click", function (e) {
      var btn = e.target.closest(".seg__btn");
      if (!btn) return;
      var next = btn.getAttribute("data-lang");
      if (next === lang) return;
      lang = next;
      applyLang(lang);
    });
  }
  applyLang(lang);
  window.addEventListener("load", movePill);
  window.addEventListener("resize", movePill);

  /* ---------------------------------------------------------
     Nav — stuck state + mobile
     --------------------------------------------------------- */
  var nav = $("#nav");
  var burger = $("#burger");
  var navLinks = $("#navLinks");

  if (burger) {
    burger.addEventListener("click", function () { nav.classList.toggle("is-open"); });
    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("is-open"); });
    });
  }

  /* ---------------------------------------------------------
     Scroll: progress bar + nav state + reveals
     Single rAF-throttled listener.
     --------------------------------------------------------- */
  var progress = $("#progress");
  var steps = $("#steps");
  var pending = false;

  var reveals = $$("[data-rv]");
  var lines = $$(".ln");

  // On the first pass, reveal anything already on screen — otherwise on a
  // short viewport the hero's CTA falls below the 0.88 trigger and the primary
  // button stays invisible until the visitor scrolls. Later passes use the
  // tighter trigger so lower sections animate as they are reached.
  var firstSweep = true;

  function sweep() {
    // Positional sweep. Runs on scroll, on load, and on a couple of delayed
    // ticks — so a reload that restores mid-page scroll, or a deep link to an
    // anchor, still reveals everything without waiting for a scroll event.
    var trigger = window.innerHeight * (firstSweep ? 1 : 0.88);
    firstSweep = false;

    for (var i = reveals.length - 1; i >= 0; i--) {
      if (reveals[i].getBoundingClientRect().top < trigger) {
        reveals[i].classList.add("is-in");
        reveals.splice(i, 1);
      }
    }
    for (var j = lines.length - 1; j >= 0; j--) {
      if (lines[j].getBoundingClientRect().top < trigger) {
        lines[j].classList.add("is-in");
        lines.splice(j, 1);
      }
    }
    if (steps && !steps.classList.contains("is-lit") &&
        steps.getBoundingClientRect().top < window.innerHeight * 0.75) {
      steps.classList.add("is-lit");
    }
  }

  function paint() {
    var y = window.pageYOffset;

    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    }
    if (nav) nav.classList.toggle("is-stuck", y > 40);
    pending = false;
  }

  function onScroll() {
    // The sweep runs synchronously rather than inside the rAF callback: a
    // throttled tab can stop servicing rAF entirely, and content appearing
    // must not depend on that. Only the cosmetic work is deferred to a frame.
    sweep();
    if (!pending) { pending = true; requestAnimationFrame(paint); }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  // Belt and braces: an observer catches anything the sweep hasn't, and fires
  // on observation regardless of whether a scroll event ever happens.
  if ("IntersectionObserver" in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        if (e.target === steps) e.target.classList.add("is-lit");
        rio.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-rv], .ln").forEach(function (el) { rio.observe(el); });
    if (steps) rio.observe(steps);
  }

  onScroll();
  window.addEventListener("load", onScroll);
  setTimeout(onScroll, 350);
  setTimeout(onScroll, 1200);

  /* Safety net.
     A transition that is interrupted mid-flight — most often because the tab
     was backgrounded or occluded while it ran — can freeze part-way and leave
     content permanently invisible. Content must never depend on an animation
     finishing, so anything already marked as revealed but still not at its end
     state gets snapped there. Elements animating normally are left alone. */
  function rescue() {
    $$("[data-rv].is-in").forEach(function (el) {
      if (parseFloat(getComputedStyle(el).opacity) < 1) {
        el.style.transition = "none";
        el.style.opacity = "1";
        el.style.transform = "none";
      }
    });
    $$(".ln.is-in > i").forEach(function (i) {
      var t = getComputedStyle(i).transform;
      if (t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)") {
        i.style.transition = "none";
        i.style.transform = "none";
      }
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) setTimeout(rescue, 1400);
  });
  window.addEventListener("focus", function () { setTimeout(rescue, 1400); });
  setInterval(rescue, 3000);

  /* ---------------------------------------------------------
     Counters — ease-out, tabular figures
     --------------------------------------------------------- */
  function runCount(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var dur = 1700;
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target.toLocaleString("en-US");
    }
    requestAnimationFrame(frame);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduced) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (parseFloat(el.getAttribute("data-count")) || 0).toLocaleString("en-US");
    });
  }

  /* ---------------------------------------------------------
     Magnetic CTAs — pointer-following, springs back on leave
     --------------------------------------------------------- */
  if (!reduced && window.matchMedia("(hover: hover)").matches) {
    $$("[data-magnetic]").forEach(function (el) {
      var strength = 0.28;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + dx * strength + "px," + dy * strength * 0.6 + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
        el.style.transform = "translate(0,0)";
        setTimeout(function () { el.style.transition = ""; }, 600);
      });
      el.addEventListener("pointerenter", function () { el.style.transition = ""; });
    });
  }

  /* ---------------------------------------------------------
     Course filters
     --------------------------------------------------------- */
  var filterBtns = $$(".filters button");
  var cards = $$(".card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (c) {
        var show = f === "all" || c.getAttribute("data-cat") === f;
        c.classList.toggle("is-hidden", !show);
        if (show) c.classList.add("is-in");
      });
    });
  });

  /* ---------------------------------------------------------
     FAQ accordion
     --------------------------------------------------------- */
  $$(".qa__q").forEach(function (q) {
    q.addEventListener("click", function () {
      var item = q.parentElement;
      var open = item.classList.contains("is-open");
      $$(".qa").forEach(function (i) {
        i.classList.remove("is-open");
        $(".qa__a", i).style.maxHeight = null;
      });
      if (!open) {
        item.classList.add("is-open");
        var a = $(".qa__a", item);
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------------------------------------------------------
     Countdown — next intake
     --------------------------------------------------------- */
  var cd = $("#countdown");
  if (cd) {
    var target = new Date("2026-08-20T09:00:00").getTime();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    function tick() {
      var d = Math.max(target - Date.now(), 0);
      var set = function (k, v) {
        var el = cd.querySelector('[data-cd="' + k + '"]');
        if (el) el.textContent = pad(v);
      };
      set("days",  Math.floor(d / 864e5));
      set("hours", Math.floor((d % 864e5) / 36e5));
      set("mins",  Math.floor((d % 36e5) / 6e4));
      set("secs",  Math.floor((d % 6e4) / 1e3));
    }
    tick();
    setInterval(tick, 1000);
  }
})();
