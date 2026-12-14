import { useState } from 'react'
import { knownApplicationsKey, useMsalAccountLocalStorage } from '../../../../hooks/use-local-storage'
import {
  type ApplicationRegistrationUpsertResponse,
  radixApi,
  useModifyRegistrationDetailsMutation,
  useRegisterApplicationMutation,
} from '../../../../store/radix-api'
import { toRegistrationFormValues } from '../../CreateApplicationPage.utils'
import type { RegistrationFormValues } from '../../components/register-application-form/RegisterApplicationForm.types'
import { getRegistrationChanges, sanitizeApplicationName } from './useApplicationRegistration.utils'

const DEFAULT_REGISTRATION: RegistrationFormValues = {
  name: '',
  repository: '',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: undefined,
  adGroups: [],
  adUsers: [],
}

/**
 * Hook for managing the state and actions related to application registration.
 * It provides functionality for creating and updating application registrations,
 * tracking draft and saved registration states, handling warnings, and managing
 * submission status.
 */
export const useApplicationRegistration = (existingRegistration?: RegistrationFormValues) => {
  // Draft registration represents the current state of the form that the user is editing. It may contain unsaved changes.
  const [draftRegistration, setDraftRegistration] = useState(existingRegistration ?? DEFAULT_REGISTRATION)

  const [savedRegistration, setSavedRegistration] = useState(existingRegistration)
  const [registrationError, setRegistrationError] = useState<{ cause: unknown }>()
  const [warnings, setWarnings] = useState<string[]>([])
  const [acknowledgeWarnings, setAcknowledgeWarnings] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasUnsavedChanges =
    savedRegistration !== undefined &&
    Object.keys(getRegistrationChanges(savedRegistration, draftRegistration)).length > 0

  const [, setKnownApplicationNames] = useMsalAccountLocalStorage<string[]>(knownApplicationsKey, [])
  const [refreshApplications] = radixApi.endpoints.showApplications.useLazyQuery({})

  const [refreshCurrentApplication] = radixApi.endpoints.getApplication.useLazyQuery({})

  const [registerApplication] = useRegisterApplicationMutation()
  const [modifyRegistrationDetails] = useModifyRegistrationDetailsMutation()

  const addApplicationNameToKnownApplications = (applicationName: string) => {
    setKnownApplicationNames((knownApplicationNames) =>
      knownApplicationNames.includes(applicationName)
        ? knownApplicationNames
        : [...knownApplicationNames, applicationName].sort((firstApplicationName, secondApplicationName) =>
            firstApplicationName.localeCompare(secondApplicationName)
          )
    )
  }

  /** Called to create a new application registration */
  const createApplication = async (registration: RegistrationFormValues) => {
    const response = await registerApplication({
      applicationRegistrationRequest: {
        // TODO: #1481 - Remove ts-expect-error once API typing is fixed
        // @ts-expect-error API has wrong typing for applicationRegistration field
        applicationRegistration: {
          adGroups: registration.adGroups,
          adUsers: registration.adUsers,
          configurationItem: registration.configurationItem?.toString(),
          configBranch: registration.configBranch,
          name: registration.name,
          radixConfigFullName: registration.radixConfigFullName,
          repository: registration.repository,
        },
        acknowledgeWarnings,
      },
    }).unwrap()

    const registrationWarnings = response.warnings ?? []

    if (registrationWarnings.length === 0) {
      await refreshApplications({})
      await refreshCurrentApplication({ appName: response.applicationRegistration?.name ?? registration.name })
      addApplicationNameToKnownApplications(response.applicationRegistration?.name ?? registration.name)
    }

    return response
  }

  /** Called to update an existing application registration */
  const updateApplication = async (
    savedRegistration: RegistrationFormValues
  ): Promise<ApplicationRegistrationUpsertResponse> => {
    const applicationRegistrationPatch = getRegistrationChanges(savedRegistration, draftRegistration)
    if (Object.keys(applicationRegistrationPatch).length === 0) return {}

    const response = await modifyRegistrationDetails({
      appName: savedRegistration.name,
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch,
        acknowledgeWarnings,
      },
    }).unwrap()

    return response
  }

  /** Called to submit the application registration, either creating a new registration or updating an existing one */
  const submitRegistration = async (): Promise<false | undefined> => {
    setIsSubmitting(true)
    setRegistrationError(undefined)
    setWarnings([])
    setAcknowledgeWarnings(false)

    const registrationToSubmit = savedRegistration
      ? draftRegistration
      : { ...draftRegistration, name: sanitizeApplicationName(draftRegistration.name) }

    try {
      if (savedRegistration?.configurationItem !== undefined && registrationToSubmit.configurationItem === undefined) {
        setRegistrationError({ cause: 'Select a configuration item before saving.' })
        return false
      }

      const response = savedRegistration
        ? await updateApplication(savedRegistration)
        : await createApplication(registrationToSubmit)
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
      return undefined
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
      setRegistrationError(undefined)
      setWarnings([])
      setAcknowledgeWarnings(false)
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
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    submitRegistration,
    discardRegistrationChanges,
  }
}
