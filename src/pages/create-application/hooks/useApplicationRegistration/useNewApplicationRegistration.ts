import { useLocation, useNavigate } from 'react-router'
import { knownApplicationsKey, useMsalAccountLocalStorage } from '../../../../hooks/use-local-storage'
import { routes } from '../../../../router/routes'
import { radixApi, useRegisterApplicationMutation } from '../../../../store/radix-api'
import { routeWithParams } from '../../../../utils/string'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { SETUP_STEP_IDS } from '../../createApplication.const'
import { useApplicationRegistration } from './useApplicationRegistration'
import { sanitizeApplicationName } from './useApplicationRegistration.utils'

export const useNewApplicationRegistration = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [, setKnownApplicationNames] = useMsalAccountLocalStorage<string[]>(knownApplicationsKey, [])
  const [refreshApplications] = radixApi.endpoints.showApplications.useLazyQuery({})
  const [refreshCurrentApplication] = radixApi.endpoints.getApplication.useLazyQuery({})
  const [registerApplication] = useRegisterApplicationMutation()
  const registration = useApplicationRegistration()

  const createRegistration = async (values: RegistrationFormValues, acknowledgeWarnings: boolean) => {
    const response = await registerApplication({
      applicationRegistrationRequest: {
        // TODO: #1481 - Remove ts-expect-error once API typing is fixed
        // @ts-expect-error API has wrong typing for applicationRegistration field
        applicationRegistration: {
          adGroups: values.adGroups,
          adUsers: values.adUsers,
          configurationItem: values.configurationItem?.toString(),
          configBranch: values.configBranch,
          name: values.name,
          radixConfigFullName: values.radixConfigFullName,
          repository: values.repository,
        },
        acknowledgeWarnings,
      },
    }).unwrap()

    if (!response.warnings?.length) {
      const applicationName = response.applicationRegistration?.name ?? values.name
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

  const navigateToDeployKey = async (savedRegistration: RegistrationFormValues) => {
    const searchParams = new URLSearchParams(location.search)
    searchParams.set('step', SETUP_STEP_IDS.deployKey)
    await navigate(
      {
        pathname: routeWithParams(routes.createApplication, { appName: savedRegistration.name }),
        search: `?${searchParams.toString()}`,
        hash: location.hash,
      },
      { replace: true }
    )
  }

  const submitRegistration = async (): Promise<boolean> => {
    if (registration.isRegistered) {
      registration.clearRegistrationFeedback()
      try {
        await navigateToDeployKey(registration.setupRegistration)
        return true
      } catch (error) {
        registration.setRegistrationError({ cause: error })
        return false
      }
    }

    return registration.submitRegistration(
      { ...registration.draftRegistration, name: sanitizeApplicationName(registration.draftRegistration.name) },
      createRegistration,
      navigateToDeployKey
    )
  }

  return { ...registration, submitRegistration }
}
