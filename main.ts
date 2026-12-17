import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Two-phase sparse-row flattener.
// Phase 1 walks each row once, storing interleaved [provisionalColumn, cell]
// pairs with cells already CSV-escaped. Phase 2 sorts the column names once
// (JavaScript default UTF-16 order), builds a provisional->final remap, then
// materialises each row by filling a reused dense cell array and joining it.
// No dotted path is ever looked up twice in phase 2, and the whole table is
// assembled with a single final join.
const name = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + name, 'utf8'));
const rowCount = rows.length;

const colIndex = Object.create(null);
const columns = [];
const flatRows = new Array(rowCount);

function esc(s) {
  // Most cells need no quoting; the comma probe rejects the common case
  // in one native scan, the rarer probes only run when needed.
  if (s.indexOf(',') < 0 && s.indexOf('"') < 0 && s.indexOf('\n') < 0 && s.indexOf('\r') < 0) {
    return s;
  }
  return '"' + s.replaceAll('"', '""') + '"';
}

function walk(obj, prefix, out) {
  for (const key in obj) {
    const v = obj[key];
    const path = prefix === '' ? key : prefix + '.' + key;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) {
        let idx = colIndex[path];
        if (idx === undefined) {
          idx = columns.length;
          colIndex[path] = idx;
          columns.push(path);
        }
        out.push(idx, esc(JSON.stringify(v)));
      } else {
        walk(v, path, out);
      }
    } else {
      let idx = colIndex[path];
      if (idx === undefined) {
        idx = columns.length;
        colIndex[path] = idx;
        columns.push(path);
      }
      if (v === null) out.push(idx, '');
      else if (typeof v === 'string') out.push(idx, esc(v));
      else out.push(idx, String(v)); // number or boolean, JSON form
    }
  }
}

for (let r = 0; r < rowCount; r++) {
  const row = rows[r];
  const out = [];
  if (row !== null && typeof row === 'object' && !Array.isArray(row)) {
    walk(row, '', out);
  }
  flatRows[r] = out;
}

const colCount = columns.length;
const sorted = columns.slice().sort();
const remap = new Array(colCount);
const header = new Array(colCount);
for (let i = 0; i < colCount; i++) {
  remap[colIndex[sorted[i]]] = i;
  header[i] = esc(sorted[i]);
}

const lines = new Array(rowCount + 1);
lines[0] = header.join(',');
const cells = new Array(colCount);
for (let r = 0; r < rowCount; r++) {
  const flat = flatRows[r];
  cells.fill('');
  for (let i = 0; i < flat.length; i += 2) {
    cells[remap[flat[i]]] = flat[i + 1];
  }
  lines[r + 1] = cells.join(',');
}

writeFileSync('/output/' + name.slice(0, -3) + '.out', lines.join('\n') + '\n');
