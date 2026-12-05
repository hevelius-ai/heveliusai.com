// Mock-up only, not part of the design. ?a2=16 shows decision A2's option: every word in the four diagrams at 16 px or
// more on screen. The drawings may use the full column, and each word smaller than 16 px on screen is enlarged to 16 px
// (words already larger keep their size). The build would set these sizes in the stylesheet instead.
(function () {
  var q = new URLSearchParams(location.search);
  // ?pb=a or ?pb=b: the two options for the playbook drawing (owner to choose); without it, today's drawing.
  if (q.get("pb") === "a" || q.get("pb") === "b") document.documentElement.classList.add("mk-pb-" + q.get("pb"));
  // ?hc=link: the Contact item in the header drawn as a plain link, like the other header links (a decision to show).
  if (q.get("hc") === "link") document.documentElement.classList.add("mk-hc-link");
  var a2 = q.get("a2");
  if (a2 !== "16" && a2 !== "col") return;
  document.documentElement.classList.add("mk-a2");
  // ?a2=col: the AsBuild ring, the AsRecorded ring and the playbook drawing use their one-column (phone) drawing at
  // every width; AsChecked keeps its wide drawing. Then every word is set to 16 px or more.
  if (a2 === "col" && /^\/(asbuild|asrecorded|playbook)\/?$/.test(location.pathname)) document.documentElement.classList.add("mk-a2-col");
  function fit() {
    var svgs = document.querySelectorAll("main .diagram svg");
    for (var i = 0; i < svgs.length; i++) {
      var s = svgs[i], box = s.getBoundingClientRect(), vb = s.viewBox && s.viewBox.baseVal;
      if (!box.width || !vb || !vb.width) continue;
      var scale = box.width / vb.width, texts = s.querySelectorAll("text");
      for (var j = 0; j < texts.length; j++) {
        var t = texts[j];
        if (!t.dataset.base) t.dataset.base = parseFloat(getComputedStyle(t).fontSize);
        var base = parseFloat(t.dataset.base), want = Math.max(base, 16 / scale);
        t.style.fontSize = want.toFixed(2) + "px";
      }
    }
  }
  window.addEventListener("load", fit);
  window.addEventListener("resize", fit);
})();
