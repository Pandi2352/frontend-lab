import { Controller, useFormContext, useFormState, useWatch } from 'react-hook-form'
import { HiAcademicCap, HiBriefcase, HiIdentification, HiTrophy } from 'react-icons/hi2'
import { FormSection } from '@/components/form/form-section'
import { ConditionalField } from '@/components/form/conditional-field'
import { SingleFileUpload } from '@/components/form/single-file-upload'
import { MultipleFileUpload } from '@/components/form/multiple-file-upload'
import { FileUploadZone } from '@/components/form/file-upload-zone'
import { FileUpload } from '@/components/form/file-upload'
import { FileUploadButton } from '@/components/form/file-upload-button'
import { FileInput } from '@/components/form/file-input'
import { DragDropUpload } from '@/components/form/drag-drop-upload'
import { FilePicker } from '@/components/form/file-picker'
import { AvatarUpload } from '@/components/form/avatar-upload'
import { ExperienceCertificateUpload } from '@/components/form/experience-certificate-upload'
import { OfferLetterUpload } from '@/components/form/offer-letter-upload'
import { RelievingLetterUpload } from '@/components/form/relieving-letter-upload'
import { GovernmentIdTypeSelect } from '@/components/form/government-id-type-select'
import { Alert } from '@/components/ui/alert'
import { ProgressBar } from '@/components/ui/progress-bar'
import { uploadsReady, type UploadItem } from '@/lib/files'
import type { FieldName, MultiStepFormValues } from '../../formTypes'
import { hasJob, isWorking } from '../../data/work'

const MB = 1024 * 1024
const documentTypes = ['.pdf', '.doc', '.docx']
const certificateTypes = ['.pdf', '.jpg', '.jpeg', '.png']
const imageTypes = ['.jpg', '.jpeg', '.png', '.webp']

/** Education levels in order, to show only the certificates that apply. */
const levelRank: Record<string, number> = { secondary: 1, 'higher-secondary': 2, diploma: 3, bachelor: 4, master: 5, doctorate: 6 }

const sections: Record<string, FieldName[]> = {
  career: ['resume', 'coverLetter', 'portfolioDocuments', 'careerSummary', 'experienceCertificate', 'offerLetter', 'relievingLetter', 'salarySlips'],
  education: ['class10Certificate', 'class12Certificate', 'diplomaCertificate', 'degreeCertificate', 'pgCertificate', 'markSheets', 'transcripts'],
  professional: ['technicalCertificates', 'professionalCertificates', 'trainingCertificates', 'internshipCertificates', 'achievementCertificates'],
  identity: ['profilePhoto', 'governmentIdType', 'governmentIdDocument', 'addressProof', 'otherDocuments'],
}

/** One uploaded-right-away file: optional, but it must finish uploading. */
const singleReady = (item: UploadItem | null) => !item || uploadsReady([item])

