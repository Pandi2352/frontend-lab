# Number Input – Checklist

Code: `src/components/form/number-input/`

## Basic
- Standalone `NumberInput` component
- Value is a number or null (empty)
- Controlled and uncontrolled, ref, React Hook Form `Controller`
- Number keyboard on phones (decimal when decimals are allowed)

## Limits & decimals
- `min`, `max`, `step`
- Decimal places – `precision` (default from step)
- Extra decimals cut while typing
- Minus only when `min` is below 0
- Back inside min / max and rounded on blur – `clampOnBlur` (turn off to show an error instead)
- Helper shows the range, e.g. "0 to 100"

## Typing
- Letters and symbols ignored, pasted "1,234.5" works
- Half-typed "12." and "-" kept while editing
- Grouping when not editing – `formatThousands` (1,00,000 with `locale="en-IN"`)

## Stepper & keyboard
- − / + buttons, hold to repeat
- Buttons disabled at min / max
- Arrow Up / Down step (Shift: ×10), Page Up / Down ×10
- Home / End jump to min / max
- Empty field starts at 0 (or the nearest allowed value)
- No change by mouse wheel

## Field
- Prefix and suffix text – `prefix="₹"`, `suffix="%"`, `suffix="/ 10"`
- `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Label, required star, optional marker, error and helper below
- Sizes, disabled, read-only

## In the form
- Percentage (0–100, %), CGPA (0–10, / 10), GPA (0–4, / 4) by grading system
- Backlogs: whole numbers 0–50, college levels only
