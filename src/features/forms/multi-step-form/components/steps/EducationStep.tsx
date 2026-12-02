import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { HiAcademicCap, HiBuildingLibrary } from 'react-icons/hi2'
import { Select } from '@/components/form/select'
import { Combobox } from '@/components/form/combobox'
import { Autocomplete } from '@/components/form/autocomplete'
import { RadioGroup } from '@/components/form/radio-group'
import { CountrySelect } from '@/components/form/country-select'
import { DatePicker, addDays, addYears, compareDay, formatDuration, startOfDay } from '@/components/form/date-picker'
import { NumberInput } from '@/components/form/number-input'
import type { MultiStepFormValues } from '../../formTypes'
import {
  courseTypes,
  degreeTypes,
  educationLevels,
  gradingSystems,
  isSchoolLevel,
  letterGrades,
  qualificationsByLevel,
  scoreRules,
  searchInstitutions,
  searchUniversities,
  specializationsByQualification,
  studyModes,
  type EducationSuggestion,
  type GradingSystem,
} from '../../data/education'

const today = startOfDay(new Date())
const latestStart = addYears(today, 1) // admissions can be up to a year ahead

export function EducationStep() {
  const { control, getValues, setValue, clearErrors, trigger } = useFormContext<MultiStepFormValues>()
  const [level, qualification, grading, start, end, dateOfBirth] = useWatch({
    control,
    name: ['educationLevel', 'qualification', 'gradingSystem', 'educationStart', 'educationEnd', 'dateOfBirth'],
  })

  const school = isSchoolLevel(level)
  const college = Boolean(level) && !school
  const qualificationOptions = qualificationsByLevel[level] ?? []
  const specializationOptions = specializationsByQualification[qualification] ?? []
  const scoreRule = grading && grading !== 'letter' ? scoreRules[grading as Exclude<GradingSystem, 'letter'>] : null

  const earliestStart = dateOfBirth ? addDays(dateOfBirth, 1) : new Date(1950, 0, 1)
  const expected = end != null && compareDay(end, today) > 0
  const duration = start && end && compareDay(end, start) > 0 ? formatDuration(start, end) : null

  /** A new level makes the qualification and major wrong; school levels have no degree / course type / backlogs. */
  const changeLevel = (next: string) => {
    setValue('qualification', '')
    setValue('specialization', '')
    if (isSchoolLevel(next)) {
      setValue('degree', null)
      setValue('courseType', null)
      setValue('backlogs', null)
    }
    clearErrors(['qualification', 'specialization', 'degree', 'courseType', 'backlogs'])
  }

  const recheck = (name: 'educationStart' | 'educationEnd') => {
    if (getValues(name)) void trigger(name)
  }

  return (
    <>
      <Controller
        name="educationLevel"
        control={control}
        rules={{ required: 'Select your education level' }}
        render={({ field, fieldState }) => (
          <Select
            label="Education level"
            required
            searchable={false}
            placeholder="Select your highest education level"
            options={educationLevels}
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next ?? '')
              changeLevel(next ?? '')
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="qualification"
        control={control}
        rules={{ required: 'Select your qualification' }}
        render={({ field, fieldState }) => (
          <Select
            label="Qualification"
            required
            searchable
            disabled={!level}
            placeholder={level ? 'Select your qualification' : 'Select the education level first'}
            searchPlaceholder="Search, e.g. B.Tech or engineering"
            options={qualificationOptions}
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next ?? '')
              setValue('specialization', '') // a new qualification has other majors
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      {college && (
        <Controller
          name="degree"
          control={control}
          render={({ field }) => (
            <Select
              label="Degree"
              optional
              clearable
              searchable={false}
              placeholder="Select the degree type"
              options={degreeTypes}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
      )}

      <Controller
        name="specialization"
        control={control}
        rules={{ validate: (value) => !value || value.trim().length >= 2 || 'At least 2 characters' }}
        render={({ field, fieldState }) => (
          <Combobox
            label={school ? 'Stream / group' : 'Specialization / major'}
            optional
            disabled={!qualification}
            placeholder={qualification ? 'Enter or pick your specialization' : 'Select the qualification first'}
            helperText={specializationOptions.length ? 'Pick one or type your own' : undefined}
            options={specializationOptions}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="institution"
        control={control}
        rules={{
          validate: (value) => {
            if (!value.trim()) return school ? 'Enter your school name' : 'Enter your institution name'
            if (value.trim().length < 3) return 'At least 3 characters'
            return true
          },
        }}
        render={({ field, fieldState }) => (
          <Autocomplete<EducationSuggestion>
            label={school ? 'School name' : 'Institution name'}
            required
            icon={<HiBuildingLibrary />}
            itemIcon={<HiAcademicCap />}
            placeholder={school ? 'Enter your school name' : 'Enter your college or institute name'}
            search={async (query) =>
              (await searchInstitutions(query, school)).map((item) => ({ label: item.label, description: item.description, data: item }))
            }
            // Picking a known college also fills its university / board.
            onSelect={(item) => {
              if (item.data?.university && !getValues('university')) setValue('university', item.data.university, { shouldValidate: true })
            }}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="university"
        control={control}
        render={({ field, fieldState }) => (
          <Autocomplete
            label={school ? 'Board' : 'University / board'}
            optional
            minChars={1}
            placeholder={school ? 'Enter your board, e.g. CBSE' : 'Enter your university name'}
            search={async (query) => (await searchUniversities(query, school)).map((item) => ({ label: item.label }))}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="studyMode"
        control={control}
        render={({ field }) => (
          <RadioGroup
            label="Study mode"
            optional
            options={studyModes}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            className="sm:col-span-2"
          />
        )}
      />

      {college && (
        <Controller
          name="courseType"
          control={control}
          render={({ field }) => (
            <Select
              label="Course type"
              optional
              clearable
              searchable={false}
              placeholder="Select the course type"
              options={courseTypes}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
      )}

      <Controller
        name="educationCountry"
        control={control}
        render={({ field }) => (
          <CountrySelect
            label="Country of study"
            optional
            clearable={false}
            value={field.value}
            onChange={(next) => field.onChange(next ?? 'IN')}
            onBlur={field.onBlur}
            ref={field.ref}
          />
        )}
      />

      <Controller
        name="educationStart"
        control={control}
        rules={{
          required: 'Start date is required',
          validate: (date) => {
            if (!date) return true
            const dob = getValues('dateOfBirth')
            if (dob && compareDay(date, dob) <= 0) return 'Start date must be after your date of birth'
            if (compareDay(date, latestStart) > 0) return 'Start date can be at most a year from today'
            const finish = getValues('educationEnd')
            if (finish && compareDay(date, finish) >= 0) return 'Start date must be before the completion date'
            return true
          },
        }}
        render={({ field, fieldState }) => (
          <DatePicker
            label="Start date"
            required
            placeholder="Enter the start date"
            openTo="year"
            showTodayButton={false}
            minDate={earliestStart}
            maxDate={latestStart}
            minDateMessage="Start date must be after your date of birth"
            maxDateMessage="Start date can be at most a year from today"
            rangeEnd={end}
            name={field.name}
            value={field.value}
            onChange={(date) => {
              field.onChange(date)
              recheck('educationEnd')
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="educationEnd"
        control={control}
        rules={{
          required: 'Completion date is required',
          validate: (date) => {
            if (!date) return true
            const begin = getValues('educationStart')
            if (begin && compareDay(date, begin) <= 0) return 'Completion date must be after the start date'
            if (begin && compareDay(date, addDays(begin, 90)) < 0) return 'A course is at least 3 months long'
            if (begin && compareDay(date, addYears(begin, 10)) > 0) return 'A course can be at most 10 years long'
            return true
          },
        }}
        render={({ field, fieldState }) => (
          <DatePicker
            label="Completion date"
            required
            placeholder="Enter the completion date"
            showTodayButton={false}
            minDate={start ? addDays(start, 1) : earliestStart}
            maxDate={start ? addYears(start, 10) : addYears(today, 10)}
            minDateMessage="Completion date must be after the start date"
            maxDateMessage="A course can be at most 10 years long"
            rangeStart={start}
            defaultMonth={start}
            helperText={duration ? `${expected ? 'Expected · ' : ''}Duration: ${duration}` : 'Use the expected date if you are still studying'}
            name={field.name}
            value={field.value}
            onChange={(date) => {
              field.onChange(date)
              recheck('educationStart')
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="gradingSystem"
        control={control}
        render={({ field }) => (
          <Select
            label="Grading system"
            optional
            searchable={false}
            placeholder="Select the grading system"
            options={gradingSystems}
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next ?? '')
              // Another system means another scale: the old score no longer fits.
              setValue('score', null)
              setValue('grade', '')
              clearErrors(['score', 'grade'])
            }}
            onBlur={field.onBlur}
            ref={field.ref}
          />
        )}
      />

      {grading === 'letter' ? (
        <Controller
          name="grade"
          control={control}
          render={({ field }) => (
            <Select
              label="Grade"
              optional
              clearable
              searchable={false}
              placeholder="Select your grade"
              options={letterGrades}
              value={field.value || null}
              onChange={(next) => field.onChange(next ?? '')}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
      ) : (
        <Controller
          name="score"
          control={control}
          rules={{
            validate: (score) => {
              if (score == null || !scoreRule) return true
              if (score < 0 || score > scoreRule.max) return `Enter a ${scoreRule.label.toLowerCase()} from 0 to ${scoreRule.max}`
              return true
            },
          }}
          render={({ field, fieldState }) => (
            <NumberInput
              label={scoreRule?.label ?? 'Percentage / CGPA'}
              optional
              disabled={!scoreRule}
              placeholder={scoreRule ? `Enter your ${scoreRule.label.toLowerCase()}` : 'Select the grading system first'}
              min={0}
              max={scoreRule?.max}
              step={scoreRule?.max === 100 ? 1 : 0.1}
              precision={2}
              suffix={scoreRule?.suffix}
              clampOnBlur={false}
              showStepper={Boolean(scoreRule)}
              helperText={scoreRule ? `0 to ${scoreRule.max} · up to 2 decimals` : undefined}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />
      )}

      {college && (
        <Controller
          name="backlogs"
          control={control}
          rules={{ validate: (count) => count == null || Number.isInteger(count) || 'Enter a whole number' }}
          render={({ field, fieldState }) => (
            <NumberInput
              label="Backlogs"
              optional
              placeholder="0"
              min={0}
              max={50}
              step={1}
              helperText="Subjects not cleared yet (arrears)"
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />
      )}

    </>
  )
}
