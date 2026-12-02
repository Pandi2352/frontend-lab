import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { HiArrowsRightLeft, HiBriefcase, HiBuildingOffice2, HiCalendarDays, HiCurrencyRupee, HiHome, HiMapPin, HiRocketLaunch } from 'react-icons/hi2'
import { FormSection } from '@/components/form/form-section'
import { ConditionalField } from '@/components/form/conditional-field'
import { JobRoleSelect } from '@/components/form/job-role-select'
import { JobTitleInput } from '@/components/form/job-title-input'
import { DepartmentSelect } from '@/components/form/department-select'
import { IndustryMultiSelect } from '@/components/form/industry-multi-select'
import { CheckboxGroup } from '@/components/form/checkbox-group'
import { ChoiceChips } from '@/components/form/choice-chips'
import { JobLevelSelect } from '@/components/form/job-level-select'
import { CompanyTypeSelect } from '@/components/form/company-type-select'
import { CompanyMultiSelect } from '@/components/form/company-multi-select'
import { CountrySelect } from '@/components/form/country-select'
import { StateSelect } from '@/components/form/state-select'
import { CitySelect } from '@/components/form/city-select'
import { LocationMultiSelect } from '@/components/form/location-multi-select'
import { LocationAutocomplete } from '@/components/form/location-autocomplete'
import { RelocationToggle } from '@/components/form/relocation-toggle'
import { RelocationPreference } from '@/components/form/relocation-preference'
import { TravelPreferenceSelect } from '@/components/form/travel-preference-select'
import { TravelPercentageInput } from '@/components/form/travel-percentage-input'
import { InternationalOpportunityToggle } from '@/components/form/international-opportunity-toggle'
import { CurrencySelect } from '@/components/form/currency-select'
import { SalaryPeriodSelect } from '@/components/form/salary-period-select'
import { SalaryInput } from '@/components/form/salary-input'
import { SalaryRangeInput } from '@/components/form/salary-range-input'
import { SalaryTypeSelect } from '@/components/form/salary-type-select'
import { NegotiableToggle } from '@/components/form/negotiable-toggle'
import { SalaryDisplay } from '@/components/ui/salary-display'
import { EmploymentStatusSelect } from '@/components/form/employment-status-select'
import { ImmediateJoinerToggle } from '@/components/form/immediate-joiner-toggle'
import { NoticePeriodSelect } from '@/components/form/notice-period-select'
import { NoticePeriodInput, noticeDays } from '@/components/form/notice-period-input'
import { ServingNoticeToggle } from '@/components/form/serving-notice-toggle'
import { DateRangePicker } from '@/components/form/date-range-picker'
import { JoiningDatePicker } from '@/components/form/joining-date-picker'
import { DatePicker, addDays, compareDay, formatDate, startOfDay } from '@/components/form/date-picker'
import { CareerObjectiveTextarea } from '@/components/form/career-objective-textarea'
import { CareerPathSelect } from '@/components/form/career-path-select'
import { Switch } from '@/components/form/switch'
import { ShiftPreferenceSelect } from '@/components/form/shift-preference-select'
import { WeekendAvailabilityToggle } from '@/components/form/weekend-availability-toggle'
import { OvertimeAvailabilityToggle } from '@/components/form/overtime-availability-toggle'
import { ContractWorkToggle } from '@/components/form/contract-work-toggle'
import { FreelanceWorkToggle } from '@/components/form/freelance-work-toggle'
import { RemoteAvailabilityToggle } from '@/components/form/remote-availability-toggle'
import type { MultiStepFormValues } from '../../formTypes'
import { isWorking } from '../../data/work'
import { fetchStates } from '../../data/locations'
import { preferenceLocations } from '../../data/skills'

const today = startOfDay(new Date())
const employmentTypeOptions = [
  { value: 'full-time', label: 'Full-time', description: 'Permanent role' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract', description: 'Fixed term' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance' },
]
const workModeOptions = [
  { value: 'onsite', label: 'On-site', icon: <HiBuildingOffice2 /> },
  { value: 'hybrid', label: 'Hybrid', icon: <HiArrowsRightLeft /> },
  { value: 'remote', label: 'Remote', icon: <HiHome /> },
]
const fixedNoticeDays: Record<string, number> = { immediate: 0, '15': 15, '30': 30, '45': 45, '60': 60, '90': 90 }
// City list for the preference city select (India); other countries type their city.
const indianCities = preferenceLocations.filter((l) => l.region === 'India').map((l) => ({ value: l.city, label: l.city }))

