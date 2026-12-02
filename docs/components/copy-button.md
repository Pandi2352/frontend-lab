# Copy Button – Checklist

Code: `src/components/ui/copy-button/`

## 1. Basic
- Standalone `CopyButton` component
- Copies `value` to the clipboard
- Icon only, or icon + text – `label`
- Sizes sm, md; variants ghost, outline

## 2. Feedback
- Tick + "Copied" for 2 seconds – `copiedLabel`, `resetAfter`
- "Copy failed" with a warning icon when it doesn't work
- `onCopy` callback

## 3. Works everywhere
- Clipboard API on https / localhost
- Old textarea + execCommand fallback on http and old browsers

## 4. Accessibility
- `aria-label` says what is copied – `ariaLabel` ("Copy email")
- "Copied to clipboard" announced to screen readers
- Disabled when there is nothing to copy

## 5. Used in
- Review step (email, phone), collapsed emergency contact card
