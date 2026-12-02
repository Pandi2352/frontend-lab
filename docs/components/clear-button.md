# Clear Button – Checklist

Code: `src/components/ui/clear-button/`

## 1. Basic
- Standalone `ClearButton` component: a small X
- `onClear` callback
- Icon only, or X + text – `text`
- Hidden when there is nothing to clear – `show`
- Sizes xs, sm, md; variants plain, filled (round chip)

## 2. Behaviour
- Ask first – `confirm` ("Clear all filters?")
- Clicking it does not take focus away from an input it sits in
- Disabled state

## 3. Accessibility
- `aria-label` and tooltip say what gets cleared – `label`

## 4. Used in
- Emergency contact card ("Clear")
