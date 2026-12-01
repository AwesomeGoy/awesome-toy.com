(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".samples a[href]"));
  if (!links.length) return;

  var pages = links.map(function (a) {
    var img = a.querySelector("img");
    var cap = a.parentNode && a.parentNode.querySelector("figcaption");
    return {
      href: a.getAttribute("href"),
      alt: (img && img.getAttribute("alt")) || "",
      caption: cap ? cap.textContent.replace(/\s+/g, " ").trim() : ""
    };
  });

  var viewer = document.createElement("div");
  viewer.className = "li-viewer";
  viewer.hidden = true;
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Look inside");
  viewer.innerHTML =
    '<div class="li-toolbar">' +
      '<div class="li-count" aria-live="polite"></div>' +
      '<button type="button" class="li-close" aria-label="Close look inside">&times;</button>' +
    "</div>" +
    '<div class="li-stage">' +
      '<button type="button" class="li-nav li-prev" aria-label="Previous page">&#8249;</button>' +
      '<img alt="">' +
      '<button type="button" class="li-nav li-next" aria-label="Next page">&#8250;</button>' +
    "</div>" +
    '<div class="li-caption"></div>';
  document.body.appendChild(viewer);

  var imgEl = viewer.querySelector(".li-stage img");
  var countEl = viewer.querySelector(".li-count");
  var capEl = viewer.querySelector(".li-caption");
  var prevBtn = viewer.querySelector(".li-prev");
  var nextBtn = viewer.querySelector(".li-next");
  var closeBtn = viewer.querySelector(".li-close");
  var stage = viewer.querySelector(".li-stage");
  var index = 0;
  var lastFocus = null;
  var startX = 0;
  var startY = 0;
  var tracking = false;

  function show(i) {
    index = (i + pages.length) % pages.length;
    var page = pages[index];
    imgEl.src = page.href;
    imgEl.alt = page.alt;
    capEl.textContent = page.caption;
    countEl.textContent = index + 1 + " / " + pages.length;
    prevBtn.hidden = pages.length < 2;
    nextBtn.hidden = pages.length < 2;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    viewer.hidden = false;
    document.body.classList.add("li-open");
    closeBtn.focus();
  }

  function close() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.body.classList.remove("li-open");
    imgEl.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function prev() { show(index - 1); }
  function next() { show(index + 1); }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.defaultPrevented) return;
      if (e.button != null && e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(i);
    });
  });

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);
  closeBtn.addEventListener("click", close);
  viewer.addEventListener("click", function (e) {
    if (e.target === viewer || e.target === capEl || e.target === viewer.querySelector(".li-toolbar")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (viewer.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "ArrowRight") next();
  });

  var swiped = false;
  function endTrack(e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      if (dx < 0) next();
      else prev();
    } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
      swiped = true;
      close();
    }
  }
  stage.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest(".li-nav")) return;
    tracking = true;
    swiped = false;
    startX = e.clientX;
    startY = e.clientY;
    if (stage.setPointerCapture) try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  });
  window.addEventListener("pointerup", endTrack);
  window.addEventListener("pointercancel", function () { tracking = false; });
  viewer.addEventListener("click", function (e) {
    if (!swiped) return;
    swiped = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
})();
