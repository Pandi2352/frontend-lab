export type NavItem = {
  label: string
  to: string
}

/** A titled block inside a group, e.g. "Inputs". */
export type NavSection = {
  title: string
  items: NavItem[]
}

/** A collapsible top-level group, e.g. "Components". */
export type NavGroup = {
  label: string
  /** Links shown before the sections, e.g. "All components". */
  items: NavItem[]
  sections?: NavSection[]
}
