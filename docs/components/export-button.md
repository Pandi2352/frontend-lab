# Export Button – Checklist

Code: `src/components/table/export-button/`

## Features
- Menu: selected rows, this page, all matching (with counts)
- Disabled options when there is nothing to export
- Spinner while the file is prepared
- CSV helper: quotes / commas / new lines escaped, UTF-8 BOM for Excel, formula injection blocked (cells starting with = + - @)
