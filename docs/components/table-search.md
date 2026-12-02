# Table Search – Checklist

Code: `src/components/table/table-search/`

## Features
- Debounced: tells the parent after a pause, not on every key press
- Enter searches at once, Escape clears
- "/" focuses it from anywhere (not while typing in another field)
- Follows outside changes (reset filters, back button)
- Clear (X) button, loading spinner, `/` hint
