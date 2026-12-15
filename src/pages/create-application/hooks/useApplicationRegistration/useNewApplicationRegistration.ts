import { useLocation, useNavigate } from 'react-router'
import { routes } from '../../../../router/routes'
import { routeWithParams } from '../../../../utils/string'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { SETUP_STEP_IDS } from '../../createApplication.const'
import { useApplicationRegistration } from './useApplicationRegistration'
import { sanitizeApplicationName } from './useApplicationRegistration.utils'
import { useCreateRegistration } from './useRegistrationMutations'

export const useNewApplicationRegistration = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const createRegistration = useCreateRegistration()
  const registration = useApplicationRegistration()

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
