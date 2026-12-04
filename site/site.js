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

// The header's Tools menu is a <details> disclosure and works without a script. The script only closes it on Escape
// (focus goes back to "Tools") or on a click or tap outside it.
(function () {
  var menus = document.querySelectorAll(".site-nav details");
  if (!menus.length) return;
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    for (var i = 0; i < menus.length; i++) {
      if (menus[i].open) {
        menus[i].open = false;
        menus[i].querySelector("summary").focus();
      }
    }
  });
  document.addEventListener("click", function (e) {
    for (var i = 0; i < menus.length; i++) if (menus[i].open && !menus[i].contains(e.target)) menus[i].open = false;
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

// CR-6 S7 (spec 6.1): each command block gets a "Copy" button, the same way the prompts do. Without a script the
// commands stay on the page, selectable, in a box the keyboard can reach and scroll.
(function () {
  var blocks = document.querySelectorAll("pre.cmd");
  for (var i = 0; i < blocks.length; i++) {
    (function (pre) {
      var box = pre.closest("section.scroll") || pre;
      var bar = document.createElement("div");
      bar.className = "cmd-tools";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-quiet";
      btn.textContent = "Copy";
      var label = box.getAttribute("aria-label");
      if (label) btn.setAttribute("aria-label", "Copy: " + label);
      var status = document.createElement("span");
      status.setAttribute("aria-live", "polite");
      bar.appendChild(btn);
      bar.appendChild(status);
      box.parentNode.insertBefore(bar, box);
      // A link to the command (such as #terminal) lands on its bar, so the Copy button is in view and next in Tab order.
      if (box.id) { bar.id = box.id; box.removeAttribute("id"); }
      btn.addEventListener("click", function () {
        status.textContent = "";
        function done() { status.textContent = "Copied."; }
        function fallback() {
          var range = document.createRange();
          range.selectNodeContents(pre);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          status.textContent = "Selected. Copy it with your keyboard.";
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pre.textContent).then(done, fallback);
        } else {
          fallback();
        }
      });
    })(blocks[i]);
  }
})();
