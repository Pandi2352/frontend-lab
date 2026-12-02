/** Heading text -> anchor id, the same in the pages and the search index ("1. Project setup" -> "1-project-setup"). */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*/…]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Splits a line into text, `code`, **bold** and [links](/path) parts. */
export const inlinePattern = /(\*\*.+?\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/
