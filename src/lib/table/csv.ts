/*
  CSV export that opens correctly in Excel and is safe:
  - quotes / commas / new lines escaped
  - UTF-8 BOM so ₹, é, Tamil text show correctly in Excel
  - formula injection blocked: cells starting with = + - @ (or tab / CR) get a leading ' so Excel won't run them
*/
import { downloadFile } from '@/lib/files'

export type CsvColumn<Row> = { header: string; value: (row: Row) => string | number | boolean | null | undefined }

const dangerous = /^[=+\-@\t\r]/

function cell(value: unknown) {
  let text = value == null ? '' : String(value)
  if (dangerous.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv<Row>(rows: Row[], columns: CsvColumn<Row>[]) {
  const lines = [columns.map((c) => cell(c.header)).join(','), ...rows.map((row) => columns.map((c) => cell(c.value(row))).join(','))]
  return lines.join('\r\n')
}

export function downloadCsv<Row>(fileName: string, rows: Row[], columns: CsvColumn<Row>[]) {
  const blob = new Blob(['﻿', toCsv(rows, columns)], { type: 'text/csv;charset=utf-8' })
  return downloadFile(blob, fileName.endsWith('.csv') ? fileName : `${fileName}.csv`)
}
