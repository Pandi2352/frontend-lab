# Email Input – Checklist

Code: `src/components/form/email-input/`

## 1. Basic
- Standalone `EmailInput` component
- `type="email"`, email keyboard on phones, `autoComplete="email"`
- No auto-capitalise, auto-correct or spell check
- All native input attributes, ref, controlled and uncontrolled
- React Hook Form – `{...register('email', { validate: validateEmail })}`

## 2. Domain suggestions
- List of domains after typing "@" (gmail.com, outlook.com …)
- Filters as you type the domain
- Arrow keys move, Enter or Tab picks, Escape closes
- Own list – `domains`, turn off – `suggestDomains={false}`
- `combobox` + `listbox` for screen readers

## 3. Typo help
- "Did you mean ana@gmail.com?" after leaving the field
- Close to a known domain: gmial.com, hotmal.com, yaho.com, outlok.com
- Wrong ending: .con, .cmo, .ocm
- One click applies the fix
- Turn off – `suggestFixes={false}`

## 4. Checking – `validateEmail()`
- Missing @ or the part before it
- Missing domain or ending (.com)
- Spaces, two @, wrong dots, characters that are not allowed
- Too long (64 before @, 254 in total)
- A clear message for each problem

## 5. Field
- Spaces around the address removed on blur
- Green tick when it looks valid – `showValidIcon`
- Envelope icon – `showIcon`
- Label, required star, optional marker, error and helper text below
- Sizes sm, md, lg, disabled, read-only, border only on focus
