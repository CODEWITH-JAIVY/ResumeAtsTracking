// Compare against the draft saved before tailoring. Never mutate export data.
function highlightChanges(base, current) {
  const legend = document.getElementById("legend");
  const preview = document.getElementById("resume");
  legend.hidden = true;
  if (!base) return;
  const plain = (text) => text.replace(/^- /, "").replaceAll("**", "");
  const tokens = (text) => Array.from(text.matchAll(/[\p{L}\p{N}+#]+|[^\s]/gu));
  // Align words by longest common subsequence. Bound memory on large pasted sections.
  function ranges(before, after) {
    const a = tokens(before),
      b = tokens(after);
    if (a.length * b.length > 180000 || !a.length) return [[0, after.length]];
    const table = Array.from(
      { length: a.length + 1 },
      () => new Uint32Array(b.length + 1),
    );
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--)
        table[i][j] =
          a[i][0] === b[j][0]
            ? 1 + table[i + 1][j + 1]
            : Math.max(table[i + 1][j], table[i][j + 1]);
    const spans = [];
    let i = 0,
      j = 0;
    while (j < b.length) {
      if (i < a.length && a[i][0] === b[j][0]) {
        i++;
        j++;
        continue;
      }
      if (i < a.length && table[i + 1][j] > table[i][j + 1]) {
        i++;
        continue;
      }
      const start = b[j].index,
        end = start + b[j][0].length;
      const prev = spans.at(-1);
      if (prev && !after.slice(prev[1], start).trim()) prev[1] = end;
      else spans.push([start, end]);
      j++;
    }
    return spans;
  }
  // Split text nodes only, preserving bold tags and all original spacing.
  function paint(row, spans) {
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let offset = 0;
    for (const node of nodes) {
      const text = node.data,
        fragment = document.createDocumentFragment();
      let cursor = 0;
      for (const [from, to] of spans) {
        const start = Math.max(0, from - offset),
          end = Math.min(text.length, to - offset);
        if (end <= start) continue;
        fragment.append(text.slice(cursor, start));
        const mark = document.createElement("mark");
        mark.textContent = text.slice(start, end);
        fragment.append(mark);
        cursor = end;
      }
      offset += text.length;
      if (cursor) {
        fragment.append(text.slice(cursor));
        node.replaceWith(fragment);
      }
    }
  }
  preview.querySelectorAll("section").forEach((section, index) => {
    const data = current.sections[index];
    const old = base.sections.find((s) => s.title === data.title);
    if (!old || old.text === data.text) return;
    const lines = old.text.split("\n").map(plain);
    const rows = Array.from(section.children).slice(1);
    const unused = new Set(lines.keys());
    // Reserve identical lines first so that moving a whole project is not an edit.
    const pairs = rows.map((row) => {
      const hit = lines.findIndex(
        (text, i) => unused.has(i) && text === row.textContent,
      );
      if (hit >= 0) unused.delete(hit);
      return hit;
    });
    for (const [pos, row] of rows.entries()) {
      const now = row.textContent;
      if (!now) continue;
      let match = pairs[pos];
      if (match < 0) {
        const words = new Set(now.toLowerCase().split(/\s+/));
        let best = 0;
        for (const i of unused) {
          const oldWords = new Set(lines[i].toLowerCase().split(/\s+/));
          const similarity =
            Array.from(oldWords).filter((w) => words.has(w)).length /
            (words.size + oldWords.size);
          const score = similarity + (i === pos ? 0.08 : 0);
          if (score > best) {
            match = i;
            best = score;
          }
        }
        unused.delete(match);
      }
      const prior = lines[match] || "";
      const moved = match >= 0 && match !== pos;
      if (prior === now && !moved) continue;
      legend.hidden = false;
      if (moved) row.classList.add("moved");
      if (prior !== now) {
        const diff = ranges(prior, now);
        if (diff.length) paint(row, diff);
        else row.classList.add("shortened");
      }
      row.title =
        (moved ? "Moved from line " + (match + 1) + ". " : "") +
        (prior !== now && prior ? "Before: " + prior : "");
    }
  });
}
document.getElementById("toggleChanges").onclick = function () {
  const hidden = document
    .getElementById("resume")
    .classList.toggle("hide-changes");
  this.textContent = hidden ? "Show highlights" : "Hide highlights";
  this.setAttribute("aria-pressed", String(!hidden));
};
