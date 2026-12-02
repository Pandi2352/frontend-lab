import { Controller, useFieldArray, useFormContext, useWatch, type Path } from 'react-hook-form'
import { HiPlus } from 'react-icons/hi2'
import { Input } from '@/components/form/input'
import { EmailInput, validateEmail } from '@/components/form/email-input'
import { CountryCodeSelect } from '@/components/form/country-code-select'
import { PhoneInput, formatPhone, validatePhone } from '@/components/form/phone-input'
import { ContactMethodSelector } from '@/components/form/contact-method-selector'
import { RelationshipSelect, relationshipLabel } from '@/components/form/relationship-select'
import { EmergencyContactCard } from '@/components/form/emergency-contact-card'
import { VerificationBadge } from '@/components/ui/verification-badge'
import { Button } from '@/components/ui/button'
import { findPhoneCountry } from '@/lib/phoneCountries'
import { emptyEmergencyContact, type MultiStepFormValues } from '../../formTypes'
import { maxEmergencyContacts } from '../../steps'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const phoneMethods = ['phone', 'sms', 'whatsapp']

export function ContactStep() {
  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<MultiStepFormValues>()

  const [phoneCountry, phone, email, emailVerified, phoneVerified, contacts] = useWatch({
    control,
    name: ['phoneCountry', 'phone', 'email', 'emailVerified', 'phoneVerified', 'emergencyContacts'],
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'emergencyContacts' })

  /** Check a field again, only if it has a value (no early "required"). */
  const recheck = (name: Path<MultiStepFormValues>) => {
    if (getValues(name)) void trigger(name)
  }

  // Fake verification: a real app would send a code and ask for it.
  const verifyEmail = async () => {
    if (validateEmail(email) !== true || !email) return void trigger('email')
    await wait(1200)
    setValue('emailVerified', true)
  }
  const verifyPhone = async () => {
    if (!(await trigger('phone'))) return
    await wait(1200)
    setValue('phoneVerified', true)
  }

  const emailLooksValid = Boolean(email) && validateEmail(email) === true
  const phoneLooksValid = Boolean(phone) && validatePhone(phone, phoneCountry) === true
  const ownNumber = `${phoneCountry}:${phone}`

  return (
    <>
      {/* Email + verification */}
      <div className="flex flex-col gap-2 sm:col-span-2">
        {(() => {
          const emailField = register('email', { required: 'Email is required', validate: validateEmail })
          return (
            <EmailInput
              label="Email"
              placeholder="Enter your email address"
              required
              helperText="We send the confirmation here."
              error={errors.email?.message}
              {...emailField}
              onChange={(event) => {
                setValue('emailVerified', false) // a new address needs a new check
                return emailField.onChange(event)
              }}
            />
          )
        })()}
        {emailLooksValid && <VerificationBadge status={emailVerified ? 'verified' : 'unverified'} onVerify={verifyEmail} size="sm" />}
      </div>

      {/* Phone: code + number + verification */}
      <div className="flex flex-col gap-2 sm:col-span-2">
        <div className="flex items-start gap-3">
          <Controller
            name="phoneCountry"
            control={control}
            rules={{ required: 'Choose a code' }}
            render={({ field, fieldState }) => (
              <CountryCodeSelect
                label="Code"
                required
                name={field.name}
                value={field.value}
                onChange={(iso) => {
                  field.onChange(iso)
                  setValue('phoneVerified', false)
                  recheck('phone')
                }}
                onBlur={field.onBlur}
                ref={field.ref}
                disabled={field.disabled}
                error={fieldState.error?.message}
                className="w-32 shrink-0"
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            rules={{
              required: 'Phone number is required',
              validate: (digits) => validatePhone(digits, getValues('phoneCountry')),
            }}
            render={({ field, fieldState }) => (
              <PhoneInput
                label="Phone number"
                required
                placeholder="Enter your phone number"
                country={phoneCountry}
                onCountryDetected={(iso) => setValue('phoneCountry', iso, { shouldValidate: true })}
                name={field.name}
                value={field.value}
                onChange={(digits) => {
                  field.onChange(digits)
                  setValue('phoneVerified', false)
                }}
                onBlur={field.onBlur}
                ref={field.ref}
                disabled={field.disabled}
                error={fieldState.error?.message}
                className="min-w-0 flex-1"
              />
            )}
          />
        </div>
        {phoneLooksValid && <VerificationBadge status={phoneVerified ? 'verified' : 'unverified'} onVerify={verifyPhone} size="sm" />}
      </div>

      {/* Preferred contact method */}
      <Controller
        name="contactMethod"
        control={control}
        rules={{
          required: 'Choose how we should contact you',
          validate: (method) => !phoneMethods.includes(method) || Boolean(getValues('phone')) || 'Add your phone number above to use this',
        }}
        render={({ field, fieldState }) => (
          <ContactMethodSelector
            label="Preferred contact method"
            required
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={field.disabled}
            error={fieldState.error?.message}
            className="sm:col-span-2"
          />
        )}
      />

      {/* Emergency contacts: 1 required, up to 2 */}
      <div className="flex flex-col gap-3 sm:col-span-2">
        <div>
          <h3 className="text-sm font-medium text-slate-800">
            Emergency contacts
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          </h3>
          <p className="text-[13px] text-slate-500">
            At least one person we can call if something happens. Up to {maxEmergencyContacts}.
          </p>
        </div>

        {fields.map((item, index) => {
          const contact = contacts?.[index] ?? emptyEmergencyContact
          const contactErrors = errors.emergencyContacts?.[index]
          const country = findPhoneCountry(contact.phoneCountry)
          const complete =
            contact.name.trim().length >= 2 && contact.relationship.trim() !== '' && validatePhone(contact.phone, contact.phoneCountry) === true && contact.phone !== ''
          const base = `emergencyContacts.${index}` as const

          return (
            <EmergencyContactCard
              key={item.id}
              index={index}
              complete={complete}
              hasError={Boolean(contactErrors)}
              summary={{
                name: contact.name,
                relationship: contact.relationship ? relationshipLabel(contact.relationship) : undefined,
                phone: contact.phone ? `+${country?.dial} ${formatPhone(contact.phone, contact.phoneCountry)}` : undefined,
              }}
              onClear={() => {
                setValue(base, { ...emptyEmergencyContact })
                clearErrors(base)
              }}
              onRemove={fields.length > 1 ? () => remove(index) : undefined}
            >
              <Input
                label="Full name"
                placeholder="Enter their full name"
                required
                autoComplete="off"
                error={contactErrors?.name?.message}
                {...register(`${base}.name`, {
                  validate: (value) => {
                    if (!value.trim()) return 'Name is required'
                    if (value.trim().length < 2) return 'At least 2 characters'
                    return true
                  },
                })}
              />

              <Controller
                name={`${base}.relationship`}
                control={control}
                rules={{ validate: (value) => value.trim() !== '' || 'Choose or enter the relationship' }}
                render={({ field, fieldState }) => (
                  <RelationshipSelect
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

              <div className="flex items-start gap-3 sm:col-span-2">
                <Controller
                  name={`${base}.phoneCountry`}
                  control={control}
                  render={({ field }) => (
                    <CountryCodeSelect
                      label="Code"
                      required
                      value={field.value}
                      onChange={(iso) => {
                        field.onChange(iso)
                        recheck(`${base}.phone`)
                      }}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      className="w-32 shrink-0"
                    />
                  )}
                />
                <Controller
                  name={`${base}.phone`}
                  control={control}
                  rules={{
                    validate: (digits) => {
                      if (!digits) return 'Phone number is required'
                      const iso = getValues(`${base}.phoneCountry`)
                      const valid = validatePhone(digits, iso)
                      if (valid !== true) return valid
                      // Cross-field checks: not your own number, not the same as the other contact.
                      if (`${iso}:${digits}` === ownNumber) return 'Use a different number from your own'
                      const others = getValues('emergencyContacts').filter((_, i) => i !== index)
                      if (others.some((other) => other.phone === digits && other.phoneCountry === iso)) return 'This number is already used for another contact'
                      return true
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <PhoneInput
                      label="Phone number"
                      required
                      placeholder="Enter their phone number"
                      country={contact.phoneCountry}
                      onCountryDetected={(iso) => setValue(`${base}.phoneCountry`, iso)}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      error={fieldState.error?.message}
                      className="min-w-0 flex-1"
                    />
                  )}
                />
              </div>
            </EmergencyContactCard>
          )
        })}

        {errors.emergencyContacts?.root?.message && (
          <p className="text-[13px] text-red-600">{errors.emergencyContacts.root.message}</p>
        )}

        {fields.length < maxEmergencyContacts && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<HiPlus />}
            onClick={() => append({ ...emptyEmergencyContact, phoneCountry: phoneCountry || 'IN' })}
            className="self-start"
          >
            Add another contact
          </Button>
        )}
      </div>
    </>
  )
}
