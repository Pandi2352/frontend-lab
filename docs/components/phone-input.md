# Phone Input – Checklist

Code: `src/components/form/phone-input/` · Country data: `src/lib/phoneCountries.ts`

## 1. Basic
- Standalone `PhoneInput` component
- Value is digits only ("9876543210")
- Country from the `country` prop (pair it with CountryCodeSelect)
- Calling code shown inside the field (+91) – `showDialCode`
- `type="tel"`, phone keyboard, `autoComplete="tel-national"`
- Controlled and uncontrolled, ref, React Hook Form `Controller`

## 2. Formatting
- Formats while typing per country: India 98765 43210, US (555) 123-4567, UK 7911 123456 …
- Cursor stays in place while spaces are added
- Letters and symbols ignored
- Stops at the country's most digits
- Leading 0 removed (people type 07911 …)
- Digit counter in the field, e.g. 7/10

## 3. Paste
- "+91 98765 43210" for the same country: the code is removed
- "+44 7911 123456": `onCountryDetected("GB")` switches the country
- "00" works like "+"
- Shared codes go to the main country (+1 US, +44 UK, +7 Russia)

## 4. Checking – `validatePhone(digits, country)`
- Exact length or range per country, e.g. "Enter a 10-digit number for India"
- India: must start with 6, 7, 8 or 9
- All the same digit (9999999999) rejected
- `toE164()` gives "+919876543210" for APIs

## 5. Field
- Helper shows the digits for the country, e.g. "India: 10 digits"
- Label, required star, optional marker, error below
- Sizes, disabled, read-only, border only on focus
