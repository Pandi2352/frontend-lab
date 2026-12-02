import { useState } from 'react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { HiBriefcase, HiHome, HiMapPin } from 'react-icons/hi2'
import { ChoiceChips } from '@/components/form/choice-chips'
import { CountrySelect } from '@/components/form/country-select'
import { StateSelect } from '@/components/form/state-select'
import { DistrictSelect } from '@/components/form/district-select'
import { CitySelect } from '@/components/form/city-select'
import { PostalCodeInput, usesPostalCode, validatePostalCode, type PostalPlace } from '@/components/form/postal-code-input'
import { LocalityAutocomplete } from '@/components/form/locality-autocomplete'
import { Input } from '@/components/form/input'
import { Button } from '@/components/ui/button'
import type { MultiStepFormValues } from '../../formTypes'
import { fetchCities, fetchDistricts, fetchStates, lookupPostalCode, searchLocalities, stateForPin } from '../../data/locations'

const addressTypeOptions = [
  { value: 'home', label: 'Home', icon: <HiHome /> },
  { value: 'work', label: 'Work', icon: <HiBriefcase /> },
  { value: 'other', label: 'Other', icon: <HiMapPin /> },
]

type PlaceField = 'state' | 'district' | 'city' | 'locality'
const placeFields: PlaceField[] = ['state', 'district', 'city', 'locality']

