// Conveniences only: the page works fully with scripts turned off.
(function () {
  var row = document.getElementById("copy-row");
  var btn = document.getElementById("copy-email");
  var status = document.getElementById("copy-status");
  var link = document.querySelector(".email a");
  if (!row || !btn || !status || !link) return;

  var address = "contact@heveliusai.com";
  row.hidden = false;

  btn.addEventListener("click", function () {
    status.textContent = "";
    function done() { status.textContent = "Address copied."; }
    function fallback() {
      var range = document.createRange();
      range.selectNodeContents(link);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      status.textContent = "Address selected. Copy it with your keyboard.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(address).then(done, fallback);
    } else {
      fallback();
    }
  });
})();

// A table that is wider than the screen scrolls sideways in its own box,
// so each box has a keyboard stop for scrolling it. Where it fits, the stop does nothing; it is
// taken out, and put back as soon as the box overflows again (a narrower window, zoom, larger text).
(function () {
  var boxes = document.querySelectorAll(".scroll[tabindex]");
  if (!boxes.length) return;

  function update() {
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      if (box.scrollWidth > box.clientWidth) box.setAttribute("tabindex", "0");
      else if (box !== document.activeElement) box.removeAttribute("tabindex");
    }
  }

  update();
  if (window.ResizeObserver) {
    var watch = new ResizeObserver(update);
    for (var i = 0; i < boxes.length; i++) {
      watch.observe(boxes[i]);
      if (boxes[i].firstElementChild) watch.observe(boxes[i].firstElementChild);
    }
  } else {
    window.addEventListener("resize", update);
  }
})();

// On phones the header links fold behind a "Menu" button. Without a script the button stays
// hidden and the links stay on screen as a list.
(function () {
  var header = document.querySelector(".site-header");
  var btn = header && header.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  header.classList.add("js-menu");
  btn.hidden = false;
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  // A link inside the page (Contact) closes the list again.
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
  });
})();

// Each prompt on the prompt pages gets a "Copy prompt" button. Without a script the prompt stays on the page,
// selectable, as the email address does.
(function () {
  var boxes = document.querySelectorAll("pre[data-prompt]");
  for (var i = 0; i < boxes.length; i++) {
    (function (pre) {
      var bar = document.createElement("div");
      bar.className = "prompt-tools";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-quiet";
      btn.textContent = "Copy prompt";
      var status = document.createElement("span");
      status.setAttribute("aria-live", "polite");
      bar.appendChild(btn);
      bar.appendChild(status);
      pre.parentNode.insertBefore(bar, pre);
      btn.addEventListener("click", function () {
        status.textContent = "";
        function done() { status.textContent = "Prompt copied."; }
        function fallback() {
          var range = document.createRange();
          range.selectNodeContents(pre);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          status.textContent = "Prompt selected. Copy it with your keyboard.";
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pre.textContent).then(done, fallback);
        } else {
          fallback();
        }
      });
    })(boxes[i]);
  }
})();
