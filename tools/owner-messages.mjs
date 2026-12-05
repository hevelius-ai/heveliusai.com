// Cut the owner's own messages out of Claude Code session records (JSONL), unchanged, with their UTC time stamps.
// Kept: entries of type "user" whose content is the person's typed text (a string, or text parts), and interrupts typed
// mid-turn. Left out: tool results, system reminders, task notifications, and the context-summary messages.
// Run: node owner-messages.mjs <since ISO time> <out.md> <record.jsonl>...
import { readFileSync, writeFileSync } from "node:fs";
const [since, out, ...files] = process.argv.slice(2);
const rows = [];
for (const f of files) {
  for (const line of readFileSync(f, "utf8").split("\n")) {
    if (!line.trim()) continue;
    let e; try { e = JSON.parse(line); } catch { continue; }
    // A message typed while a turn runs is stored as a queued command marked as from a human.
    const a = e.type === "attachment" && e.attachment;
    if (a && a.type === "queued_command" && a.origin && a.origin.kind === "human" && typeof a.prompt === "string") {
      if (e.timestamp >= since) rows.push({ t: e.timestamp, text: a.prompt.trim() + "\n\n(typed while a turn ran)", f: f.split(/[\\/]/).pop().slice(0, 8) });
      continue;
    }
    if (e.type !== "user" || !e.message || e.isMeta || e.isCompactSummary) continue;
    if (e.timestamp < since) continue;
    const c = e.message.content;
    let text = typeof c === "string" ? c : Array.isArray(c) ? c.filter((p) => p.type === "text").map((p) => p.text).join("\n") : "";
    if (!text || (Array.isArray(c) && c.some((p) => p.type === "tool_result"))) continue;
    text = text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").replace(/<task-notification>[\s\S]*?<\/task-notification>/g, "").trim();
    if (!text || /^This session is being continued from a previous conversation/.test(text) || /^\[SYSTEM NOTIFICATION/.test(text)) continue;
    rows.push({ t: e.timestamp, text, f: f.split(/[\\/]/).pop().slice(0, 8) });
  }
}
rows.sort((a, b) => a.t.localeCompare(b.t));
const seen = new Set();
const md = ["# The owner's messages (cut by a program from the session records, unchanged)", ""];
let n = 0;
for (const r of rows) {
  const k = r.t + r.text;
  if (seen.has(k)) continue;
  seen.add(k);
  md.push(`## M${++n} · ${r.t.slice(0, 19).replace("T", " ")} UTC · record ${r.f}`, "", r.text, "");
}
writeFileSync(out, md.join("\n"));
console.log(`${n} messages`);
