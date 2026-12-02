import { Controller, useFormContext } from 'react-hook-form'
import { Input } from '@/components/form/input'
import { DatePicker, addYears, getAge, startOfDay } from '@/components/form/date-picker'
import { RadioGroup } from '@/components/form/radio-group'
import { Select } from '@/components/form/select'
import { Textarea } from '@/components/form/textarea'
import { aboutMeMax, aboutMeMin, genderOptions } from '../../steps'
import { countryOptions } from '../../data/countries'
import { bloodGroupOptions } from '../../data/bloodGroups'
import type { MultiStepFormValues } from '../../formTypes'

const namePattern = { value: /^[\p{L}' -]+$/u, message: 'Use letters only' }

const minAge = 18
const today = startOfDay(new Date())
const latestBirthDate = addYears(today, -minAge)
const earliestBirthDate = new Date(1900, 0, 1)

export function PersonalStep() {
  const {
    register,
    control,
    getValues,
    formState: { errors },
  } = useFormContext<MultiStepFormValues>()

  return (
    <>
      <Input
        label="First name"
        placeholder="Enter your first name"
        required
        autoComplete="given-name"
        maxLength={50}
        error={errors.firstName?.message}
        {...register('firstName', {
          required: 'First name is required',
          minLength: { value: 2, message: 'At least 2 characters' },
          pattern: namePattern,
        })}
      />
      <Input
        label="Last name"
        placeholder="Enter your last name"
        required
        autoComplete="family-name"
        maxLength={50}
        error={errors.lastName?.message}
        {...register('lastName', {
          required: 'Last name is required',
          pattern: namePattern,
        })}
      />

      {/* DatePicker gives a Date (not an input event), so it uses Controller instead of register. */}
      <Controller
        name="dateOfBirth"
        control={control}
        rules={{
          required: 'Date of birth is required',
          validate: (date) => !date || getAge(date) >= minAge || `You must be at least ${minAge} years old`,
        }}
        render={({ field, fieldState }) => (
          <DatePicker
            label="Date of birth"
            placeholder="Enter your date of birth"
            required
            autoComplete="bday"
            openTo="year"
            showAge
            showTodayButton={false}
            minDate={earliestBirthDate}
            maxDate={latestBirthDate}
            minDateMessage="Enter a year from 1900"
            maxDateMessage={`You must be at least ${minAge} years old`}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={field.disabled}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="gender"
        control={control}
        rules={{ required: 'Please choose an option' }}
        render={({ field, fieldState }) => (
          <RadioGroup
            label="Gender"
            required
            options={genderOptions}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={field.disabled}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="nationality"
        control={control}
        rules={{ required: 'Select your nationality' }}
        render={({ field, fieldState }) => (
          <Select
            label="Nationality"
            required
            searchable
            placeholder="Select your nationality"
            searchPlaceholder="Search countries…"
            options={countryOptions}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={field.disabled}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="bloodGroup"
        control={control}
        render={({ field, fieldState }) => (
          <Select
            label="Blood group"
            optional
            clearable
            searchable={false}
            placeholder="Select your blood group"
            options={bloodGroupOptions}
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={field.disabled}
            error={fieldState.error?.message}
          />
        )}
      />

      <Textarea
        label="About me"
        required
        placeholder="Enter a few lines about yourself"
        helperText="Your background, what you enjoy working on, and what you are looking for."
        showCount
        minLength={aboutMeMin}
        maxLength={aboutMeMax}
        minRows={4}
        maxRows={12}
        // Coming back to this step: start the counter from the saved text.
        defaultValue={getValues('aboutMe')}
        error={errors.aboutMe?.message}
        className="sm:col-span-2"
        {...register('aboutMe', {
          validate: (value) => {
            const length = value.trim().length
            if (length === 0) return 'Tell us a little about yourself'
            if (length < aboutMeMin) return `Write at least ${aboutMeMin} characters (${aboutMeMin - length} more)`
            if (length > aboutMeMax) return `Keep it under ${aboutMeMax} characters`
            return true
          },
        })}
      />
    </>
  )
}
