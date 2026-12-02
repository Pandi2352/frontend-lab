# Toast – Checklist

Code: `src/components/ui/toast/`

## API
- `toast()`, `toast.success / error / warning / info / loading` from anywhere (no provider or hook)
- `toast.promise(work, { loading, success, error })`: one toast that goes loading → success / error
- `toast.update(id, …)` and `toast.dismiss(id)` / `toast.dismiss()`
- Same `id` updates in place (no duplicates for repeated events)
- Title, description, action button (e.g. Undo, Retry), not dismissible option

## Timing
- Success / info 4 s, warning 6 s; errors and loading stay until dismissed
- Progress bar for the time left
- Pauses on hover, keyboard focus and while the tab is hidden; continues where it stopped
- Timer restarts when the toast is updated

## Toaster
- Mount once: `<Toaster position="bottom-right" visible={3} />`
- Positions: top / bottom × left / center / right; full width on phones
- Newest `visible` toasts shown; "+N more" expands the stack; "Clear all"
- Enter / exit animation, off with reduced motion

## Dismiss
- X button, Escape on a focused toast, swipe sideways

## Accessibility
- Errors announced with `role="alert"`, others in a polite status region (always in the DOM, so every message is read)
- Alt+T jumps to the notifications region
- Each toast focusable with a clear label; action buttons are real buttons

## Used in
- Data table: status change with Undo (restores each employee's previous status), delete, export (loading → done), copy email
