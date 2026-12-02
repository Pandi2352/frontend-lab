# Relationship Select – Checklist

Code: `src/components/form/relationship-select/`

## 1. Basic
- Standalone `RelationshipSelect` component
- Mother, Father, Spouse / Partner, Brother / Sister, Son / Daughter, Other relative, Guardian, Friend, Colleague, Teacher / Mentor, Other
- Icon on every option and on the trigger
- Own list – `options`
- Value: option id, or the typed text for Other
- `relationshipLabel()` turns the value into text ("mother" -> "Mother")

## 2. "Other"
- Picking Other shows a text box and moves the cursor into it
- Typed text becomes the value (up to 40 characters)
- Typed values open in Other mode again (e.g. coming back to the step)

## 3. List & keyboard
- Enter, Space, arrows open; arrows (wrap), Home / End
- Type-ahead: letters jump to a match, even on the closed select
- Enter / Space picks, Escape closes, Tab closes
- Selected option has a tick, thin scrollbar, border only

## 4. Field
- Label, required star, optional marker, error and helper text below
- Disabled, `onBlur`, hidden input – `name`, React Hook Form `Controller`