export function AddressStep() {
  const { register, control, getValues, setValue, clearErrors, trigger, formState: { errors } } = useFormContext<MultiStepFormValues>()
  const [country, state, district, city] = useWatch({ control, name: ['country', 'state', 'district', 'city'] })
  // A PIN that points to a different place than the one picked: ask before changing anything.
  const [pinConflict, setPinConflict] = useState<{ code: string; place: PostalPlace } | null>(null)

  const isIndia = country === 'IN'

  /** Empty the fields below a changed one (a new state makes the old district wrong, …). */
  const resetBelow = (fields: (keyof MultiStepFormValues)[]) => {
    for (const field of fields) setValue(field, '' as never)
    clearErrors(fields)
    setPinConflict(null)
  }

  /** PIN lookup: fill empty parts; if a part disagrees, ask first. */
  const applyLookup = (place: PostalPlace, code: string) => {
    const conflicts = placeFields.filter((field) => place[field] && getValues(field) && getValues(field) !== place[field])
    if (conflicts.length) {
      setPinConflict({ code, place })
      return
    }
    for (const field of placeFields) {
      if (place[field] && !getValues(field)) setValue(field, place[field], { shouldValidate: true })
    }
  }

  const usePinAddress = () => {
    if (!pinConflict) return
    for (const field of placeFields) setValue(field, pinConflict.place[field] ?? '', { shouldValidate: true })
    setPinConflict(null)
  }

  return (
    <>
      <Controller
        name="addressType"
        control={control}
        rules={{ required: 'Choose the address type' }}
        render={({ field, fieldState }) => (
          <ChoiceChips
            label="Address type"
            required
            options={addressTypeOptions}
            value={field.value || null}
            onChange={(next) => field.onChange(next ?? '')}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
            className="sm:col-span-2"
          />
        )}
      />

      <Controller
        name="country"
        control={control}
        rules={{ required: 'Select your country' }}
        render={({ field, fieldState }) => (
          <CountrySelect
            required
            clearable={false}
            value={field.value}
            onChange={(next) => {
              field.onChange(next ?? '')
              resetBelow(['state', 'district', 'city', 'locality', 'postalCode'])
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="state"
        control={control}
        rules={{ required: 'Select your state' }}
        render={({ field, fieldState }) => (
          <StateSelect
            label={isIndia ? 'State / union territory' : 'State / province'}
            required
            country={country}
            loadOptions={fetchStates}
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next ?? '')
              resetBelow(['district', 'city', 'locality'])
              if (getValues('postalCode')) void trigger('postalCode') // the PIN must match the state
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      {/* Districts are an Indian address part. */}
      {isIndia && (
        <Controller
          name="district"
          control={control}
          rules={{ validate: (value) => !isIndia || value !== '' || 'Select your district' }}
          render={({ field, fieldState }) => (
            <DistrictSelect
              required
              state={state}
              loadOptions={fetchDistricts}
              value={field.value || null}
              onChange={(next) => {
                field.onChange(next ?? '')
                resetBelow(['city', 'locality'])
              }}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />
      )}

      <Controller
        name="city"
        control={control}
        rules={{ required: 'Select or type your city' }}
        render={({ field, fieldState }) => (
          <CitySelect
            required
            // In India a city belongs to a district; elsewhere to the state.
            district={isIndia ? district : state}
            loadOptions={fetchCities}
            value={field.value || null}
            onChange={(next) => {
              field.onChange(next ?? '')
              resetBelow(['locality'])
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="postalCode"
        control={control}
        rules={{
          validate: (code) => {
            const iso = getValues('country')
            if (!code) return usesPostalCode(iso) ? 'Enter your PIN / postal code' : true
            const valid = validatePostalCode(code, iso)
            if (valid !== true) return valid
            // Cross-field: an Indian PIN must belong to the chosen state.
            const pinState = iso === 'IN' ? stateForPin(code) : null
            const chosen = getValues('state')
            if (pinState && chosen && pinState !== chosen) return `This PIN code is in ${pinState}, not ${chosen}`
            return true
          },
        }}
        render={({ field, fieldState }) => (
          <PostalCodeInput
            required
            country={country}
            lookup={lookupPostalCode}
            onLookup={applyLookup}
            name={field.name}
            value={field.value}
            onChange={(code) => {
              field.onChange(code)
              setPinConflict(null)
            }}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="locality"
        control={control}
        rules={{
          validate: (value) => {
            if (!value.trim()) return 'Enter your area or locality'
            if (value.trim().length < 2) return 'At least 2 characters'
            return true
          },
        }}
        render={({ field, fieldState }) => (
          <LocalityAutocomplete
            // A new city starts a fresh suggestion list.
            key={city}
            required
            disabled={!city}
            helperText={city ? undefined : 'Select your city first to see suggestions'}
            search={(query) => searchLocalities(city, query)}
            onSelect={(item) => {
              if (item.postalCode) setValue('postalCode', item.postalCode, { shouldValidate: true })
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

      {pinConflict && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-900 sm:col-span-2">
          <span className="min-w-0 flex-1">
            PIN {pinConflict.code} is in{' '}
            <strong>{[pinConflict.place.locality, pinConflict.place.city, pinConflict.place.state].filter(Boolean).join(', ')}</strong>, which is different
            from what you picked.
          </span>
          <Button size="sm" variant="outline" onClick={usePinAddress}>
            Use this address
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPinConflict(null)}>
            Keep mine
          </Button>
        </div>
      )}

      <Input
        label="Address line 1"
        placeholder="Enter your house / flat number and building"
        required
        autoComplete="address-line1"
        maxLength={100}
        helperText="House or flat number, floor, building name"
        error={errors.addressLine1?.message}
        className="sm:col-span-2"
        {...register('addressLine1', {
          validate: (value) => {
            if (!value.trim()) return 'Address line 1 is required'
            if (value.trim().length < 5) return 'Add your house / flat number and building'
            return true
          },
        })}
      />

      <Input
        label="Address line 2"
        placeholder="Enter your street or road"
        optional
        autoComplete="address-line2"
        maxLength={100}
        helperText="Street, road, block or sector"
        error={errors.addressLine2?.message}
        className="sm:col-span-2"
        {...register('addressLine2')}
      />

      <Input
        label="Landmark"
        placeholder="Enter a nearby landmark"
        optional
        maxLength={60}
        showCount
        helperText="Helps delivery find you, e.g. near the bus stand"
        error={errors.landmark?.message}
        {...register('landmark', {
          validate: (value) => !value || value.trim().length >= 3 || 'At least 3 characters',
        })}
      />
    </>
  )
}
