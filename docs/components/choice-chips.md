# Choice Chips – Checklist

Code: `src/components/form/choice-chips/`

## 1. Basic
- Standalone `ChoiceChips` component (pill buttons)
- Pick one – default (works like radios)
- Pick many – `multiple` (works like checkboxes)
- Value: a string (one) or string[] (many)
- Controlled and uncontrolled
- React Hook Form – `Controller`, ref focuses on error

## 2. Picking many
- Most picks – `max`, other chips disabled when reached
- Counter below, e.g. "3/5 selected", announced to screen readers
- Each chip is a toggle button (`aria-pressed`)

## 3. Picking one
- `radiogroup` with `radio` chips (`aria-checked`)
- One Tab stop, arrow keys move and pick
- Unselect by clicking again – `allowDeselect`

## 4. Look
- Selected: blue border, light blue fill, tick icon
- Icon per option – `icon`
- Sizes sm, md
- Hover, focus outline, disabled

## 5. Field
- Label, required star, optional marker, hidden label
- Error message below, red borders
- Helper text below
- `onBlur` when focus leaves the whole group
