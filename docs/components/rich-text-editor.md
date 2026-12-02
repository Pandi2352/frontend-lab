# Rich Text Editor – Checklist

Code: `src/components/form/rich-text-editor/`

## Basic
- Quill 2 editor, value is HTML ("" when empty)
- `onChange(html, text)` gives the plain text too
- Toolbars – `toolbar`: full, basic, minimal
- Heights sm, md, lg

## Full toolbar
- Headings 1–3, bold, italic, underline, strike
- Text color and background
- Numbered, bullet and check lists, indent
- Align, quote, code block, link, sub / superscript
- Clear formatting, undo, redo (Ctrl+Z / Ctrl+Y work too)

## Limits & count
- Character or word counter – `countWordsMode`
- `minLength` ("12 more needed"), `maxLength` (amber near, red over)
- Stop typing at the max – `hardLimit`

## Behaviour
- Created once; works with StrictMode (cleans its toolbar on unmount)
- Value from outside (reset, coming back) loads without moving the cursor
- Read-only and disabled
- Focus handle for React Hook Form errors

## Accessibility
- Editable area is a labelled multi-line textbox, `aria-invalid`, `aria-describedby`
- Toolbar buttons have names

## Look & safety
- Quill's stylesheet + Tailwind classes for borders, radius, font, focus
- `htmlToText()`: show saved HTML as text, never as raw HTML
- Quill 2.0.3 has a low XSS advisory in its HTML export (getSemanticHTML); this editor does not use it

## In the form
- Job responsibilities: optional, 30 to 2000 characters
- Loaded only when the Work step is reached (lazy step)
