(function () {
  // ---- Edit these. Empty values are hidden automatically. ----
  var PROFILE = {
    linkedin: "",   // e.g. "https://www.linkedin.com/in/your-handle"
    github: ""      // e.g. "https://github.com/your-handle"
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // social links
  var social = $("#social");
  [["GitHub", PROFILE.github], ["LinkedIn", PROFILE.linkedin]].forEach(function (p) {
    if (!p[1]) return;
    var li = document.createElement("li");
    li.innerHTML = '<a href="' + p[1] + '" target="_blank" rel="noopener">' + p[0] + "</a>";
    social.appendChild(li);
  });
  if (!social.children.length) social.remove();

  $("#year").textContent = new Date().getFullYear();

  // nav: shadow on scroll, mobile menu, active link
  var nav = $("#nav"), btn = $("#menuBtn"), links = $("#navLinks");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 24); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  btn.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$("a", links).forEach(function (a) {
    a.addEventListener("click", function () {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
  var secs = $$("main section[id]");
  var navMap = {};
  $$("a", links).forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && navMap[e.target.id]) {
        $$("a", links).forEach(function (a) { a.classList.remove("active"); });
        navMap[e.target.id].classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(function (s) { spy.observe(s); });

  // hero: gold pattern follows the cursor (drifts on touch devices)
  var hero = $(".hero");
  function setGlow(x, y) {
    hero.style.setProperty("--mx", x + "px");
    hero.style.setProperty("--my", y + "px");
  }
  if (!reduce) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      setGlow(e.clientX - r.left, e.clientY - r.top);
    });
    if (window.matchMedia("(hover: none)").matches) {
      var t = 0;
      (function drift() {
        t += 0.008;
        var r = hero.getBoundingClientRect();
        setGlow(r.width * (0.5 + 0.35 * Math.cos(t)), r.height * (0.4 + 0.25 * Math.sin(t * 1.3)));
        requestAnimationFrame(drift);
      })();
    }
  }

  // count-up stats
  function countUp(el) {
    var end = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = pre + end + suf; return; }
    var start = performance.now(), dur = 1400;
    (function step(now) {
      var p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * eased) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  var statObs = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { countUp(e.target); statObs.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(function (el) {
    if (!reduce) el.textContent = (el.dataset.prefix || "") + "0" + (el.dataset.suffix || "");
    statObs.observe(el);
  });

  // gentle reveal for timeline items and project cards
  var revObs = new IntersectionObserver(function (es) {
    es.forEach(function (e, i) {
      if (e.isIntersecting) {
        setTimeout(function () { e.target.classList.add("in"); }, i * 90);
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach(function (el) { revObs.observe(el); });
})();
