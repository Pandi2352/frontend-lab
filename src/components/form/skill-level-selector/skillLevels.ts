export const skillLevels = [
  { value: 'beginner', label: 'Beginner', description: 'Learning; needs guidance' },
  { value: 'intermediate', label: 'Intermediate', description: 'Works on tasks alone' },
  { value: 'advanced', label: 'Advanced', description: 'Handles complex work, helps others' },
  { value: 'expert', label: 'Expert', description: 'Deep knowledge, leads and teaches' },
] as const

export type SkillLevel = (typeof skillLevels)[number]['value']
