import type { MultiSelectOption } from '@/components/form/multi-select'

// Language codes. Names come from the browser (Intl), shown in English.
const indian = 'hi bn te mr ta ur gu kn ml or pa as sa ne kok mai sd ks doi mni sat'
const other = 'en ar zh fr de it ja ko ms fa pt ru es sw th tr id vi nl pl uk el he sv'

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' })

const toOptions = (codes: string, group: string): MultiSelectOption[] =>
  codes
    .split(' ')
    .map((code) => ({ value: code, label: languageNames.of(code) ?? code, keywords: [code], group }))
    .sort((a, b) => a.label.localeCompare(b.label))

export const languageOptions: MultiSelectOption[] = [
  ...toOptions(indian, 'Indian languages'),
  ...toOptions(other, 'Other languages'),
]