export function PreferencesStep() {
  const { control, getValues, setValue, clearErrors, trigger } = useFormContext<MultiStepFormValues>()
  const v = useWatch({ control })

  const working = isWorking(v.employmentStatus ?? '')
  const immediate = Boolean(v.immediateJoiner)
  const notice = v.noticePeriod ?? null
  const noticeLength = notice === '90+' ? noticeDays(v.customNotice as never) : notice != null ? (fixedNoticeDays[notice] ?? null) : null
  const serving = Boolean(v.servingNotice)
  const lastDaySuggestion = serving && v.noticeStartDate && noticeLength != null ? addDays(v.noticeStartDate, noticeLength) : null
  const joinSuggestion = immediate
    ? today
    : serving && v.expectedLastWorkingDate
      ? addDays(v.expectedLastWorkingDate, 1)
      : noticeLength != null
        ? addDays(today, noticeLength)
        : null

  const recheck = (...names: (keyof MultiStepFormValues)[]) => names.forEach((name) => getValues(name) && void trigger(name))

  return (
    <div className="flex flex-col gap-5 sm:col-span-2">
      {/* A. Job preferences */}
      <FormSection title="Job preferences" description="Roles and companies you want" icon={<HiBriefcase />}>
        <Controller name="preferredRoles" control={control} rules={{ validate: (r) => r.length > 0 || 'Pick at least one job role' }}
          render={({ field, fieldState }) => <JobRoleSelect required value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="preferredTitle" control={control}
          render={({ field }) => <JobTitleInput optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredDepartment" control={control}
          render={({ field }) => <DepartmentSelect label="Preferred department" optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredIndustries" control={control}
          render={({ field }) => <IndustryMultiSelect optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredEmploymentTypes" control={control} rules={{ validate: (t) => t.length > 0 || 'Pick at least one employment type' }}
          render={({ field, fieldState }) => (
            <CheckboxGroup label="Preferred employment types" required options={employmentTypeOptions} columns={3} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
          )} />
        <Controller name="preferredWorkModes" control={control} rules={{ validate: (m) => m.length > 0 || 'Pick at least one work mode' }}
          render={({ field, fieldState }) => (
            <ChoiceChips label="Preferred work modes" required multiple options={workModeOptions} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="preferredJobLevel" control={control}
          render={({ field }) => <JobLevelSelect optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredCompanyType" control={control}
          render={({ field }) => <CompanyTypeSelect optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredCompanies" control={control}
          render={({ field }) => <CompanyMultiSelect optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
      </FormSection>

      {/* B. Location preferences */}
      <FormSection title="Location preferences" description="Where you want to work" icon={<HiMapPin />}>
        <Controller name="prefCountry" control={control} rules={{ required: 'Select a country' }}
          render={({ field, fieldState }) => (
            <CountrySelect label="Preferred country" required clearable={false} value={field.value}
              onChange={(x) => {
                field.onChange(x ?? '')
                setValue('prefState', '')
                setValue('prefCity', '')
              }}
              onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="prefState" control={control}
          render={({ field }) => (
            <StateSelect label="Preferred state" optional country={v.prefCountry} loadOptions={fetchStates} value={field.value || null}
              onChange={(x) => {
                field.onChange(x ?? '')
                setValue('prefCity', '')
              }}
              onBlur={field.onBlur} ref={field.ref} />
          )} />
        <Controller name="prefCity" control={control} rules={{ required: 'Select or type a city' }}
          render={({ field, fieldState }) => (
            <CitySelect label="Preferred city" required district={v.prefCountry || null} options={v.prefCountry === 'IN' ? indianCities : []}
              value={field.value || null} onChange={(x) => field.onChange(x ?? '')} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="preferredLocations" control={control}
          render={({ field }) => <LocationMultiSelect label="Other preferred locations" optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="preferredWorkLocation" control={control}
          render={({ field }) => <LocationAutocomplete optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="willingToRelocate" control={control}
          render={({ field }) => <RelocationToggle checked={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <ConditionalField
          when={Boolean(v.willingToRelocate)}
          onHide={() => {
            setValue('relocationScope', '')
            setValue('relocationAssistance', false)
            clearErrors('relocationScope')
          }}
          announce="Relocation options added"
          className="sm:col-span-2 sm:grid-cols-1"
        >
          <Controller name="relocationScope" control={control}
            rules={{ validate: (scope) => !getValues('willingToRelocate') || scope !== '' || 'Choose where you would move' }}
            render={({ field, fieldState }) => (
              <RelocationPreference scope={field.value} onScopeChange={field.onChange} needsAssistance={Boolean(v.relocationAssistance)}
                onNeedsAssistanceChange={(x) => setValue('relocationAssistance', x)} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )} />
        </ConditionalField>
        <Controller name="travelPreference" control={control}
          render={({ field }) => <TravelPreferenceSelect optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <ConditionalField when={Boolean(v.travelPreference) && v.travelPreference !== 'none'} onHide={() => setValue('maxTravelPercent', 25)}>
          <Controller name="maxTravelPercent" control={control}
            rules={{ validate: (p) => !getValues('travelPreference') || getValues('travelPreference') === 'none' || p > 0 || 'Set how much you can travel' }}
            render={({ field, fieldState }) => <TravelPercentageInput value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />} />
        </ConditionalField>
        <Controller name="openToInternational" control={control}
          render={({ field }) => <InternationalOpportunityToggle checked={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
      </FormSection>

      {/* C. Salary expectations */}
      <FormSection title="Salary expectations" description="All amounts in the same currency and period" icon={<HiCurrencyRupee />}>
        <Controller name="salaryCurrency" control={control} rules={{ required: 'Select a currency' }}
          render={({ field, fieldState }) => <CurrencySelect required clearable={false} value={field.value} onChange={(x) => field.onChange(x ?? 'INR')} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        <Controller name="salaryPeriod" control={control}
          render={({ field }) => <SalaryPeriodSelect clearable={false} value={field.value} onChange={(x) => field.onChange((x ?? 'year') as 'hour' | 'month' | 'year')} onBlur={field.onBlur} ref={field.ref} />} />
        {working && (
          <Controller name="currentSalary" control={control} rules={{ validate: (x) => x == null || x > 0 || 'Enter an amount above 0' }}
            render={({ field, fieldState }) => (
              <SalaryInput label="Current salary" optional placeholder="Enter your current salary" currency={v.salaryCurrency} period={v.salaryPeriod}
                value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )} />
        )}
        <Controller name="expectedSalary" control={control}
          rules={{
            validate: (amount) => {
              if (amount == null) return 'Enter your expected salary'
              if (amount <= 0) return 'Enter an amount above 0'
              const { min, max } = getValues('salaryRange')
              if ((min != null && amount < min) || (max != null && amount > max)) return 'Keep it inside your minimum – maximum range'
              return true
            },
          }}
          render={({ field, fieldState }) => (
            <SalaryInput label="Expected salary" required placeholder="Enter your expected salary" currency={v.salaryCurrency} period={v.salaryPeriod}
              compareTo={working ? v.currentSalary : null} value={field.value}
              onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="salaryRange" control={control}
          rules={{ validate: (range) => range.min == null || range.max == null || range.min <= range.max || 'Minimum must not be more than maximum' }}
          render={({ field, fieldState }) => (
            <SalaryRangeInput label="Minimum – maximum expected" optional currency={v.salaryCurrency} period={v.salaryPeriod} value={field.value}
              onChange={(range) => {
                field.onChange(range)
                recheck('expectedSalary')
              }}
              onBlur={field.onBlur} error={fieldState.error?.message} />
          )} />
        <Controller name="salaryType" control={control}
          render={({ field }) => <SalaryTypeSelect optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="negotiable" control={control}
          render={({ field }) => <NegotiableToggle checked={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        {v.expectedSalary != null && (
          <p className="text-sm text-slate-600 sm:col-span-2">
            Summary:{' '}
            <SalaryDisplay amount={v.expectedSalary} currency={v.salaryCurrency} period={v.salaryPeriod} type={v.salaryType?.toUpperCase()} negotiable={v.negotiable} />
          </p>
        )}
      </FormSection>

      {/* D. Availability & joining */}
      <FormSection title="Availability & joining" description="When you can start" icon={<HiCalendarDays />}>
        <Controller name="employmentStatus" control={control} rules={{ required: 'Select your employment status' }}
          render={({ field, fieldState }) => (
            <EmploymentStatusSelect required clearable={false} helperText="Same as on the Work step" value={field.value || null}
              onChange={(x) => field.onChange(x ?? '')} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="immediateJoiner" control={control}
          render={({ field }) => (
            <ImmediateJoinerToggle checked={field.value} onBlur={field.onBlur} ref={field.ref}
              onChange={(on) => {
                field.onChange(on)
                if (on) {
                  // Immediate: no notice, can join today.
                  setValue('noticePeriod', 'immediate')
                  setValue('servingNotice', false)
                  setValue('availableFrom', today, { shouldValidate: true })
                } else if (getValues('noticePeriod') === 'immediate') setValue('noticePeriod', null)
              }} />
          )} />

        <ConditionalField when={working && !immediate} className="sm:col-span-2">
          <Controller name="noticePeriod" control={control}
            rules={{ validate: (x) => !isWorking(getValues('employmentStatus')) || getValues('immediateJoiner') || Boolean(x) || 'Select your notice period' }}
            render={({ field, fieldState }) => (
              <NoticePeriodSelect required value={field.value}
                onChange={(x) => {
                  field.onChange(x)
                  if (x === 'serving') setValue('servingNotice', true)
                  recheck('availableFrom')
                }}
                onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )} />
          <ConditionalField when={notice === '90+'} indent={false} onHide={() => setValue('customNotice', { amount: null, unit: 'days' })}>
            <Controller name="customNotice" control={control}
              rules={{ validate: (x) => getValues('noticePeriod') !== '90+' || x.amount != null || 'Enter your notice period' }}
              render={({ field, fieldState }) => <NoticePeriodInput label="Custom notice period" required value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />} />
          </ConditionalField>
          <Controller name="servingNotice" control={control}
            render={({ field }) => <ServingNoticeToggle checked={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} className="sm:col-span-2" />} />
          <ConditionalField
            when={serving}
            indent={false}
            onHide={() => {
              setValue('noticeStartDate', null)
              setValue('expectedLastWorkingDate', null)
              clearErrors(['noticeStartDate', 'expectedLastWorkingDate'])
            }}
            className="sm:col-span-2 sm:grid-cols-1"
          >
            <NoticeDates lastDaySuggestion={lastDaySuggestion} noticeLength={noticeLength} />
          </ConditionalField>
        </ConditionalField>

        <Controller name="availableFrom" control={control}
          rules={{
            validate: (date) => {
              if (!date) return 'Choose when you can join'
              if (compareDay(date, today) < 0) return "Can't be in the past"
              const last = getValues('expectedLastWorkingDate')
              if (getValues('servingNotice') && last && compareDay(date, last) <= 0) return 'Must be after your last working day'
              return true
            },
          }}
          render={({ field, fieldState }) => (
            <JoiningDatePicker required suggestion={joinSuggestion} suggestionText={immediate ? 'Immediate joiner' : serving ? 'Day after your last working day' : 'After your notice period'}
              value={field.value} onChange={(d) => {
                field.onChange(d)
                recheck('earliestJoiningDate')
              }}
              onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
        <Controller name="earliestJoiningDate" control={control}
          rules={{
            validate: (date) => {
              if (!date) return true
              if (compareDay(date, today) < 0) return "Can't be in the past"
              const from = getValues('availableFrom')
              return !from || compareDay(date, from) <= 0 || 'Must be on or before "Available from"'
            },
          }}
          render={({ field, fieldState }) => (
            <DatePicker label="Earliest joining date" optional placeholder="Enter the date" helperText="If you could join earlier when needed"
              minDate={today} maxDate={v.availableFrom ?? undefined} maxDateMessage='Must be on or before "Available from"'
              value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )} />
      </FormSection>

      {/* E. Career preferences */}
      <FormSection title="Career preferences" description="Direction and working style" icon={<HiRocketLaunch />} optional>
        <Controller name="careerObjective" control={control}
          rules={{ validate: (text) => !text.trim() || text.trim().length >= 50 || 'Write at least 50 characters, or leave it empty' }}
          render={({ field, fieldState }) => <CareerObjectiveTextarea optional value={field.value} onChange={(e) => field.onChange(e.target.value)} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />} />
        <Controller name="careerPath" control={control}
          render={({ field }) => <CareerPathSelect optional value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} />} />
        <Controller name="willingShifts" control={control}
          render={({ field }) => <Switch label="Willing to work shifts" description="Evening, night or rotational" showStateText checked={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
        <ConditionalField when={Boolean(v.willingShifts)} onHide={() => setValue('preferredShift', null)} className="sm:col-span-2">
          <Controller name="preferredShift" control={control}
            rules={{ validate: (x) => !getValues('willingShifts') || Boolean(x) || 'Pick a shift' }}
            render={({ field, fieldState }) => <ShiftPreferenceSelect required value={field.value} onChange={(x) => field.onChange(x)} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />} />
        </ConditionalField>
        <Controller name="weekends" control={control} render={({ field }) => <WeekendAvailabilityToggle checked={field.value} onChange={field.onChange} ref={field.ref} />} />
        <Controller name="overtime" control={control} render={({ field }) => <OvertimeAvailabilityToggle checked={field.value} onChange={field.onChange} ref={field.ref} />} />
        <Controller name="contractWork" control={control} render={({ field }) => <ContractWorkToggle checked={field.value} onChange={field.onChange} ref={field.ref} />} />
        <Controller name="freelanceWork" control={control} render={({ field }) => <FreelanceWorkToggle checked={field.value} onChange={field.onChange} ref={field.ref} />} />
        <Controller name="remoteAvailable" control={control} render={({ field }) => <RemoteAvailabilityToggle checked={field.value} onChange={field.onChange} ref={field.ref} />} />
      </FormSection>
    </div>
  )
}

/** Notice start → expected last working day, with the calculated last day offered. */
function NoticeDates({ lastDaySuggestion, noticeLength }: { lastDaySuggestion: Date | null; noticeLength: number | null }) {
  const { control, getValues, setValue, trigger } = useFormContext<MultiStepFormValues>()
  return (
    <Controller
      name="noticeStartDate"
      control={control}
      rules={{
        validate: (date) => {
          if (!getValues('servingNotice')) return true
          if (!date) return 'When did your notice start?'
          return compareDay(date, today) <= 0 || "Notice start can't be in the future"
        },
      }}
      render={({ field: start, fieldState: startState }) => (
        <Controller
          name="expectedLastWorkingDate"
          control={control}
          rules={{
            validate: (date) => {
              if (!getValues('servingNotice')) return true
              if (!date) return 'Enter your expected last working day'
              const from = getValues('noticeStartDate')
              return !from || compareDay(date, from) > 0 || 'Must be after the notice start'
            },
          }}
          render={({ field: end, fieldState: endState }) => (
            <div className="flex flex-col gap-2">
              <DateRangePicker
                start={start.value}
                end={end.value}
                startLabel="Notice started on"
                endLabel="Expected last working day"
                startRequired
                endRequired
                maxDate={undefined}
                onStartChange={(d) => {
                  start.onChange(d)
                  if (getValues('expectedLastWorkingDate')) void trigger('expectedLastWorkingDate')
                }}
                onEndChange={(d) => {
                  end.onChange(d)
                  if (getValues('availableFrom')) void trigger('availableFrom')
                }}
                onStartBlur={start.onBlur}
                onEndBlur={end.onBlur}
                startRef={start.ref}
                endRef={end.ref}
                startError={startState.error?.message}
                endError={endState.error?.message}
                endHelperText={lastDaySuggestion ? `Calculated: ${formatDate(lastDaySuggestion, 'DD/MM/YYYY')} (${noticeLength} days)` : undefined}
              />
              {lastDaySuggestion && (!end.value || compareDay(end.value, lastDaySuggestion) !== 0) && (
                <button type="button" onClick={() => setValue('expectedLastWorkingDate', lastDaySuggestion, { shouldValidate: true })} className="w-fit cursor-pointer text-[13px] font-medium text-blue-700 underline-offset-2 hover:underline">
                  Use the calculated last day
                </button>
              )}
            </div>
          )}
        />
      )}
    />
  )
}
