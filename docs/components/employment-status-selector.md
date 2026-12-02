# Employment Status Selector – Checklist

Code: `src/components/form/employment-status-selector/`

## Basic
- Cards: Employed, Self-employed, Not working, Fresher, Student
- Icon tile per status (solid when picked), description, tick
- Native radios inside: arrow keys, `fieldset` + `legend`
- Own options – `options`

## In the form
- Decides which fields show: job fields only with a job, notice period only when working
- Changing it clears fields that no longer apply
- "Not working" turns the job into "Last job" (last working date required)
