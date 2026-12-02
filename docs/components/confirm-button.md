# Confirm Button – Checklist

Code: `src/components/ui/button/ConfirmButton.tsx`

## 1. Basic
- `ConfirmButton`: a Button that asks "Are you sure?" first
- All Button props for the trigger (variant, icon, disabled …)
- `onConfirm` runs only after confirming

## 2. Dialog
- Native `<dialog>`: focus trapped, Escape closes, focus returns
- Own texts – `confirmTitle`, `confirmMessage`, `confirmText`, `cancelText`
- Confirm button variant – `confirmVariant` (danger by default)
- Focus starts on Cancel (the safe choice)
- Click outside closes

## 3. Async
- Return a Promise from `onConfirm`: confirm button shows loading
- Closes on success, stays open on error so the user can retry
