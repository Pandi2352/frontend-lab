# Emergency Contact Card – Checklist

Code: `src/components/form/emergency-contact-card/`

## 1. Basic
- Standalone `EmergencyContactCard` component
- You put the fields inside (composition): name, relationship, phone …
- Title "Emergency contact 1", "2" … from `index`, or own `title`
- "Primary" tag on the first card – `primary`

## 2. Status
- "Complete" (green) – `complete`
- "Needs attention" + red border – `hasError`
- "Incomplete" otherwise
- Icon tile color follows the status

## 3. Summary & collapse
- Summary line: name · relationship – `summary`
- Complete cards can collapse to the summary
- Collapsed card shows the phone with a copy button
- Cards with errors always stay open

## 4. Actions
- Clear this contact's fields – `onClear` (ClearButton)
- Remove the card – `onRemove` (hidden for the last card)

## 5. In the form
- `useFieldArray`: 1 contact required, "Add another contact" up to 2
- Each card: full name, relationship, country code, phone
- Number can't be your own, and two contacts can't share a number
