import type { Dispatch, SetStateAction } from 'react'
import type { RegistrationFormValues } from './register-application-form/registrationForm.types'

export interface RegistrationController {
  readonly draftRegistration: RegistrationFormValues
  readonly setDraftRegistration: Dispatch<SetStateAction<RegistrationFormValues>>
  readonly setupRegistration: RegistrationFormValues
  readonly isRegistered: boolean
  readonly hasUnsavedChanges: boolean
  readonly isSubmitting: boolean
  readonly registrationError?: { cause: unknown }
  readonly warnings: string[]
  readonly acknowledgeWarnings: boolean
  readonly setAcknowledgeWarnings: Dispatch<SetStateAction<boolean>>
  readonly submitRegistration: () => Promise<boolean>
  readonly discardRegistrationChanges: () => void
}
