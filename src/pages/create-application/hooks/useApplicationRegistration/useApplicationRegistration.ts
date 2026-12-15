import { useState } from 'react'
import type { ApplicationRegistrationUpsertResponse } from '../../../../store/radix-api'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { toRegistrationFormValues } from '../../createApplication.utils'
import { getRegistrationChanges } from './useApplicationRegistration.utils'

const DEFAULT_REGISTRATION: RegistrationFormValues = {
  name: '',
  repository: '',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: undefined,
  adGroups: [],
  adUsers: [],
}

export const useApplicationRegistration = (existingRegistration?: RegistrationFormValues) => {
  const [draftRegistration, setDraftRegistration] = useState(existingRegistration ?? DEFAULT_REGISTRATION)
  const [savedRegistration, setSavedRegistration] = useState(existingRegistration)
  const [registrationError, setRegistrationError] = useState<{ cause: unknown }>()
  const [warnings, setWarnings] = useState<string[]>([])
  const [acknowledgeWarnings, setAcknowledgeWarnings] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasUnsavedChanges =
    savedRegistration !== undefined &&
    Object.keys(getRegistrationChanges(savedRegistration, draftRegistration)).length > 0

  const clearRegistrationFeedback = () => {
    setRegistrationError(undefined)
    setWarnings([])
    setAcknowledgeWarnings(false)
  }

  const submitRegistration = async (
    registrationToSubmit: RegistrationFormValues,
    saveRegistration: (
      registration: RegistrationFormValues,
      acknowledgeWarnings: boolean
    ) => Promise<ApplicationRegistrationUpsertResponse>,
    onSaved?: (registration: RegistrationFormValues) => Promise<void>
  ): Promise<boolean> => {
    setIsSubmitting(true)
    clearRegistrationFeedback()

    try {
      const response = await saveRegistration(registrationToSubmit, acknowledgeWarnings)
      const registrationWarnings = response.warnings ?? []
      if (registrationWarnings.length > 0) {
        setWarnings(registrationWarnings)
        return false
      }

      const savedValues = response.applicationRegistration
        ? toRegistrationFormValues(response.applicationRegistration)
        : registrationToSubmit
      setDraftRegistration(savedValues)
      setSavedRegistration(savedValues)
      await onSaved?.(savedValues)
      return true
    } catch (error) {
      setRegistrationError({ cause: error })
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const discardRegistrationChanges = () => {
    if (savedRegistration) {
      setDraftRegistration(savedRegistration)
      clearRegistrationFeedback()
    }
  }

  return {
    draftRegistration,
    setDraftRegistration,
    setupRegistration: savedRegistration ?? DEFAULT_REGISTRATION,
    isRegistered: savedRegistration !== undefined,
    hasUnsavedChanges,
    isSubmitting,
    registrationError,
    setRegistrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    clearRegistrationFeedback,
    submitRegistration,
    discardRegistrationChanges,
  }
}
