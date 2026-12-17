import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const fileName = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + fileName, 'utf8'));

// Quote a field exactly when it holds a comma, a double quote, LF or CR,
// doubling any inner double quotes.
const NEEDS_QUOTE = /[",\n\r]/;
function quoteField(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + s.replaceAll('"', '""') + '"';
}

// An array cell is its compact JSON text. That text never holds a literal
// LF or CR (JSON escapes them), so only a comma or a quote forces quoting.
function arrayField(v) {
  const s = JSON.stringify(v);
  if (s.includes('"')) return '"' + s.replaceAll('"', '""') + '"';
  if (s.includes(',')) return '"' + s + '"';
  return s;
}

// Column registry: dotted name -> discovery index. A null-prototype object
// keeps names like __proto__ and constructor as ordinary keys.
const colIndex = Object.create(null);
const colNames = [];
// Every row's cells in two flat arrays, with rowEnds marking each boundary.
const cellCol = [];
const cellVal = [];
const rowEnds = [];

function addCell(name, value) {
  let i = colIndex[name];
  if (i === undefined) {
    i = colNames.length;
    colIndex[name] = i;
    colNames.push(name);
  }
  cellCol.push(i);
  cellVal.push(value);
}

// Flatten one object into cells, joining keys with dots along the way.
// A nested plain object recurses (an empty one adds no column); every
// other value is one cell. Null still names its column, as an empty cell.
function walk(obj, prefix) {
  for (const k in obj) {
    const v = obj[k];
    const name = prefix ? prefix + '.' + k : k;
    const t = typeof v;
    if (t === 'string') addCell(name, quoteField(v));
    else if (t === 'number') addCell(name, '' + v);
    else if (v === null) addCell(name, '');
    else if (t === 'boolean') addCell(name, v ? 'true' : 'false');
    else if (Array.isArray(v)) addCell(name, arrayField(v));
    else walk(v, name);
  }
}

for (let r = 0; r < rows.length; r++) {
  walk(rows[r], '');
  rowEnds.push(cellCol.length);
}

// Default sort is UTF-16 code-unit order, which is the required order.
// remap sends a discovery index to its position in the sorted header.
colNames.sort();
const colCount = colNames.length;
const remap = new Array(colCount);
const header = new Array(colCount);
for (let i = 0; i < colCount; i++) {
  remap[colIndex[colNames[i]]] = i;
  header[i] = quoteField(colNames[i]);
}
for (let j = 0; j < cellCol.length; j++) cellCol[j] = remap[cellCol[j]];

// Reuse one cells array for every row: holes and undefined join as empty
// fields, so only the positions a row filled need resetting afterwards.
const cells = new Array(colCount);
const lines = [header.join(',')];
let start = 0;
for (let r = 0; r < rows.length; r++) {
  const end = rowEnds[r];
  for (let j = start; j < end; j++) cells[cellCol[j]] = cellVal[j];
  lines.push(cells.join(','));
  for (let j = start; j < end; j++) cells[cellCol[j]] = undefined;
  start = end;
}

writeFileSync(outDir + '/' + fileName.slice(0, -3) + '.out', lines.join('\n') + '\n');
