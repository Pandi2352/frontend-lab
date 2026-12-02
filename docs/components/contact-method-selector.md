# Contact Method Selector – Checklist

Code: `src/components/form/contact-method-selector/`

## 1. Basic
- Standalone `ContactMethodSelector` component
- Pick one: Email, Phone call, SMS, WhatsApp (default options)
- Own options – `options` (label, description, icon, color)
- Controlled and uncontrolled, `onBlur`, React Hook Form `Controller`

## 2. Cards
- Whole card is clickable (it is the label)
- Icon tile per option (IconAddon), solid when picked
- Title, description, tick in the corner when picked
- "Recommended" tag – `recommended`
- Disabled option with a reason – `disabled`, `disabledReason`
- 2, 3 or 4 per row – `columns`

## 3. Keyboard & accessibility
- Native radios inside, so arrow keys move between cards
- `fieldset` + `legend`, focus ring around the whole card
- Error and helper text below, red borders on error

## 4. In the form
- Phone, SMS and WhatsApp need a phone number (cross-field check)
