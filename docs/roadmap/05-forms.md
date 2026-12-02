# Forms

Complex forms that are correct, accessible and pleasant. See the Form mastery docs and the multi-step form.

## Foundations
- React Hook Form
  - register vs Controller, useFieldArray, useWatch
- Schema validation
  - Zod + resolver, same schema on the server
- Validation timing
  - First on blur, then live while fixing
- Submit errors
  - Error summary, focus the first invalid field

## Complex cases
- Dependent fields
  - Show / hide sections, clear hidden values
- Cross-field rules
  - Date ranges, min ≤ max, confirm password, re-check the other field
- Dynamic arrays
  - Add, remove, reorder, min / max items
- Multi-step wizards
  - Validate per step, keep values, go back safely
- Async validation
  - "Username taken": debounce + abort old requests
- File uploads
  - Progress, retry, cancel, resumable chunks

## Server side
- Server errors
  - Map field errors from the API onto fields
- Safe submit
  - No double submit, idempotency keys
- Saving work
  - Autosave drafts, unsaved-changes warning, optimistic save

## UX & a11y
- Labels, hints, errors
  - Linked with aria-describedby, errors announced
- Inputs
  - Right type, inputMode and autocomplete attributes
- Masks and formatting
  - Format without breaking paste or the caret
- Autofill
  - Works with password managers and browser autofill

## Every field supports
- States
  - Label, placeholder, helper, error, success, required / optional marker
  - Disabled, read-only, loading
- Behavior
  - Controlled and uncontrolled, ref, clear button where it helps
  - Keyboard, screen reader names and descriptions
- Look
  - Sizes, prefix / suffix, icons, full width

## Practice forms
- Employee registration
  - Basic fields, validation, select, radio, checkbox, date picker
- Job application
  - File uploads, dynamic education / experience lists, conditional fields
- Multi-step onboarding
  - Steps, progress, back / next, step validation, draft saving
- Dynamic form builder
  - Create fields, set validation, reorder, render from a config
- Complex CRM form
  - Nested fields, dependent dropdowns, API data, permissions, autosave

## Build
- Multi-step application form
  - Done in this lab: 9 steps, uploads, JSON output
- Settings page
  - Autosave, server errors, unsaved-changes warning

## Related
- [Pages](/roadmap/pages)
- [Error handling](/roadmap/error-handling)
- [UI components](/roadmap/ui-components)
- [Multi-step form](/forms/multi-step) – the 9-step form built in this lab
