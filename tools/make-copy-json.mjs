// Turns the approved CR-4 copy into tests/cr4-copy.json: one entry per piece of visible text, with its page and section.
// Inputs (docs/cr-4-copy/): the approved copy file, the kept live fields, and the fixed texts. Run: node tools/make-copy-json.mjs
// Rules (design section 3): a field with several parts is split by line; slot labels ("For you if:"), arrows, list numbers
// and the "Button:" prefix are markup, not text; a decision word ("keep") is not an entry. Check C3 finds every entry on its page.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DIR = new URL("../docs/cr-4-copy/", import.meta.url);
const read = (name) => readFileSync(new URL(name, DIR), "utf8").replace(/\r\n/g, "\n");

const PAGE = { main: "/", hub: "/tools", asbuild: "/asbuild", aschecked: "/aschecked", asrecorded: "/asrecorded",
  bprompt: "/asbuild-prompt", cprompt: "/aschecked-prompt", rprompt: "/asrecorded-prompt" };

// The approved copy: "**key** (note)" then "> line" lines. Returns { key: text }, and the kept fields changed by D-B2 to D-B5.
export function parseCopy(md) {
  const fields = {};
  let key = null;
  for (const line of md.split("\n")) {
    const head = line.match(/^\*\*([a-z]+\.[A-Za-z0-9]+\.[A-Za-z0-9]+)(?:,[^*]*)?\*\*/);
    if (head) { key = head[1]; if (/^\*\*[^*]+, last sentence\*\*/.test(line)) key += "#last"; continue; }
    if (key && line.startsWith("> ")) fields[key] = fields[key] ? `${fields[key]}\n${line.slice(2)}` : line.slice(2);
    else if (key && line.trim() && !line.startsWith(">")) key = null;
  }
  return fields;
}

// Every field the eight pages show, as { key: text }: the kept live fields, then the approved copy over them.
export function allFields() {
  const live = JSON.parse(read("kept-live-fields.json"));
  const copy = parseCopy(read("cr4-copy-approved-2026-12-02.md"));
  const out = {};
  for (const [k, v] of Object.entries(live)) if (!/^(label|fixed):/.test(k)) out[k] = v;
  for (const [k, v] of Object.entries(copy)) {
    if (k.endsWith("#last")) {
      // D-B4: the last sentence of a kept field is replaced.
      const base = k.slice(0, -5);
      out[base] = out[base].replace(/[^.]*\.$/, (m) => (m.startsWith(" ") ? " " : "") + v);
    } else out[k] = v;
  }
  // CR-6: the owner-approved changes to the CR-4 copy, story by story (docs/cr-6-copy-changes.json): a field's new
  // words, or the field removed from its page.
  for (const c of cr6Changes().filter((c) => c.key)) {
    if (!(c.key in out)) throw new Error(`CR-6 copy change for an unknown field: ${c.key}`);
    if (c.remove) delete out[c.key];
    else out[c.key] = c.text;
  }
  // Not shown: the old T4 copy (CH1), the hand-review offer on the main page (CH2), and decision words.
  for (const k of Object.keys(out)) if (/^hub\.T4\./.test(k) || k === "main.MADV.o4" || out[k].trim() === "keep") delete out[k];
  return out;
}

// The CR-6 changes: { key, text } a field's new words; { key, remove } a field off its page; { fixed, page, text,
// remove } a fixed text off its page; { add, page, section, text } a new text on a page. A fixed text with a kind
// ("title") is matched, or added, as that kind: a title is looked for in the page title.
// CR-7's changes (docs/cr-7-copy-changes.json, decision CR7) come after CR-6's, in the same format.
export function cr6Changes() {
  const read = (name) => JSON.parse(readFileSync(new URL(`../docs/${name}`, import.meta.url), "utf8")).changes;
  return [...read("cr-6-copy-changes.json"), ...read("cr-7-copy-changes.json")];
}

const SLOT = /^(For you if|Why|How|When|Prompt|Tool|Tests):\s*/;
const LISTS = /^(main\.M1\.buttons|main\.M4\.links|main\.MADV\.actions|[a-z]+\.S1\.buttons|[bcr]prompt\.P4\.other)$/;

// One field becomes its visible pieces of text.
export function pieces(key, text) {
  let parts = text.split("\n").map((s) => s.trim()).filter(Boolean);
  if (LISTS.test(key)) parts = parts.flatMap((p) => p.split(" · "));
  if (key === "hub.T3.top") parts = parts.flatMap((p) => p.split("→")).map((s) => s.trim());
  if (/^(main\.H\.jobs|hub\.T1\.tiles)$/.test(key)) parts = parts.map((p) => p.slice(p.indexOf(": ") + 2));
  if (key === "bprompt.P6.rows") parts = parts.flatMap((p) => { const i = p.indexOf(": "); return [p.slice(0, i), p.slice(i + 2)]; });
  parts = parts.map((p) => p.replace(SLOT, "").replace(/^Button:\s*/, "").replace(/^\d+\.\s+/, ""));
  return parts.filter(Boolean);
}

export function build() {
  const entries = [];
  for (const [key, text] of Object.entries(allFields())) {
    const [area, section] = key.split(".");
    // The header (main.H) is on every page; the three tool cards (main.M4) moved to /tools (CH1).
    const page = section === "H" ? "*" : section === "M4" ? "/tools" : PAGE[area];
    const sec = section === "M4" ? "T4" : section;
    for (const t of pieces(key, text)) entries.push({ page, section: sec, key, text: t });
  }
  for (const f of JSON.parse(read("fixed-texts.json")).entries) {
    entries.push({ page: f.page, section: f.section, key: `fixed:${f.kind || "text"}`, text: f.text, source: f.source });
  }
  for (const c of cr6Changes()) {
    if (c.fixed && c.remove) {
      const i = entries.findIndex((e) => (c.kind ? e.key === `fixed:${c.kind}` : e.key.startsWith("fixed:")) && e.page === c.page && e.text === c.text);
      if (i < 0) throw new Error(`CR-6: no fixed text "${c.text}" on ${c.page}`);
      entries.splice(i, 1);
    } else if (c.add) entries.push({ page: c.page, section: c.section, key: c.kind ? `fixed:${c.kind}` : `cr6:${c.story}`, text: c.text, source: c.source });
  }
  return { about: "Generated by tools/make-copy-json.mjs from docs/cr-4-copy/. Do not edit by hand.", count: entries.length, entries };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = build();
  writeFileSync(new URL("../tests/cr4-copy.json", import.meta.url), JSON.stringify(data, null, 1) + "\n");
  console.log(`tests/cr4-copy.json: ${data.count} entries`);
}
