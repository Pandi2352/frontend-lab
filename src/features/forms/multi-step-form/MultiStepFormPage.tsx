import { Suspense, lazy, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { HiArrowDownTray, HiArrowLeft, HiArrowPath, HiArrowRight, HiCheck, HiCheckCircle } from 'react-icons/hi2'
import { Button } from '@/components/ui/button'
import { defaultValues, type FieldName, type MultiStepFormValues } from './formTypes'
import { steps, totalFields, type StepId } from './steps'
import { Stepper } from './components/Stepper'
import { PersonalStep } from './components/steps/PersonalStep'
import { Spinner } from '@/components/ui/spinner'
import { CopyButton } from '@/components/ui/copy-button'
import { downloadFile, type UploadItem } from '@/lib/files'
import { scrollbarThin } from '@/lib/styles'
import { cn } from '@/lib/cn'
import { formToJson } from './toJson'

// Later steps load when they are reached (the Work step brings the rich text editor, which is big).
const ContactStep = lazy(() => import('./components/steps/ContactStep').then((m) => ({ default: m.ContactStep })))
const AddressStep = lazy(() => import('./components/steps/AddressStep').then((m) => ({ default: m.AddressStep })))
const EducationStep = lazy(() => import('./components/steps/EducationStep').then((m) => ({ default: m.EducationStep })))
const EmploymentStep = lazy(() => import('./components/steps/EmploymentStep').then((m) => ({ default: m.EmploymentStep })))
const SkillsStep = lazy(() => import('./components/steps/SkillsStep').then((m) => ({ default: m.SkillsStep })))
const PreferencesStep = lazy(() => import('./components/steps/PreferencesStep').then((m) => ({ default: m.PreferencesStep })))
const AccountStep = lazy(() => import('./components/steps/AccountStep').then((m) => ({ default: m.AccountStep })))
const DocumentsStep = lazy(() => import('./components/steps/DocumentsStep').then((m) => ({ default: m.DocumentsStep })))

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Fields that upload right away: Submit waits for them.
const uploadFields = [
  'resume', 'salarySlips', 'class10Certificate', 'class12Certificate', 'diplomaCertificate', 'degreeCertificate', 'pgCertificate', 'markSheets',
  'technicalCertificates', 'professionalCertificates', 'trainingCertificates', 'internshipCertificates', 'achievementCertificates', 'addressProof', 'otherDocuments',
] as const satisfies FieldName[]

export function MultiStepFormPage() {
  const form = useForm<MultiStepFormValues>({
    defaultValues,
    // First check when leaving a field. After that the field is checked on every key press,
    // so errors appear and disappear live (type "ar" = ok, delete one = error again).
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })
  const {
    handleSubmit,
    trigger,
    reset,
    subscribe,
    getFieldState,
    formState: { isSubmitting, isSubmitSuccessful },
  } = form

  // Next can show errors on fields that were never left (not "touched").
  // Re-check those live too, so typing fixes or updates the message right away.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ name, type }) => {
          const field = name as FieldName | undefined
          if (type === 'change' && field && getFieldState(field).invalid) void trigger(field)
        },
      }),
    [subscribe, getFieldState, trigger],
  )

  const [current, setCurrent] = useState(0)
  const [submittedJson, setSubmittedJson] = useState<string | null>(null)
  const uploadValues = useWatch({ control: form.control, name: uploadFields })
  const uploading = (uploadValues as (UploadItem | UploadItem[] | null)[])
    .flatMap((value) => (Array.isArray(value) ? value : value ? [value] : []))
    .some((item) => item.status === 'queued' || item.status === 'uploading' || item.status === 'scanning')
  const step = steps[current]
  const isLast = current === steps.length - 1

  // Move focus to the step title when the step changes, so screen readers announce it.
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [current])

  const next = async () => {
    // Only this step's fields are checked. The first invalid field gets focus.
    const valid = await trigger(step.fields, { shouldFocus: true })
    if (valid) setCurrent((c) => Math.min(c + 1, steps.length - 1))
  }

  const back = () => setCurrent((c) => Math.max(c - 1, 0))

  const onSubmit = async (values: MultiStepFormValues) => {
    await wait(1500) // fake API call
    setSubmittedJson(formToJson(values))
  }

  // Enter inside a field goes to the next step instead of submitting early.
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLast) void handleSubmit(onSubmit)(event)
    else void next()
  }

  const startOver = () => {
    reset(defaultValues)
    setSubmittedJson(null)
    setCurrent(0)
  }

  const stepContent: Record<StepId, ReactNode> = {
    personal: <PersonalStep />,
    contact: <ContactStep />,
    address: <AddressStep />,
    education: <EducationStep />,
    employment: <EmploymentStep />,
    skills: <SkillsStep />,
    preferences: <PreferencesStep />,
    account: <AccountStep />,
    documents: <DocumentsStep />,
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Multi-step Form</h1>
        <p className="text-sm text-slate-500">
          {totalFields} fields · {steps.length} steps
        </p>
      </header>

      {isSubmitSuccessful && submittedJson ? (
        <section aria-labelledby="result-title" className="flex max-w-5xl flex-col gap-4">
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <HiCheckCircle aria-hidden="true" className="size-6 shrink-0 text-green-600" />
            <div className="min-w-0 flex-1">
              <h2 id="result-title" className="font-semibold text-green-900">
                Application submitted
              </h2>
              <p className="text-sm text-green-800">This is the data sent to the server, as JSON. Uploaded files are sent as their stored URL.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={submittedJson} label="Copy JSON" variant="outline" size="md" />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<HiArrowDownTray />}
              onClick={() => void downloadFile(new Blob([submittedJson], { type: 'application/json' }), 'application.json')}
            >
              Download JSON
            </Button>
            <Button variant="ghost" size="sm" leftIcon={<HiArrowPath />} onClick={startOver} className="ml-auto">
              Start over
            </Button>
          </div>
          <pre
            tabIndex={0}
            aria-label="Submitted data as JSON"
            className={cn('max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100', scrollbarThin)}
          >
            {submittedJson}
          </pre>
        </section>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-10">
          <aside className="lg:sticky lg:top-0">
            <Stepper steps={steps} current={current} onStepClick={setCurrent} orientation="vertical" className="hidden lg:block" />
            <Stepper steps={steps} current={current} onStepClick={setCurrent} orientation="compact" className="lg:hidden" />
          </aside>

          <FormProvider {...form}>
            <form onSubmit={handleFormSubmit} noValidate className="w-full max-w-4xl rounded-xl border border-slate-200">
              <div className="p-6">
                <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold text-slate-900 outline-none">
                  {step.title}
                </h2>
                <p className="text-sm text-slate-500">{step.description}</p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Suspense
                    fallback={
                      <div className="flex items-center gap-2 py-8 text-sm text-slate-500 sm:col-span-2">
                        <Spinner className="size-4" label="Loading step" /> Loading…
                      </div>
                    }
                  >
                    {stepContent[step.id]}
                  </Suspense>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
                <Button variant="outline" leftIcon={<HiArrowLeft />} onClick={back} disabled={current === 0 || isSubmitting}>
                  Back
                </Button>

                <span className="text-sm text-slate-500">
                  Step {current + 1} of {steps.length}
                </span>

                {isLast ? (
                  <Button type="submit" leftIcon={<HiCheck />} loading={isSubmitting || uploading} loadingText={uploading ? 'Uploading files…' : 'Submitting...'}>
                    Submit
                  </Button>
                ) : (
                  <Button type="submit" rightIcon={<HiArrowRight />}>
                    Next
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        </div>
      )}
    </div>
  )
}
