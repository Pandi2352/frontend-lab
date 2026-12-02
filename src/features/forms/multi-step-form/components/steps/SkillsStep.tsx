import { Controller, useController, useFieldArray, useFormContext, useWatch, type Path } from 'react-hook-form'
import { HiAcademicCap, HiBolt, HiCodeBracket, HiHeart, HiLanguage, HiLink } from 'react-icons/hi2'
import { FormSection } from '@/components/form/form-section'
import { SkillTagInput } from '@/components/form/skill-tag-input'
import { SkillMultiSelect } from '@/components/form/skill-multi-select'
import { RepeatableSkillSection } from '@/components/form/repeatable-skill-section'
import { SkillCard } from '@/components/form/skill-card'
import { SkillSelector } from '@/components/form/skill-selector'
import { SkillCategorySelect } from '@/components/form/skill-category-select'
import { SkillLevelSelector } from '@/components/form/skill-level-selector'
import { YearsExperienceInput } from '@/components/form/years-experience-input'
import { RatingSelector } from '@/components/form/rating-selector'
import { LanguageList } from '@/components/form/language-list'
import { LanguageProficiencyCard } from '@/components/form/language-proficiency-card'
import { LanguageSelect } from '@/components/form/language-select'
import { LanguageProficiencySelect } from '@/components/form/language-proficiency-select'
import { CertificationCard } from '@/components/form/certification-card'
import { CertificationForm, type CertificationField } from '@/components/form/certification-form'
import { AddCertificationButton } from '@/components/form/add-certification-button'
import { PortfolioInput } from '@/components/form/portfolio-input'
import { GitHubProfileInput } from '@/components/form/github-profile-input'
import { LinkedInProfileInput } from '@/components/form/linkedin-profile-input'
import { URLInput } from '@/components/form/url-input'
import { SocialProfileInput } from '@/components/form/social-profile-input'
import { ProgressIndicator } from '@/components/ui/progress-indicator'
import { EmptyState } from '@/components/ui/empty-state'
import { compareDay, startOfDay } from '@/components/form/date-picker'
import { checkUrl, type UrlRules } from '@/lib/url'
import { emptyCertification, emptySkillDetail, type MultiStepFormValues } from '../../formTypes'
import { categoryOf, skillCategories, skillsIn, softSkills, type SkillCategory } from '../../data/skills'

const maxSkillDetails = 15
const maxCertifications = 8
const today = startOfDay(new Date())
const languageNames = new Intl.DisplayNames(['en'], { type: 'language' })

// Same rules as the profile inputs, for the form's own validation.
const githubRules: UrlRules = { allowedDomains: ['github.com'], domainLabel: 'GitHub', pathPattern: /^\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, pathMessage: 'Use your profile link: github.com/username' }
const linkedinRules: UrlRules = { allowedDomains: ['linkedin.com'], domainLabel: 'LinkedIn', pathPattern: /^\/in\/[A-Za-z0-9\-_%]{3,100}$/, pathMessage: 'Use your profile link: linkedin.com/in/your-name' }
const socialRules: UrlRules = {
  allowedDomains: ['x.com', 'twitter.com', 'medium.com', 'dev.to', 'stackoverflow.com', 'kaggle.com', 'behance.net', 'dribbble.com', 'youtube.com', 'gitlab.com', 'hashnode.com', 'leetcode.com'],
  domainLabel: 'supported profile',
}
const urlRule = (rules?: UrlRules) => (value: string) => {
  const result = checkUrl(value, rules)
  return result.status === 'invalid' ? (result.message ?? 'Enter a valid link') : true
}

/** One category multi-select (programming, databases …), showing only that category's skills. */
const categoryFields: { name: 'programmingLanguages' | 'frameworks' | 'databases' | 'tools' | 'cloudPlatforms' | 'devops'; label: string; categories: SkillCategory[] }[] = [
  { name: 'programmingLanguages', label: 'Programming languages', categories: ['programming'] },
  { name: 'frameworks', label: 'Frameworks & libraries', categories: ['frontend', 'backend', 'mobile'] },
  { name: 'databases', label: 'Databases', categories: ['database'] },
  { name: 'tools', label: 'Tools & technologies', categories: ['tools', 'testing', 'data', 'design'] },
  { name: 'cloudPlatforms', label: 'Cloud platforms', categories: ['cloud'] },
  { name: 'devops', label: 'DevOps technologies', categories: ['devops'] },
]
const categoryLabel = (value: string | null) => skillCategories.find((c) => c.value === value)?.label ?? value ?? undefined

