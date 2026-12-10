export function escapeCsvValue(value) {
  const text = String(value ?? "");
  // Prefix untrusted text that spreadsheet programs could interpret as a formula.
  const safeText = typeof value === "string" && /^[\\s\\u0000-\\u001f]*[=+\\-@]/.test(text)
    ? "'" + text
    : text;
  return '"' + safeText.replace(/"/g, '""') + '"';
}

export function serializeCsv(columns, records) {
  if (!Array.isArray(columns) || columns.length === 0) {
    throw new TypeError("CSV columns must be a non-empty array");
  }
  if (!Array.isArray(records)) {
    throw new TypeError("CSV records must be an array");
  }

  return [
    columns.map(escapeCsvValue).join(","),
    ...records.map((record) => columns.map((column) => escapeCsvValue(record?.[column])).join(",")),
  ].join("\\r\\n");
}

export function downloadCsv(filename, columns, records) {
  const blob = new Blob(["\\uFEFF", serializeCsv(columns, records)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
