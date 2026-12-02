# Accessibility

Questions 98–108. Building for keyboard, screen readers and every ability (WCAG 2.2 AA).

## Summary

| # | Question |
| --- | --- |
| 98 | [What makes a web UI accessible?](#98-what-makes-a-web-ui-accessible) |
| 99 | [Semantic HTML vs ARIA — when do you use ARIA?](#99-semantic-html-vs-aria-when-do-you-use-aria) |
| 100 | [How do you manage focus in a single-page app?](#100-how-do-you-manage-focus-in-a-single-page-app) |
| 101 | [What does an accessible modal need?](#101-what-does-an-accessible-modal-need) |
| 102 | [What are live regions and when do you use them?](#102-what-are-live-regions-and-when-do-you-use-them) |
| 103 | [How do you make forms and errors accessible?](#103-how-do-you-make-forms-and-errors-accessible) |
| 104 | [What do you check for color, contrast and motion?](#104-what-do-you-check-for-color-contrast-and-motion) |
| 105 | [How do you test accessibility?](#105-how-do-you-test-accessibility) |
| 106 | [What is a roving tabindex and when do you use it?](#106-what-is-a-roving-tabindex-and-when-do-you-use-it) |
| 107 | [How is an element's accessible name decided?](#107-how-is-an-element-s-accessible-name-decided) |
| 108 | [What did WCAG 2.2 add that affects UI work?](#108-what-did-wcag-2-2-add-that-affects-ui-work) |

## Questions

### 98. What makes a web UI accessible?

People can perceive, operate and understand it with any input or assistive technology: everything works with the keyboard, every control has an accessible name and role, focus is visible and logical, content is readable (contrast, zoom, reflow), and changes are announced. Target WCAG 2.2 AA.

### 99. Semantic HTML vs ARIA — when do you use ARIA?

Use the native element first (`button`, `a`, `input`, `label`, `nav`, `dialog`): it brings role, keyboard and focus for free. ARIA only adds meaning for custom widgets with no native equivalent (combobox, tabs, tree) and must come with the keyboard behavior the role promises.

- "No ARIA is better than bad ARIA"; a `div role="button"` still needs `tabIndex` and Enter / Space handling

### 100. How do you manage focus in a single-page app?

On route change, move focus to the new page's `<h1>` (or main) and update the document title so screen readers announce it. When content is removed (deleted row, closed dialog), move focus somewhere sensible. Provide a skip link. Never trap focus except in modals.

### 101. What does an accessible modal need?

Role `dialog` (or `alertdialog`) with a label, focus moved inside on open, focus trapped while open, Escape closes, the page behind inert and not scrollable, and focus returned to the opener on close. A visible close button.

- Native `<dialog>` with `showModal()` gives most of this for free

### 102. What are live regions and when do you use them?

Elements with `aria-live` (or `role="status"` / `role="alert"`) whose content changes are read by screen readers without moving focus: toasts, "3 results found", form submit status, upload progress.

- `status` = polite (waits), `alert` = assertive (interrupts; errors only)
- The region must exist before the text changes; don't announce every keystroke

### 103. How do you make forms and errors accessible?

Every input has a visible `<label>`; hints and errors are linked with `aria-describedby`; invalid fields get `aria-invalid`; required fields are marked (not only by color). On submit, show an error summary or move focus to the first invalid field; use the right `type`, `inputMode` and `autocomplete`.

### 104. What do you check for color, contrast and motion?

Text contrast ≥ 4.5:1 (large text 3:1), UI parts and focus indicators ≥ 3:1, information never by color alone (add icons / text), works at 200% zoom and 320 px width, and `prefers-reduced-motion` turns off non-essential animation.

### 105. How do you test accessibility?

Automated checks (axe in DevTools, in unit and end-to-end tests) catch roughly a third of issues. The rest needs manual testing: keyboard-only walkthrough of every flow, screen readers (NVDA + Chrome, VoiceOver + Safari / iOS, TalkBack), zoom and high-contrast modes.

### 106. What is a roving tabindex and when do you use it?

In composite widgets (toolbars, tabs, menus, grids) only one item is in the Tab order (`tabIndex=0`), the rest have `-1`; arrow keys move focus and update which item is tabbable. Tab moves out of the widget instead of through every item. Alternative: `aria-activedescendant` when focus stays on a container or input (combobox).

### 107. How is an element's accessible name decided?

In order: `aria-labelledby` (text of referenced elements), `aria-label`, native labelling (`<label for>`, `alt`, `<caption>`, `<legend>`), then the element's own text content (for buttons and links), then `title` as a last resort. Visible label text should be part of the accessible name (voice control users say what they see).

### 108. What did WCAG 2.2 add that affects UI work?

Focus not obscured (sticky headers / cookie bars must not hide the focused element), minimum target size (24 × 24 px), dragging movements need a single-pointer alternative, consistent help, redundant entry (don't ask for the same information twice in a flow), and accessible authentication (no cognitive tests like transcribing codes without alternatives; allow paste and password managers).

## Related

- [Accessibility](/roadmap/accessibility) – phase 12
