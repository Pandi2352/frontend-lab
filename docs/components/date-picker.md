# Date Picker – Checklist

Code: `src/components/form/date-picker/` · No date library

## 1. Basic
- Standalone `DatePicker` component
- Value is a `Date` or `null`
- Controlled – `value` + `onChange`
- Uncontrolled – `defaultValue`
- Hidden input sends "YYYY-MM-DD" – `name`
- Ref to the text input
- React Hook Form – `Controller`

## 2. Typing
- Type the date, slashes are added for you
- Backspace works normally
- Formats: DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD – `format`
- 31/02 rejected – "Enter a real date"
- Half-typed date on blur – "Enter the full date as DD/MM/YYYY"
- Numeric keyboard on phones
- Typed date moves the calendar to that month

## 3. Calendar
- Opens from the calendar button or by clicking the field
- Day view, month view, year view
- Click the title to switch: days → months → years
- Opens on the year view – `openTo="year"` (best for date of birth)
- Previous / next month, year or 12 years
- Today marked with a dot
- Selected day filled blue
- Days of other months shown lighter
- Week starts Monday or Sunday – `weekStartsOn`
- Month and weekday names from `locale`
- Opens upwards when there is no room below
- Footer: selected date, Clear, Today

## 4. Limits
- Earliest date – `minDate`
- Latest date – `maxDate`
- Block single dates (weekends, holidays) – `isDateDisabled`
- Blocked days crossed out, months and years greyed
- Own messages – `minDateMessage`, `maxDateMessage`

## 5. Start / end date (range)
- Other end of the period – `rangeStart` / `rangeEnd`
- Days between highlighted in light blue
- Other end marked in the calendar
- Hover previews the range before clicking
- Calendar opens at the other date's month – `defaultMonth`
- `getDuration` / `formatDuration` helpers – "2 years, 3 months, 5 days"

## 6. Date of birth extras
- Age shown below the field – `showAge`
- Must be 18+ – `maxDate` + form rule
- Today button hidden when today is not allowed

## 7. Keyboard
- Arrow Down in the field opens the calendar
- Arrows move by day / week (month, year views: 1 or 3)
- Home / End: start / end of the week
- Page Up / Down: month (Shift: year)
- Enter / Space picks
- Escape closes and returns to the field
- Tab out closes

## 8. Field
- Label, required star, optional marker, hidden label
- Error, warning, success, helper text below the field
- Format hint shown when there is no other message
- Clear (X) button in the field
- Sizes sm, md, lg
- Disabled, read-only
- Border only on focus, no glow

## 9. Accessibility
- Calendar is a dialog with a grid
- Every day has a full label, e.g. "Monday, 12 March 1998"
- Today has `aria-current="date"`, selected has `aria-selected`
- Month title announced when it changes
- `aria-expanded`, `aria-haspopup` on the field and button
- Calendar button says the selected date
