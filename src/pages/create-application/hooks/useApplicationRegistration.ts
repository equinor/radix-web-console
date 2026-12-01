import { useState } from 'react'
import { useModifyRegistrationDetailsMutation, useRegisterApplicationMutation } from '../../../store/radix-api'
import { getRegistrationChanges } from '../components/create-application-wizard/CreateApplicationWizard.utils'
import type { RegistrationFormValues } from '../components/register-application-form/RegisterApplicationForm.types'

export const useApplicationRegistration = (
  initialRegistration: RegistrationFormValues,
  initiallyRegistered: boolean
) => {
  // Draft registration represents the current state of the form that the user is editing. It may contain unsaved changes.
  const [draftRegistration, setDraftRegistration] = useState(initialRegistration)

  const [savedRegistration, setSavedRegistration] = useState<RegistrationFormValues | undefined>(
    initiallyRegistered ? initialRegistration : undefined
  )
  const [registrationError, setRegistrationError] = useState<{ cause: unknown }>()
  const [warnings, setWarnings] = useState<string[]>([])
  const [acknowledgeWarnings, setAcknowledgeWarnings] = useState(false)

  const [createApp] = useRegisterApplicationMutation()
  const [modifyRegistration] = useModifyRegistrationDetailsMutation()

  /** Called to create a new application registration */
  const createApplication = async () => {
    const response = await createApp({
      applicationRegistrationRequest: {
        applicationRegistration: {
          adGroups: draftRegistration.adGroups,
          adUsers: draftRegistration.adUsers,
          configurationItem: draftRegistration.configurationItem?.toString(),
          configBranch: draftRegistration.configBranch,
          name: draftRegistration.name,
          radixConfigFullName: draftRegistration.radixConfigFullName,
          repository: draftRegistration.repository,
          // TODO: Fix these
          //   appId: '',
          //   creator: '',
          //   owner: '',
          //   readerAdGroups: [],
          //   readerAdUsers: [],
        },
        acknowledgeWarnings,
      },
    }).unwrap()

    return response.warnings ?? []
  }

  /** Called to update an existing application registration */
  const updateApplication = async (savedRegistration: RegistrationFormValues) => {
    const applicationRegistrationPatch = getRegistrationChanges(savedRegistration, draftRegistration)
    if (Object.keys(applicationRegistrationPatch).length === 0) return []

    const response = await modifyRegistration({
      appName: savedRegistration.name,
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch,
        acknowledgeWarnings,
      },
    }).unwrap()

    return response.warnings ?? []
  }

  /** Called to submit the application registration, either creating a new registration or updating an existing one */
  const submitRegistration = async (): Promise<false | undefined> => {
    setRegistrationError(undefined)
    setWarnings([])
    setAcknowledgeWarnings(false)

    try {
      const responseWarnings = savedRegistration ? await updateApplication(savedRegistration) : await createApplication()
      if (responseWarnings.length > 0) {
        setWarnings(responseWarnings)
        return false
      }
      setSavedRegistration(draftRegistration)
      return undefined
    } catch (error) {
      setRegistrationError({ cause: error })
      return false
    }
  }

  return {
    draftRegistration,
    setDraftRegistration,
    savedAppName: savedRegistration?.name ?? initialRegistration.name,
    isRegistered: savedRegistration !== undefined,
    registrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    submitRegistration,
  }
}
