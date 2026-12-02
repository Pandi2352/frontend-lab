import { useFormContext } from 'react-hook-form'
import { HiLockClosed } from 'react-icons/hi2'
import { PasswordInput, getPasswordStrength } from '@/components/form/password-input'
import type { MultiStepFormValues } from '../../formTypes'

export function AccountStep() {
  const {
    register,
    getValues,
    formState: { errors },
  } = useFormContext<MultiStepFormValues>()

  return (
    <PasswordInput
      label="Password"
      placeholder="Enter your password"
      required
      autoComplete="new-password"
      leftIcon={<HiLockClosed />}
      showStrength
      // Coming back to this step: start the strength meter from the saved value.
      defaultValue={getValues('password')}
      helperText="At least 8 characters with upper and lower case, a number and a symbol."
      error={errors.password?.message}
      {...register('password', {
        required: 'Password is required',
        minLength: { value: 8, message: 'At least 8 characters' },
        validate: (value) => getPasswordStrength(value) >= 3 || 'Too weak: add upper case, a number or a symbol',
      })}
    />
  )
}
