# Stepper – Checklist

Code: `src/features/forms/multi-step-form/components/Stepper.tsx`

## 1. Basic
- Shows the steps of the multi-step form
- Number in a circle, title and description per step
- Line between steps, blue up to the current step

## 2. States
- Done: blue circle with a tick
- Current: blue ring, `aria-current="step"`
- Upcoming: grey

## 3. Navigation
- Click a finished step to go back
- Steps ahead can't be clicked (not checked yet)

## 4. Responsive & accessibility
- `orientation="vertical"`: list at the side with lines down, current row highlighted (used on desktop, sticky)
- `orientation="compact"`: "Step 3 of 9 · Address" + progress bar + link to the previous step (phones / narrow screens)
- Horizontal: titles hidden on phones, circles stay
- `nav` with a label, finished steps say "completed, go back to this step"
