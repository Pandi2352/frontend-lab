import { Controller, useController, useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { EmploymentStatusSelector } from '@/components/form/employment-status-selector'
import { DurationInput, type Duration } from '@/components/form/duration-input'
import { CompanyAutocomplete } from '@/components/form/company-autocomplete'
import { DesignationInput } from '@/components/form/designation-input'
import { DepartmentSelect } from '@/components/form/department-select'
import { EmploymentTypeSelect } from '@/components/form/employment-type-select'
import { WorkLocationInput } from '@/components/form/work-location-input'
import { WorkModeSelector } from '@/components/form/work-mode-selector'
import { EmploymentDateRange } from '@/components/form/employment-date-range'
import { RepeatableEmploymentSection } from '@/components/form/repeatable-employment-section'
import { EmploymentCard } from '@/components/form/employment-card'
import { RichTextEditor, htmlToText } from '@/components/form/rich-text-editor'
import { addYears, compareDay, getDuration, startOfDay } from '@/components/form/date-picker'
import { emptyPreviousJob, type MultiStepFormValues, type PreviousJob } from '../../formTypes'
import { hasJob, isWorking, searchCompanies } from '../../data/work'

const maxPreviousJobs = 3
const responsibilitiesMin = 30
const responsibilitiesMax = 2000
const today = startOfDay(new Date())

/** Company search result -> suggestion with the industry and city. */
const companySearch = async (query: string) =>
  (await searchCompanies(query)).map((company) => ({ label: company.name, description: `${company.industry} · ${company.headquarters}`, data: company }))

/** Months worked across jobs; overlapping time counts once. */
function experienceFromJobs(ranges: [Date, Date][]): Duration | null {
  const sorted = ranges.filter(([start, end]) => compareDay(end, start) > 0).sort((a, b) => compareDay(a[0], b[0]))
  if (!sorted.length) return null
  let months = 0
  let cursor: Date | null = null
  for (const [start, end] of sorted) {
    const from: Date = cursor && compareDay(cursor, start) > 0 ? cursor : start
    if (compareDay(end, from) > 0) {
      const d = getDuration(from, end)
      months += d.years * 12 + d.months
      cursor = end
    }
  }
  return { years: Math.floor(months / 12), months: months % 12 }
}

export function EmploymentStep() {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
    trigger,
    formState: { errors },
  } = useFormContext<MultiStepFormValues>()
  const [status, currentlyWorking, joiningDate, lastWorkingDate, previousJobs, dateOfBirth, companyName] = useWatch({
    control,
    name: ['employmentStatus', 'currentlyWorking', 'joiningDate', 'lastWorkingDate', 'previousJobs', 'dateOfBirth', 'companyName'],
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'previousJobs' })

  const withJob = hasJob(status)
  const working = isWorking(status)
  const earliestJoin = dateOfBirth ? addYears(dateOfBirth, 14) : undefined

  // Total experience suggested from the current job + previous jobs.
  const ranges: [Date, Date][] = [
    ...(withJob && joiningDate ? [[joiningDate, currentlyWorking ? today : (lastWorkingDate ?? today)] as [Date, Date]] : []),
    ...(previousJobs ?? []).filter((job) => job.start && job.end).map((job) => [job.start as Date, job.end as Date] as [Date, Date]),
  ]
  const suggestedExperience = experienceFromJobs(ranges)

  // Date parts of the current job: one section, three form fields.
  const join = useController({
    control,
    name: 'joiningDate',
    rules: {
      validate: (date) => {
        if (!hasJob(getValues('employmentStatus'))) return true
        if (!date) return 'Joining date is required'
        const dob = getValues('dateOfBirth')
        if (dob && compareDay(date, addYears(dob, 14)) < 0) return 'You must be at least 14 on the joining date'
        if (compareDay(date, today) > 0) return "Joining date can't be in the future"
        return true
      },
    },
  })
  const last = useController({
    control,
    name: 'lastWorkingDate',
    rules: {
      validate: (date) => {
        if (!hasJob(getValues('employmentStatus')) || getValues('currentlyWorking')) return true
        if (!date) return 'Last working date is required'
        const start = getValues('joiningDate')
        if (start && compareDay(date, start) <= 0) return 'Last working date must be after the joining date'
        if (compareDay(date, today) > 0) return "Last working date can't be in the future"
        return true
      },
    },
  })
  const current = useController({ control, name: 'currentlyWorking' })

  /** Status decides which fields apply; clear the ones that no longer do. */
  const changeStatus = (next: string) => {
    if (!hasJob(next)) {
      for (const name of ['companyName', 'designation', 'workLocation', 'workMode', 'responsibilities'] as const) setValue(name, '')
      for (const name of [
        'department',
        'employmentType',
        'noticePeriod',
        'joiningDate',
        'lastWorkingDate',
        'currentSalary',
        'totalExperience',
        // Job letters live on the Documents step; a fresher has none.
        'experienceCertificate',
        'offerLetter',
        'relievingLetter',
      ] as const)
        setValue(name, null)
      setValue('previousJobs', [])
    }
    // "Not working": there is no current job, so the job described is the last one.
    setValue('currentlyWorking', isWorking(next))
    if (!isWorking(next)) setValue('noticePeriod', null)
    clearErrors()
  }

  /** Previous jobs must end before the current job starts: check them again when it moves. */
  const recheckPrevious = () => {
    getValues('previousJobs').forEach((job, i) => {
      if (job.end) void trigger(`previousJobs.${i}.end`)
    })
  }

  return (
    <>
      <Controller
        name="employmentStatus"
        control={control}
        rules={{ required: 'Choose your employment status' }}
        render={({ field, fieldState }) => (
          <EmploymentStatusSelector
            required
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next)
              changeStatus(next)
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
            className="sm:col-span-2"
          />
        )}
      />

      {withJob && (
        <>
          <h3 className="mt-2 text-sm font-semibold text-slate-900 sm:col-span-2">{working ? 'Current job' : 'Last job'}</h3>

          <Controller
            name="companyName"
            control={control}
            rules={{ validate: (value) => !hasJob(getValues('employmentStatus')) || value.trim().length >= 2 || 'Enter the company name' }}
            render={({ field, fieldState }) => (
              <CompanyAutocomplete
                label={status === 'self-employed' ? 'Business / client name' : 'Company name'}
                required
                search={companySearch}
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
            name="designation"
            control={control}
            rules={{ validate: (value) => !hasJob(getValues('employmentStatus')) || value.trim().length >= 2 || 'Enter your designation' }}
            render={({ field, fieldState }) => (
              <DesignationInput
                required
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
            name="department"
            control={control}
            render={({ field }) => <DepartmentSelect optional value={field.value} onChange={(next) => field.onChange(next)} onBlur={field.onBlur} ref={field.ref} />}
          />

          <Controller
            name="employmentType"
            control={control}
            rules={{ validate: (value) => !hasJob(getValues('employmentStatus')) || Boolean(value) || 'Select the employment type' }}
            render={({ field, fieldState }) => (
              <EmploymentTypeSelect
                required
                clearable={false}
                value={field.value}
                onChange={(next) => field.onChange(next)}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="workLocation"
            control={control}
            render={({ field }) => <WorkLocationInput optional name={field.name} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />}
          />

          <Controller
            name="workMode"
            control={control}
            render={({ field }) => (
              <WorkModeSelector
                optional
                value={field.value || null}
                onChange={(next) => {
                  field.onChange(next)
                  // Remote with no city yet: fill the location.
                  if (next === 'remote' && !getValues('workLocation')) setValue('workLocation', 'Remote')
                }}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />

          <EmploymentDateRange
            start={join.field.value}
            end={last.field.value}
            current={current.field.value}
            showCurrent={working}
            minStart={earliestJoin}
            onStartChange={(date) => {
              join.field.onChange(date)
              if (getValues('lastWorkingDate')) void trigger('lastWorkingDate')
              recheckPrevious()
            }}
            onEndChange={(date) => last.field.onChange(date)}
            onCurrentChange={(value) => {
              current.field.onChange(value)
              if (value) {
                setValue('lastWorkingDate', null)
                clearErrors('lastWorkingDate')
              }
            }}
            onStartBlur={join.field.onBlur}
            onEndBlur={last.field.onBlur}
            startRef={join.field.ref}
            endRef={last.field.ref}
            startError={join.fieldState.error?.message}
            endError={last.fieldState.error?.message}
            className="sm:col-span-2"
          />

          <Controller
            name="responsibilities"
            control={control}
            rules={{
              validate: (html) => {
                const length = htmlToText(html).length
                if (length > 0 && length < responsibilitiesMin) return `Write at least ${responsibilitiesMin} characters, or leave it empty`
                if (length > responsibilitiesMax) return `Keep it under ${responsibilitiesMax} characters`
                return true
              },
            }}
            render={({ field, fieldState }) => (
              <RichTextEditor
                label="Job responsibilities"
                optional
                placeholder="Enter what you do: projects, tools, team size, results…"
                helperText="Use bullet points for the main tasks and results"
                minLength={responsibilitiesMin}
                maxLength={responsibilitiesMax}
                value={field.value}
                onChange={(html) => field.onChange(html)}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                className="sm:col-span-2"
              />
            )}
          />

          {/* Previous jobs: "Previous company" and "Previous designation", up to 3 */}
          <RepeatableEmploymentSection
            title="Previous jobs"
            description="Jobs before this one"
            count={fields.length}
            max={maxPreviousJobs}
            addLabel="Add previous job"
            emptyText="No previous jobs added"
            onAdd={() => append({ ...emptyPreviousJob })}
            className="sm:col-span-2"
          >
            {fields.map((item, index) => {
              const job: PreviousJob = previousJobs?.[index] ?? emptyPreviousJob
              const base = `previousJobs.${index}` as const
              const complete = job.company.trim().length >= 2 && job.designation.trim().length >= 2 && Boolean(job.start) && Boolean(job.end)
              return (
                <EmploymentCard
                  key={item.id}
                  index={index}
                  title={`Previous job ${index + 1}`}
                  complete={complete}
                  hasError={Boolean(errors.previousJobs?.[index])}
                  summary={{ company: job.company, designation: job.designation, start: job.start, end: job.end }}
                  onRemove={() => remove(index)}
                >
                  <Controller
                    name={`${base}.company`}
                    control={control}
                    rules={{ validate: (value) => value.trim().length >= 2 || 'Enter the company name' }}
                    render={({ field, fieldState }) => (
                      <CompanyAutocomplete
                        label="Previous company"
                        required
                        search={companySearch}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                  <Controller
                    name={`${base}.designation`}
                    control={control}
                    rules={{ validate: (value) => value.trim().length >= 2 || 'Enter the designation' }}
                    render={({ field, fieldState }) => (
                      <DesignationInput
                        label="Previous designation"
                        required
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                  <PreviousJobDates index={index} earliest={earliestJoin} currentCompany={companyName} />
                </EmploymentCard>
              )
            })}
          </RepeatableEmploymentSection>

          <Controller
            name="totalExperience"
            control={control}
            rules={{
              validate: (value) => {
                if (!value) return true
                if (value.months > 11) return 'Months must be 0 to 11'
                // Can't have worked longer than the time since turning 14.
                const dob = getValues('dateOfBirth')
                if (dob) {
                  const since14 = getDuration(addYears(dob, 14), today)
                  if (value.years * 12 + value.months > Math.max(0, since14.years * 12 + since14.months)) return 'This is more than the time since you turned 14'
                }
                return true
              },
            }}
            render={({ field, fieldState }) => (
              <DurationInput
                label="Total experience"
                optional
                suggestion={suggestedExperience}
                suggestionText="From your job dates"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />

        </>
      )}


    </>
  )
}

/** Start / end of one previous job. It must end before the current job started. */
function PreviousJobDates({ index, earliest, currentCompany }: { index: number; earliest?: Date; currentCompany: string }) {
  const { control, getValues, trigger } = useFormContext<MultiStepFormValues>()
  const base = `previousJobs.${index}` as const
  const start = useController({
    control,
    name: `${base}.start`,
    rules: { validate: (date) => Boolean(date) || 'Start date is required' },
  })
  const end = useController({
    control,
    name: `${base}.end`,
    rules: {
      validate: (date) => {
        if (!date) return 'End date is required'
        const from = getValues(`${base}.start`)
        if (from && compareDay(date, from) <= 0) return 'End date must be after the start date'
        const joined = getValues('joiningDate')
        if (joined && compareDay(date, joined) > 0) return `It must end before you joined ${currentCompany || 'your current job'}`
        return true
      },
    },
  })

  return (
    <EmploymentDateRange
      start={start.field.value}
      end={end.field.value}
      showCurrent={false}
      startLabel="Start date"
      endLabel="End date"
      minStart={earliest}
      onStartChange={(date) => {
        start.field.onChange(date)
        if (getValues(`${base}.end`)) void trigger(`${base}.end`)
      }}
      onEndChange={end.field.onChange}
      onStartBlur={start.field.onBlur}
      onEndBlur={end.field.onBlur}
      startRef={start.field.ref}
      endRef={end.field.ref}
      startError={start.fieldState.error?.message}
      endError={end.fieldState.error?.message}
      className="sm:col-span-2"
    />
  )
}
