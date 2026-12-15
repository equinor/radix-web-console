import { knownApplicationsKey, useMsalAccountLocalStorage } from '../../../../hooks/use-local-storage'
import {
  type ApplicationRegistrationUpsertResponse,
  radixApi,
  useModifyRegistrationDetailsMutation,
  useRegisterApplicationMutation,
} from '../../../../store/radix-api'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { getRegistrationChanges } from './useApplicationRegistration.utils'

export const useCreateRegistration = () => {
  const [, setKnownApplicationNames] = useMsalAccountLocalStorage<string[]>(knownApplicationsKey, [])
  const [refreshApplications] = radixApi.endpoints.showApplications.useLazyQuery({})
  const [refreshCurrentApplication] = radixApi.endpoints.getApplication.useLazyQuery({})
  const [registerApplication] = useRegisterApplicationMutation()

  const createRegistration = async (registration: RegistrationFormValues, acknowledgeWarnings: boolean) => {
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

    if (!response.warnings?.length) {
      const applicationName = response.applicationRegistration?.name ?? registration.name
      await refreshApplications({})
      await refreshCurrentApplication({ appName: applicationName })
      setKnownApplicationNames((knownApplicationNames) =>
        knownApplicationNames.includes(applicationName)
          ? knownApplicationNames
          : [...knownApplicationNames, applicationName].sort((firstApplicationName, secondApplicationName) =>
              firstApplicationName.localeCompare(secondApplicationName)
            )
      )
    }

    return response
  }

  return createRegistration
}

export const useUpdateRegistration = () => {
  const [modifyRegistrationDetails] = useModifyRegistrationDetailsMutation()

  const updateRegistration = async (
    savedRegistration: RegistrationFormValues,
    draftRegistration: RegistrationFormValues,
    acknowledgeWarnings: boolean
  ): Promise<ApplicationRegistrationUpsertResponse> => {
    const applicationRegistrationPatch = getRegistrationChanges(savedRegistration, draftRegistration)
    if (Object.keys(applicationRegistrationPatch).length === 0) return {}

    return modifyRegistrationDetails({
      appName: savedRegistration.name,
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch,
        acknowledgeWarnings,
      },
    }).unwrap()
  }

  return updateRegistration
}
