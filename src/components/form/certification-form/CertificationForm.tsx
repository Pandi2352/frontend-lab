/*
  All fields of one certification in one block: name, issuer, credential ID, credential URL,
  issue / expiry (or no expiry) and the document. Controlled: one value object, one change callback,
  an error per field and a ref per field (for focusing errors).
  Usage:
    <CertificationForm value={cert} onFieldChange={(key, v) => update(key, v)} errors={{ name: 'Required' }} getRef={(key) => refs[key]} />
*/
import type { ReactNode, Ref } from 'react'
import { CertificationNameInput } from '@/components/form/certification-name-input'
import { IssuerInput } from '@/components/form/issuer-input'
import { CredentialIdInput } from '@/components/form/credential-id-input'
import { CredentialUrlInput } from '@/components/form/credential-url-input'
import { CertificationDateRange } from '@/components/form/certification-date-range'
import { CertificationUpload } from '@/components/form/certification-upload'
import { cn } from '@/lib/cn'

export type CertificationValue = {
  name: string
  issuer: string
  credentialId: string
  credentialUrl: string
  issueDate: Date | null
  expiryDate: Date | null
  noExpiry: boolean
  document: File | null
}

export type CertificationField = keyof CertificationValue

export type CertificationFormProps = {
  value: CertificationValue
  onFieldChange: <K extends CertificationField>(field: K, value: CertificationValue[K]) => void
  onFieldBlur?: (field: CertificationField) => void
  errors?: Partial<Record<CertificationField, ReactNode>>
  /** Ref for a field (e.g. React Hook Form's field.ref) so errors can be focused. */
  getRef?: (field: CertificationField) => Ref<HTMLInputElement> | Ref<HTMLButtonElement> | undefined
  /** Earliest issue date. */
  minIssue?: Date
  className?: string
}

export function CertificationForm({ value, onFieldChange, onFieldBlur, errors = {}, getRef, minIssue, className }: CertificationFormProps) {
  const blur = (field: CertificationField) => () => onFieldBlur?.(field)
  const inputRef = (field: CertificationField) => getRef?.(field) as Ref<HTMLInputElement> | undefined
  return (
    <div className={cn('grid gap-4 sm:col-span-2 sm:grid-cols-2', className)}>
      <CertificationNameInput required value={value.name} onChange={(v) => onFieldChange('name', v)} onBlur={blur('name')} ref={inputRef('name')} error={errors.name} />
      <IssuerInput required value={value.issuer} onChange={(v) => onFieldChange('issuer', v)} onBlur={blur('issuer')} ref={inputRef('issuer')} error={errors.issuer} />
      <CredentialIdInput optional value={value.credentialId} onChange={(v) => onFieldChange('credentialId', v)} onBlur={blur('credentialId')} ref={inputRef('credentialId')} error={errors.credentialId} />
      <CredentialUrlInput optional value={value.credentialUrl} onChange={(v) => onFieldChange('credentialUrl', v)} onBlur={blur('credentialUrl')} ref={inputRef('credentialUrl')} error={errors.credentialUrl} />
      <CertificationDateRange
        issue={value.issueDate}
        expiry={value.expiryDate}
        noExpiry={value.noExpiry}
        onIssueChange={(v) => onFieldChange('issueDate', v)}
        onExpiryChange={(v) => onFieldChange('expiryDate', v)}
        onNoExpiryChange={(v) => onFieldChange('noExpiry', v)}
        onIssueBlur={blur('issueDate')}
        onExpiryBlur={blur('expiryDate')}
        issueError={errors.issueDate}
        expiryError={errors.expiryDate}
        issueRef={inputRef('issueDate')}
        expiryRef={inputRef('expiryDate')}
        minIssue={minIssue}
        className="sm:col-span-2"
      />
      <CertificationUpload
        value={value.document}
        onChange={(v) => onFieldChange('document', v)}
        onBlur={blur('document')}
        ref={getRef?.('document') as Ref<HTMLButtonElement> | undefined}
        error={errors.document}
        className="sm:col-span-2"
      />
    </div>
  )
}
