# Button Group – Checklist

Code: `src/components/ui/button/ButtonGroup.tsx`

## 1. Basic
- `ButtonGroup` groups related buttons (`role="group"`)
- Name the group – `aria-label`
- Horizontal or vertical – `orientation`

## 2. Layout
- Spaced (gap) or joined into one bar – `attached`
- Joined: inner corners squared, borders shared
- Focus ring stays on top in joined groups
- Full width, buttons share the space – `fullWidth`

## 3. Shared props
- `size`, `variant`, `disabled` passed to every Button inside
- A prop on a single Button still wins

## 4. Used for
- Toggle groups (bold / italic), pagination, segmented actions
