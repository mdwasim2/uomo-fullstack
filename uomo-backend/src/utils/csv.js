// Cells starting with these run as formulas when a CSV opens in a spreadsheet
const FORMULA_START = /^[=+\-@\t\r]/;

const toCell = (value) => {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (typeof value === "string" && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** columns: [{ key, header }] */
const toCsv = (rows, columns) =>
  [
    columns.map((column) => toCell(column.header || column.key)).join(","),
    ...rows.map((row) =>
      columns.map((column) => toCell(row[column.key])).join(","),
    ),
  ].join("\r\n");

/** Parse CSV text to an array of objects keyed by the header row. */
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = String(text).replace(/^\uFEFF/, "");

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const [header = [], ...body] = rows;
  const keys = header.map((key) => key.trim());
  return body
    .filter((cells) => cells.some((value) => value.trim()))
    .map((cells) =>
      Object.fromEntries(
        keys.map((key, index) => [
          key,
          // Undo the quote toCsv adds in front of formula-like text
          (cells[index] || "").trim().replace(/^'(?=[=+\-@])/, ""),
        ]),
      ),
    );
};

const sendCsv = (res, filename, csv) => {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(`\uFEFF${csv}`);
};

module.exports = { toCsv, parseCsv, sendCsv };
