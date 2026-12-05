// CR-5: writes the /playbook section "How they work together" (the PDF's page 2 and its three skill dropdowns) from
// docs/cr-5-sources/: the three skills' SKILL.md files, byte for byte as recorded in its README (synced on 3 Dec 2026, the build-loop
// skill replaced on 5 Dec 2026), and pdf-overview.json,
// the PDF's overview text. The section goes between the two cr-5 marker lines of the page. Usage:
//   node tools/make-playbook-skills.mjs [page.html]      (default site/playbook.html)
// The Markdown reader covers only what the three files use: one front matter block, # and ## headings, paragraphs,
// numbered and bulleted lists nested by indent, a paragraph or a quote inside a list item, an HTML comment shown as
// text, and **bold**, *italic* and `code`.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8").replace(/\r\n/g, "\n");
const overview = JSON.parse(read("docs/cr-5-sources/pdf-overview.json"));
const START = "<!-- cr-5: start -->";
const END = "<!-- cr-5: end -->";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
}

function frontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("no front matter");
  const fields = {};
  for (const line of m[1].split("\n")) {
    const f = line.match(/^(\w+):\s*(.*)$/);
    if (f) fields[f[1]] = f[2].startsWith('"') ? JSON.parse(f[2]) : f[2];
  }
  return { fields, body: md.slice(m[0].length) };
}

// Turns the body into HTML. Headings: # becomes h5 and ## h6 (the dropdown's summary is an h3, its parts h4).
function body(md) {
  const out = [];
  const stack = []; // open lists: { tag, indent }
  let para = null;
  const closePara = () => { if (para !== null) { out.push(`<p>${inline(para)}</p>`); para = null; } };
  const closeLists = (indent) => {
    while (stack.length && stack[stack.length - 1].indent >= indent) {
      out.push(`</li></${stack.pop().tag}>`);
    }
  };
  for (const raw of md.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (line === "") { closePara(); continue; }
    const indent = line.match(/^ */)[0].length;
    const text = line.slice(indent);
    const h = text.match(/^(#{1,2}) (.*)$/);
    const ol = text.match(/^(\d+)\. (.*)$/);
    const ul = text.match(/^- (.*)$/);
    const quote = text.match(/^> (.*)$/);
    const comment = text.match(/^<!--.*-->$/);
    if (h && indent === 0) {
      closePara(); closeLists(0);
      const tag = h[1].length === 1 ? "h5" : "h6";
      out.push(`<${tag}>${inline(h[2])}</${tag}>`);
    } else if (ol || ul) {
      closePara();
      const tag = ol ? "ol" : "ul";
      closeLists(indent + 1); // deeper lists end here
      const top = stack[stack.length - 1];
      if (top && top.indent === indent && top.tag === tag) {
        out.push("</li>"); // the next item of the same list: one list, never a restarted one
      } else {
        if (top && top.indent === indent) out.push(`</li></${stack.pop().tag}>`); // a different kind of list
        const start = ol && ol[1] !== "1" ? ` start="${ol[1]}"` : "";
        out.push(`<${tag}${start}>`);
        stack.push({ tag, indent });
      }
      out.push(`<li>${inline(ol ? ol[2] : ul[1])}`);
    } else if (quote) {
      closePara();
      closeLists(indent); // a quote indented under a list item stays inside that item
      out.push(`<blockquote><p>${inline(quote[1])}</p></blockquote>`);
    } else if (comment) {
      closePara(); closeLists(0);
      out.push(`<p><code>${esc(text)}</code></p>`);
    } else if (stack.length && indent > stack[0].indent) {
      // An indented paragraph after a blank line belongs to the outer item it is indented under: 1.13's "Times in the
      // control file ..." sits at the indent of item 13's bullets, so those bullets end and the paragraph joins item 13.
      closePara();
      closeLists(indent);
      out.push(`<p>${inline(text)}</p>`);
    } else {
      closeLists(0);
      para = para === null ? text : `${para} ${text}`;
    }
  }
  closePara();
  closeLists(0);
  return out.join("\n");
}

function skillFold(skill, i) {
  const { fields, body: md } = frontMatter(read(`docs/cr-5-sources/${skill.name}.md`));
  if (fields.name !== skill.name) throw new Error(`${skill.name}: front matter names ${fields.name}`);
  const covers = skill.covers.map(([lead, rest]) => `<li><strong>${inline(lead)}</strong> ${inline(rest)}</li>`).join("\n");
  return `<details class="fold skill" id="${skill.name}" data-skill="${skill.name}">
<summary><h3 class="skill-head"><span class="skill-eyebrow">${esc(skill.eyebrow)}</span> <span class="skill-name">${esc(skill.name)}</span> <span class="skill-sub">${esc(skill.subtitle)}</span></h3></summary>
<div class="skill-body">
<p>${inline(skill.intro)}</p>
<div class="skill-note"><p><strong>When it is loaded:</strong> ${inline(skill.when)}</p><p><strong>Length:</strong> ${inline(skill.length)}</p></div>
<h4>What it covers</h4>
<ul class="skill-covers">
${covers}
</ul>
<h4>${esc(skill.name)}: the whole skill</h4>
<div class="skill-text" data-source="docs/cr-5-sources/${skill.name}.md">
<dl class="skill-meta"><div><dt>name:</dt> <dd>${esc(fields.name)}</dd></div><div><dt>description:</dt> <dd>${esc(fields.description)}</dd></div></dl>
${body(md)}
</div>
</div>
</details>`;
}

function section() {
  const steps = overview.together.map((t) => `<li><strong>${inline(t.lead)}</strong> <code>${esc(t.skill)}</code> ${inline(t.rest)}</li>`).join("\n");
  const rows = overview.rules.map(([rule, where], i) => `<tr><th scope="row">${i + 1}</th><td>${inline(rule)}</td><td>${inline(where)}</td></tr>`).join("\n");
  return `${START}
  <section id="together" aria-labelledby="together-h">
    <div class="wrap stack">
      <div class="section-head flush"><h2 id="together-h">How they work together</h2></div>
      <ol class="together">
${steps}
      </ol>
      <div class="block">
        <h3 id="where-h">${esc(overview.rulesTitle)}</h3>
        <section class="scroll" tabindex="0" aria-label="${esc(overview.rulesTitle)}"><table class="where">
          <thead><tr><th scope="col"><span class="visually-hidden">Number</span></th><th scope="col">Rule</th><th scope="col">Skill and section</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table></section>
        <p class="muted"><small>${inline(overview.rulesNote)}</small></p>
      </div>
      <div class="skills-full">
${overview.skills.map(skillFold).join("\n")}
      </div>
      <p class="muted"><small>${esc(overview.updated)}</small></p>
    </div>
  </section>
  ${END}`;
}

// A file path, relative or absolute, on any system (a Windows path such as C:\... is not a web address).
const target = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL("site/playbook.html", root));
const page = readFileSync(target, "utf8");
const a = page.indexOf(START);
const b = page.indexOf(END);
if (a < 0 || b < a) throw new Error(`${target}: the two cr-5 marker lines were not found`);
writeFileSync(target, page.slice(0, a) + section() + page.slice(b + END.length));
console.log(`wrote the cr-5 section into ${target}`);
