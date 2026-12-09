// A cell starting with these is run as a formula by Excel and other spreadsheets
const FORMULA = /^[=+\-@\t\r]/;

const cell = (value) => {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (typeof value !== "number" && FORMULA.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

// columns: [{ key, header }]. The leading BOM makes Excel read the file as UTF-8.
export const toCsv = (columns, rows) =>
  "﻿" +
  [columns.map((column) => cell(column.header)), ...rows.map((row) => columns.map((column) => cell(row[column.key])))]
    .map((line) => line.join(","))
    .join("\r\n");
