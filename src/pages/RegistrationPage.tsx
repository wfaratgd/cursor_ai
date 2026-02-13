import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components'

const STEPS = [
  { id: 1, label: 'Account', title: 'Create your account' },
  { id: 2, label: 'Profile', title: 'Your details' },
  { id: 3, label: 'Review', title: 'Review & submit' },
]

interface FormData {
  email: string
  password: string
  confirmPassword: string
  firstName: string
  lastName: string
  phone: string
}

interface FieldErrors {
  email?: string
  password?: string
  confirmPassword?: string
  firstName?: string
  lastName?: string
  phone?: string
}

function validateStep1(data: FormData): FieldErrors {
  const errors: FieldErrors = {}
  if (!data.email.trim()) errors.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address'
  }
  if (!data.password) errors.password = 'Password is required'
  else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
  }
  if (!data.confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
  }
  return errors
}

function validateStep2(data: FormData): FieldErrors {
  const errors: FieldErrors = {}
  if (!data.firstName.trim()) errors.firstName = 'First name is required'
  if (!data.lastName.trim()) errors.lastName = 'Last name is required'
  if (data.phone && !/^\d{10}$|^\d{3}-\d{3}-\d{4}$/.test(data.phone.replace(/\D/g, ''))) {
    errors.phone = 'Enter a valid 10-digit phone number'
  }
  return errors
}

export function RegistrationPage() {
  const [searchParams] = useSearchParams()
  const simulateError = searchParams.get('simulateError') === '1'

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    setSubmitError(null)
  }

  const handleNext = () => {
    const stepErrors = step === 1 ? validateStep1(formData) : validateStep2(formData)
    const hasErrors = Object.keys(stepErrors).length > 0
    setErrors(stepErrors)

    if (hasErrors) return
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1))
    setErrors({})
    setSubmitError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const step1Errors = validateStep1(formData)
    const step2Errors = validateStep2(formData)
    const allErrors = { ...step1Errors, ...step2Errors }
    const hasErrors = Object.keys(allErrors).length > 0
    setErrors(allErrors)

    if (hasErrors) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (simulateError) reject(new Error('Registration failed. Please try again.'))
          else resolve(true)
        }, 300)
      })
      setIsSuccess(true)
    } catch {
      setSubmitError('Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="py-12 px-4" data-testid="registration-success">
        <div className="mx-auto max-w-md text-center">
          <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 w-16 h-16 flex items-center justify-center mx-auto mb-4" aria-hidden>
            <svg className="w-8 h-8 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Registration complete!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Welcome, {formData.firstName}! Your account has been created.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="py-12 px-4" data-testid="registration-form">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
          Create an account
        </h1>

        {/* Step indicator */}
        <nav aria-label="Registration progress" className="mb-8">
          <ol className="flex items-center gap-2" role="list">
            {STEPS.map((s, i) => (
              <li
                key={s.id}
                className={`flex items-center text-sm font-medium ${
                  step >= s.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                <span className="flex size-8 items-center justify-center rounded-full border-2 border-current">
                  {s.id}
                </span>
                {i < STEPS.length - 1 && (
                  <span className="mx-2 w-8 border-t border-current" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </nav>

        <form onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div
              role="alert"
              data-testid="submit-error"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20 p-4"
            >
              <p className="text-sm font-medium text-red-800 dark:text-red-400">{submitError}</p>
            </div>
          )}

          {/* Step 1: Account */}
          {step === 1 && (
            <div data-testid="step-1" className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {STEPS[0].title}
              </h2>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  data-testid="field-email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.email
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="email"
                />
                {errors.email && (
                  <p id="email-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-email">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  data-testid="field-password"
                  value={formData.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.password
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="new-password"
                />
                {errors.password && (
                  <p id="password-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-password">
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  data-testid="field-confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.confirmPassword
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="new-password"
                />
                {errors.confirmPassword && (
                  <p id="confirmPassword-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-confirmPassword">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Profile */}
          {step === 2 && (
            <div data-testid="step-2" className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {STEPS[1].title}
              </h2>

              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  data-testid="field-firstName"
                  value={formData.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  aria-invalid={!!errors.firstName}
                  aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.firstName
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="given-name"
                />
                {errors.firstName && (
                  <p id="firstName-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-firstName">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Last name
                </label>
                <input
                  id="lastName"
                  type="text"
                  data-testid="field-lastName"
                  value={formData.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  aria-invalid={!!errors.lastName}
                  aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.lastName
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="family-name"
                />
                {errors.lastName && (
                  <p id="lastName-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-lastName">
                    {errors.lastName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  type="tel"
                  data-testid="field-phone"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  placeholder="555-123-4567"
                  className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 ${
                    errors.phone
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  autoComplete="tel"
                />
                {errors.phone && (
                  <p id="phone-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400" data-testid="error-phone">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div data-testid="step-3">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {STEPS[2].title}
              </h2>
              <dl className="space-y-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{formData.email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Name</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">
                    {formData.firstName} {formData.lastName}
                  </dd>
                </div>
                {formData.phone && (
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Phone</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">{formData.phone}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex gap-3">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={handleBack}
                data-testid="btn-back"
              >
                Back
              </Button>
            ) : (
              <div />
            )}
            <div className="flex-1" />
            {step < 3 ? (
              <Button type="button" variant="primary" onClick={handleNext} data-testid="btn-next">
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                data-testid="btn-submit"
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
