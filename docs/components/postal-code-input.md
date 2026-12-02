# Postal Code Input – Checklist

Code: `src/components/form/postal-code-input/`

## Per country
- Right name: PIN code (India), ZIP code (US), Postcode (UK, Australia) …
- Format while typing: 94105-1234, SW1A 1AA, K1A 0B1, 100-0001
- Number keyboard for number-only codes, upper case for letters
- Right length – `maxLength` from the country
- Example below the field, e.g. "e.g. 600020"
- Countries without postal codes: marked optional with a note

## Checking – `validatePostalCode(code, country)`
- India: 6 digits, can't start with 0
- US, UK, Canada, Australia, Germany, France, Singapore, Japan patterns
- In the form: the PIN must belong to the chosen state ("This PIN code is in Kerala, not Tamil Nadu")

## Lookup
- Looks up a complete, valid code – `lookup` (async)
- Spinner while looking, green tick + "Found: Adyar, Chennai, Tamil Nadu"
- `onLookup(place)`: the form fills empty state / district / city / area
- Different from what was picked: "Use this address" / "Keep mine" notice

## Field
- Map pin icon, label, required star, error and helper below
- Disabled, read-only, ref for React Hook Form
