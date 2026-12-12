/**
 * Minimal CSV writer for the built-in export. Kept dependency-free: a real .xlsx
 * writer would add more to the bundle than the rest of the table, and Excel opens
 * a UTF-8 CSV (with a BOM, so Kurdish and Arabic text survive) directly.
 */

function cellText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/**
 * Quote a field when needed. A text field starting with `=`, `+`, `-`, `@` (or a
 * tab / carriage return) would be run as a formula by Excel, so it gets a leading
 * apostrophe -- unless it is simply a number such as `-12.5`.
 */
export function csvField(value: unknown): string {
  let text = cellText(value)
  if (/^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(rows: ReadonlyArray<ReadonlyArray<unknown>>): string {
  return rows.map((row) => row.map(csvField).join(',')).join('\r\n')
}

export function downloadCsv(fileName: string, csv: string) {
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName.toLowerCase().endsWith('.csv') ? fileName : `${fileName}.csv`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
