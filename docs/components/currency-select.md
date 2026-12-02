# Currency Select – Checklist

Code: `src/components/form/currency-select/`

## Basic
- 29 common currencies, names from the browser, value = code ("INR")
- Symbol tag on every row (₹, $, €, £ …)
- Suggested first: INR, USD, EUR, GBP, AED
- Search by name or code

## List & keyboard
- Search, highlight, thin scrollbar, opens upwards near the bottom, border only
- Arrows (wrap), Page Up / Down, Enter picks, Escape clears the search then closes
- Typing on the closed field starts the search, clear (X), hidden input `name`
- Label, required / optional, error and helper below, React Hook Form `Controller`
