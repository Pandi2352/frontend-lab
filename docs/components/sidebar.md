# Sidebar – Checklist

Code: `src/components/layout/sidebar/`

## 1. Content
- Everything comes from `src/config/navigation.ts`
- Groups (Getting started, Forms, Components) that open and close
- Sections with a small marker on the line (Inputs, Data display …)
- A group opens by itself when the current page is in it

## 2. Links
- Current page: blue left border, light blue background
- Hover: darker text and border

## 3. Layout
- Fixed on the left on desktop, own thin scrollbar
- Page area scrolls on its own
- Phones: top bar with a menu button, sidebar slides in
- Mobile menu closes on link click, outside click or Escape

## 4. Accessibility
- `nav` with a label, groups use `aria-expanded`
