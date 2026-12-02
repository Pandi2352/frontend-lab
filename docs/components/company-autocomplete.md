# Company Autocomplete – Checklist

Code: `src/components/form/company-autocomplete/`

## Basic
- Company name with suggestions from `search` (async, e.g. an API)
- Initials as a small logo, industry and city per suggestion
- Any company can be typed ("Not in the list – … will be used")
- Picked company data in `onSelect(item.data)`

## Searching
- 2 letters first, 250 ms wait, latest answer wins, spinner, Try again on errors
- Arrows, Enter, Escape; clear (X); building icon

## In the form
- Current company (label "Business / client name" when self-employed)
- Previous company in each previous job card
