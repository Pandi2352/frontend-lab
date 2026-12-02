/** Readable text for a RelationshipSelect value: "mother" -> "Mother", typed text stays as it is. */
const labels: Record<string, string> = {
  mother: 'Mother',
  father: 'Father',
  spouse: 'Spouse / Partner',
  sibling: 'Brother / Sister',
  child: 'Son / Daughter',
  relative: 'Other relative',
  guardian: 'Guardian',
  friend: 'Friend',
  colleague: 'Colleague',
  teacher: 'Teacher / Mentor',
}

export const relationshipLabel = (value: string) => labels[value] ?? value