export function SkillsStep() {
  const { control, getValues, setValue, trigger, formState: { errors } } = useFormContext<MultiStepFormValues>()
  const values = useWatch({ control })
  const skillArray = useFieldArray({ control, name: 'skillDetails' })
  const languageArray = useFieldArray({ control, name: 'languageSkills' })
  const certArray = useFieldArray({ control, name: 'certifications' })

  // Profile strength: how complete this step is (just a guide, not required).
  const checks = [
    (values.technicalSkills?.length ?? 0) >= 3,
    (values.skillDetails?.length ?? 0) >= 1,
    Object.values(values.softSkills ?? {}).filter(Boolean).length >= 3,
    (values.languageSkills?.length ?? 0) >= 1,
    (values.certifications?.length ?? 0) >= 1,
    Boolean(values.githubUrl || values.portfolioUrl),
    Boolean(values.linkedinUrl),
  ]
  const strength = Math.round((checks.filter(Boolean).length / checks.length) * 100)

  const errorCount = (keys: (keyof MultiStepFormValues)[]) => keys.filter((key) => errors[key]).length

  return (
    <div className="flex flex-col gap-5 sm:col-span-2">
      <ProgressIndicator value={strength} label="Profile strength" showValue color="auto" hint={strength >= 75 ? 'Strong' : strength >= 40 ? 'Good start' : 'Add more'} />

      {/* A. Technical skills */}
      <FormSection title="Technical skills" description="What you work with" icon={<HiCodeBracket />} errorCount={errorCount(['technicalSkills', ...categoryFields.map((f) => f.name)])}>
        <Controller
          name="technicalSkills"
          control={control}
          rules={{ validate: (tags) => tags.length > 0 || 'Add at least one technical skill' }}
          render={({ field, fieldState }) => (
            <SkillTagInput
              required
              max={30}
              helperText="Type a skill and press Enter, or paste a list. Click a tag to edit it."
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              className="sm:col-span-2"
            />
          )}
        />
        {categoryFields.map((config) => (
          <Controller
            key={config.name}
            name={config.name}
            control={control}
            render={({ field }) => (
              <SkillMultiSelect
                label={config.label}
                optional
                placeholder={`Select ${config.label.toLowerCase()}`}
                options={config.categories.flatMap((category) => skillsIn(category).map((name) => ({ value: name, label: name, group: categoryLabel(category) })))}
                maxVisibleChips={3}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
        ))}
      </FormSection>

      {/* Skill details: one card per skill with category, level and years */}
      <FormSection title="Skill details" description="Level and years for your main skills" icon={<HiBolt />} errorCount={errors.skillDetails ? 1 : 0} columns={1}>
        <RepeatableSkillSection
          title="Main skills"
          description="Proficiency is required for each skill; the same skill can't be added twice"
          count={skillArray.fields.length}
          max={maxSkillDetails}
          onAdd={() => skillArray.append({ ...emptySkillDetail })}
        >
          {skillArray.fields.map((item, index) => {
            const skill = { ...emptySkillDetail, ...values.skillDetails?.[index] }
            const base = `skillDetails.${index}` as const
            const duplicate = Boolean(skill.name) && (values.skillDetails ?? []).some((other, i) => i !== index && other?.name?.trim().toLowerCase() === skill.name.trim().toLowerCase())
            return (
              <SkillCard
                key={item.id}
                index={index}
                skill={{ name: skill.name, category: categoryLabel(skill.category), level: skill.level, years: skill.years }}
                complete={Boolean(skill.name && skill.level) && !duplicate}
                hasError={Boolean(errors.skillDetails?.[index])}
                duplicate={duplicate}
                onRemove={() => skillArray.remove(index)}
              >
                <Controller
                  name={`${base}.name`}
                  control={control}
                  rules={{
                    validate: (name) => {
                      if (!name.trim()) return 'Enter the skill'
                      const others = getValues('skillDetails').filter((_, i) => i !== index)
                      if (others.some((other) => other.name.trim().toLowerCase() === name.trim().toLowerCase())) return 'This skill is already added'
                      return true
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <SkillSelector
                      required
                      value={field.value}
                      onChange={(name) => {
                        field.onChange(name)
                        // Known skill: fill its category.
                        const category = categoryOf(name)
                        if (category) setValue(`${base}.category`, category)
                      }}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      error={fieldState.error?.message}
                    />
                  )}
                />
                <Controller
                  name={`${base}.category`}
                  control={control}
                  render={({ field }) => <SkillCategorySelect optional value={field.value} onChange={(v) => field.onChange(v)} onBlur={field.onBlur} ref={field.ref} />}
                />
                <Controller
                  name={`${base}.level`}
                  control={control}
                  rules={{ required: 'Pick a proficiency level' }}
                  render={({ field, fieldState }) => (
                    <SkillLevelSelector required value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
                  )}
                />
                <Controller
                  name={`${base}.years`}
                  control={control}
                  rules={{ validate: (years) => years == null || (years >= 0 && years <= 50) || 'Enter 0 to 50 years' }}
                  render={({ field, fieldState }) => (
                    <YearsExperienceInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
                  )}
                />
              </SkillCard>
            )
          })}
        </RepeatableSkillSection>
      </FormSection>

      {/* B. Soft skills */}
      <FormSection title="Soft skills" description="Rate yourself honestly; 3 is good" icon={<HiHeart />} optional>
        {softSkills.map((skill) => (
          <Controller
            key={skill.key}
            name={`softSkills.${skill.key}` as Path<MultiStepFormValues>}
            control={control}
            render={({ field }) => (
              <RatingSelector label={skill.label} value={field.value as number | null} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />
            )}
          />
        ))}
      </FormSection>

      {/* C. Languages */}
      <FormSection title="Languages" description="Speaking, reading and writing separately" icon={<HiLanguage />} errorCount={errors.languageSkills ? 1 : 0} columns={1}>
        <Controller
          name="languageSkills"
          control={control}
          rules={{ validate: (list) => list.length > 0 || 'Add at least one language' }}
          render={({ fieldState }) => (
            <LanguageList
              required
              codes={(values.languageSkills ?? []).map((l) => l?.language ?? '')}
              onAdd={(codes) => {
                codes.forEach((code) => languageArray.append({ language: code, speaking: null, reading: null, writing: null }))
                void trigger('languageSkills')
              }}
              max={8}
              error={fieldState.error?.root?.message ?? fieldState.error?.message}
            >
              {languageArray.fields.map((item, index) => {
                const lang = values.languageSkills?.[index]
                const base = `languageSkills.${index}` as const
                const duplicate = Boolean(lang?.language) && (values.languageSkills ?? []).some((other, i) => i !== index && other?.language === lang?.language)
                return (
                  <LanguageProficiencyCard
                    key={item.id}
                    language={lang?.language ? languageNames.of(lang.language) : undefined}
                    levels={{ speaking: lang?.speaking, reading: lang?.reading, writing: lang?.writing }}
                    hasError={Boolean(errors.languageSkills?.[index])}
                    duplicate={duplicate}
                    onRemove={languageArray.fields.length > 1 ? () => languageArray.remove(index) : undefined}
                  >
                    <Controller
                      name={`${base}.language`}
                      control={control}
                      rules={{
                        validate: (code) => {
                          if (!code) return 'Select the language'
                          return getValues('languageSkills').filter((l) => l.language === code).length < 2 || 'This language is already added'
                        },
                      }}
                      render={({ field, fieldState }) => (
                        <LanguageSelect required clearable={false} value={field.value} onChange={(v) => field.onChange(v ?? '')} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
                      )}
                    />
                    {(['speaking', 'reading', 'writing'] as const).map((skill) => (
                      <Controller
                        key={skill}
                        name={`${base}.${skill}`}
                        control={control}
                        rules={{ required: `Pick a ${skill} level` }}
                        render={({ field, fieldState }) => (
                          <LanguageProficiencySelect
                            label={skill[0].toUpperCase() + skill.slice(1)}
                            required
                            clearable={false}
                            placeholder="Select level"
                            value={field.value}
                            onChange={(v) => field.onChange(v)}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            error={fieldState.error?.message}
                          />
                        )}
                      />
                    ))}
                  </LanguageProficiencyCard>
                )
              })}
            </LanguageList>
          )}
        />
      </FormSection>

      {/* D. Certifications */}
      <FormSection title="Certifications" description="Courses and certificates you have earned" icon={<HiAcademicCap />} optional errorCount={errors.certifications ? 1 : 0} columns={1}>
        {certArray.fields.length === 0 && <EmptyState size="sm" icon={<HiAcademicCap />} title="No certifications yet" description="Add AWS, Azure, Google, PMP or course certificates. Each one can have a document." />}
        {certArray.fields.map((item, index) => (
          <CertificationEntry key={item.id} index={index} onRemove={() => certArray.remove(index)} />
        ))}
        <AddCertificationButton onAdd={() => certArray.append({ ...emptyCertification })} count={certArray.fields.length} max={maxCertifications} />
      </FormSection>

      {/* E. Professional profiles */}
      <FormSection title="Professional profiles" description="All optional; links are checked and previewed" icon={<HiLink />} optional>
        <Controller name="portfolioUrl" control={control} rules={{ validate: urlRule() }} render={({ field, fieldState }) => <PortfolioInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="githubUrl" control={control} rules={{ validate: urlRule(githubRules) }} render={({ field, fieldState }) => <GitHubProfileInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="linkedinUrl" control={control} rules={{ validate: urlRule(linkedinRules) }} render={({ field, fieldState }) => <LinkedInProfileInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="websiteUrl" control={control} rules={{ validate: urlRule() }} render={({ field, fieldState }) => <URLInput label="Personal website" optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="otherProfileUrl" control={control} rules={{ validate: urlRule(socialRules) }} render={({ field, fieldState }) => <SocialProfileInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />} />
      </FormSection>
    </div>
  )
}

/** One certification card: each field is its own form field with its own check. */
function CertificationEntry({ index, onRemove }: { index: number; onRemove: () => void }) {
  const { control, getValues, trigger, formState: { errors } } = useFormContext<MultiStepFormValues>()
  const base = `certifications.${index}` as const
  const dob = getValues('dateOfBirth')

  const name = useController({ control, name: `${base}.name`, rules: { validate: (v) => v.trim().length >= 3 || 'Enter the certification name' } })
  const issuer = useController({ control, name: `${base}.issuer`, rules: { validate: (v) => v.trim().length >= 2 || 'Enter the issuing organization' } })
  const credentialId = useController({ control, name: `${base}.credentialId` })
  const credentialUrl = useController({ control, name: `${base}.credentialUrl`, rules: { validate: urlRule() } })
  const issueDate = useController({
    control,
    name: `${base}.issueDate`,
    rules: {
      validate: (date) => {
        if (!date) return 'Issue date is required'
        if (compareDay(date, today) > 0) return "Issue date can't be in the future"
        if (dob && compareDay(date, dob) <= 0) return 'Issue date must be after your date of birth'
        return true
      },
    },
  })
  const expiryDate = useController({
    control,
    name: `${base}.expiryDate`,
    rules: {
      validate: (date) => {
        if (!date || getValues(`${base}.noExpiry`)) return true
        const issued = getValues(`${base}.issueDate`)
        return !issued || compareDay(date, issued) > 0 || 'Expiry date must be after the issue date'
      },
    },
  })
  const noExpiry = useController({ control, name: `${base}.noExpiry` })
  const document = useController({ control, name: `${base}.document` })
  const controllers = { name, issuer, credentialId, credentialUrl, issueDate, expiryDate, noExpiry, document }
  const value = { name: name.field.value, issuer: issuer.field.value, credentialId: credentialId.field.value, credentialUrl: credentialUrl.field.value, issueDate: issueDate.field.value, expiryDate: expiryDate.field.value, noExpiry: noExpiry.field.value, document: document.field.value }
  const fieldErrors = Object.fromEntries(Object.entries(controllers).map(([key, c]) => [key, c.fieldState.error?.message])) as Partial<Record<CertificationField, string>>
  const complete = value.name.trim().length >= 3 && value.issuer.trim().length >= 2 && Boolean(value.issueDate)

  return (
    <CertificationCard index={index} summary={value} complete={complete} hasError={Boolean(errors.certifications?.[index])} onRemove={onRemove}>
      <CertificationForm
        value={value}
        minIssue={dob ?? undefined}
        errors={fieldErrors}
        onFieldChange={(field, next) => {
          controllers[field].field.onChange(next)
          // Dates depend on each other: re-check the expiry when the issue date or "no expiry" changes.
          if ((field === 'issueDate' || field === 'noExpiry') && getValues(`${base}.expiryDate`)) void trigger(`${base}.expiryDate`)
        }}
        onFieldBlur={(field) => controllers[field].field.onBlur()}
        getRef={(field) => controllers[field].field.ref}
      />
    </CertificationCard>
  )
}