export function DocumentsStep() {
  const { control, getValues, setValue, clearErrors } = useFormContext<MultiStepFormValues>()
  const { errors } = useFormState({ control })
  const v = useWatch({ control })

  const status = v.employmentStatus ?? ''
  const level = levelRank[v.educationLevel ?? ''] ?? 6 // unknown: show all
  const errorCount = (names: FieldName[]) => names.filter((name) => errors[name]).length

  // Simple progress: how many of the shown document fields have something.
  const shown = Object.values(sections).flat()
  const filled = shown.filter((name) => {
    const value = v[name as keyof typeof v]
    return Array.isArray(value) ? value.length > 0 : Boolean(value)
  }).length

  return (
    <div className="flex flex-col gap-5 sm:col-span-2">
      <ProgressBar value={filled} max={shown.length} label="Documents added" showValue valueText={(n, max) => `${n} of ${max}`} size="sm" />

      {/* A. Resume & career */}
      <FormSection title="Resume & career documents" description="Uploaded as soon as you add them" icon={<HiBriefcase />} errorCount={errorCount(sections.career)}>
        <Controller
          name="resume"
          control={control}
          rules={{ validate: (item) => (item ? uploadsReady([item]) : 'Upload your resume') }}
          render={({ field, fieldState }) => (
            <SingleFileUpload
              label="Resume / CV"
              required
              accept={documentTypes}
              maxSize={5 * MB}
              minSize={1024}
              dropzoneText={
                <>
                  <span className="font-medium text-blue-700">Upload your resume</span> or drag it here
                </>
              }
              helperText='Tip: a file name with "fail" fails on purpose (try Retry), "slow" times out'
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              className="sm:col-span-2"
            />
          )}
        />
        <Controller
          name="coverLetter"
          control={control}
          render={({ field, fieldState }) => (
            <FileUploadButton label="Cover letter" optional buttonText="Attach cover letter" accept={documentTypes} maxSize={2 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )}
        />
        <Controller
          name="careerSummary"
          control={control}
          render={({ field, fieldState }) => (
            <FileInput label="Career summary" optional accept={documentTypes} maxSize={2 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )}
        />
        <Controller
          name="portfolioDocuments"
          control={control}
          render={({ field, fieldState }) => (
            <FileUpload
              label="Portfolio documents"
              optional
              multiple
              maxFiles={5}
              accept={['.pdf', ...imageTypes]}
              maxSize={20 * MB}
              compressImages
              helperText="Case studies or screenshots. Images are compressed before upload."
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              className="sm:col-span-2"
            />
          )}
        />
        {hasJob(status) && (
          <>
            <Controller
              name="experienceCertificate"
              control={control}
              render={({ field }) => <ExperienceCertificateUpload label="Previous experience letter" optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />}
            />
            {isWorking(status) ? (
              <Controller name="offerLetter" control={control} render={({ field }) => <OfferLetterUpload optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
            ) : (
              <Controller name="relievingLetter" control={control} render={({ field }) => <RelievingLetterUpload optional value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />
            )}
            <Controller
              name="salarySlips"
              control={control}
              rules={{ validate: uploadsReady }}
              render={({ field, fieldState }) => (
                <MultipleFileUpload
                  label="Salary slips"
                  optional
                  helperText="Last 3 months"
                  accept={['.pdf']}
                  maxFiles={3}
                  maxSize={2 * MB}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  className="sm:col-span-2"
                />
              )}
            />
          </>
        )}
      </FormSection>

      {/* B. Education */}
      <FormSection title="Educational documents" description="Based on your education on step 4" icon={<HiAcademicCap />} optional errorCount={errorCount(sections.education)}>
        <Controller
          name="class10Certificate"
          control={control}
          rules={{ validate: singleReady }}
          render={({ field, fieldState }) => (
            <SingleFileUpload label="10th certificate" optional accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )}
        />
        {level >= 2 && (
          <Controller
            name="class12Certificate"
            control={control}
            rules={{ validate: singleReady }}
            render={({ field, fieldState }) => (
              <SingleFileUpload label="12th certificate" optional accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )}
          />
        )}
        {(level === 3 || v.courseType === 'lateral-entry') && (
          <Controller
            name="diplomaCertificate"
            control={control}
            rules={{ validate: singleReady }}
            render={({ field, fieldState }) => (
              <SingleFileUpload label="Diploma certificate" optional accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )}
          />
        )}
        {level >= 4 && (
          <Controller
            name="degreeCertificate"
            control={control}
            rules={{ validate: singleReady }}
            render={({ field, fieldState }) => (
              <SingleFileUpload label="Degree certificate" optional helperText="Provisional certificate is fine" accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )}
          />
        )}
        {level >= 5 && (
          <Controller
            name="pgCertificate"
            control={control}
            rules={{ validate: singleReady }}
            render={({ field, fieldState }) => (
              <SingleFileUpload label="Postgraduate certificate" optional accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
            )}
          />
        )}
        <Controller
          name="markSheets"
          control={control}
          rules={{ validate: uploadsReady }}
          render={({ field, fieldState }) => (
            <MultipleFileUpload
              label="Mark sheets"
              optional
              helperText="All semesters / years. Images are compressed."
              accept={certificateTypes}
              maxFiles={12}
              maxSize={5 * MB}
              maxTotalSize={40 * MB}
              compressImages
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              className="sm:col-span-2"
            />
          )}
        />
        <Controller
          name="transcripts"
          control={control}
          render={({ field, fieldState }) => (
            <DragDropUpload label="Educational transcripts" optional helperText="Put them in order: oldest first" accept={['.pdf']} maxFiles={3} maxSize={10 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
          )}
        />
      </FormSection>

      {/* C. Professional */}
      <FormSection title="Professional documents" description="Certificates from courses, training and work" icon={<HiTrophy />} optional errorCount={errorCount(sections.professional)}>
        {(
          [
            ['technicalCertificates', 'Technical certifications', 'AWS, Azure, Oracle, …'],
            ['professionalCertificates', 'Professional certifications', 'PMP, Scrum, CFA, …'],
            ['internshipCertificates', 'Internship certificates', undefined],
            ['achievementCertificates', 'Achievement certificates', 'Awards, hackathons, recognitions'],
          ] as const
        ).map(([name, label, help]) => (
          <Controller
            key={name}
            name={name}
            control={control}
            rules={{ validate: uploadsReady }}
            render={({ field, fieldState }) => (
              <MultipleFileUpload label={label} optional helperText={help} accept={certificateTypes} maxFiles={5} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
            )}
          />
        ))}
        <Controller
          name="trainingCertificates"
          control={control}
          rules={{ validate: uploadsReady }}
          render={({ field, fieldState }) => (
            <FileUploadZone label="Training certificates" optional accept={certificateTypes} maxFiles={8} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
          )}
        />
      </FormSection>

      {/* D. Identity */}
      <FormSection title="Identity documents" description="Only when the employer asks for them" icon={<HiIdentification />} optional errorCount={errorCount(sections.identity)}>
        <Alert tone="info" title="Your ID is sensitive" className="sm:col-span-2">
          Upload it only if this application asks for it. In a real app these files are stored encrypted, scanned for viruses, and only the hiring team can open them through short-lived links.
        </Alert>
        <Controller
          name="profilePhoto"
          control={control}
          render={({ field, fieldState }) => (
            <AvatarUpload
              label="Profile photo"
              displayName={`${getValues('firstName')} ${getValues('lastName')}`.trim()}
              helperText="JPG, PNG or WEBP up to 2 MB"
              accept=".jpg,.jpeg,.png,.webp"
              maxSize={2 * MB}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              className="sm:col-span-2"
            />
          )}
        />
        <Controller
          name="governmentIdType"
          control={control}
          rules={{ validate: (type) => !getValues('governmentIdDocument').length || Boolean(type) || 'Select which ID you uploaded' }}
          render={({ field, fieldState }) => (
            <GovernmentIdTypeSelect optional value={field.value || null} onChange={(x) => field.onChange(x ?? '')} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
          )}
        />
        <ConditionalField
          when={Boolean(v.governmentIdType)}
          onHide={() => {
            setValue('governmentIdDocument', [])
            clearErrors('governmentIdDocument')
          }}
          className="sm:col-span-2 sm:grid-cols-1"
        >
          <Controller
            name="governmentIdDocument"
            control={control}
            rules={{ validate: (files) => !getValues('governmentIdType') || files.length > 0 || 'Add your ID document' }}
            render={({ field, fieldState }) => (
              <FilePicker
                label="Government ID document"
                required
                helperText={v.governmentIdType === 'aadhaar' ? 'Use a masked Aadhaar (only the last 4 digits visible). Front and back.' : 'Front and back, clearly readable'}
                accept={['.pdf', ...imageTypes]}
                maxFiles={2}
                maxSize={5 * MB}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />
        </ConditionalField>
        <Controller
          name="addressProof"
          control={control}
          rules={{ validate: singleReady }}
          render={({ field, fieldState }) => (
            <SingleFileUpload label="Address proof" optional helperText="Utility bill, rent agreement or bank statement (last 3 months)" accept={certificateTypes} maxSize={5 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
          )}
        />
        <Controller
          name="otherDocuments"
          control={control}
          rules={{ validate: uploadsReady }}
          render={({ field, fieldState }) => (
            <FileUploadZone label="Other supporting documents" optional accept={['.pdf', '.doc', '.docx', ...imageTypes]} maxFiles={5} maxSize={10 * MB} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} className="sm:col-span-2" />
          )}
        />
      </FormSection>
    </div>
  )
}
