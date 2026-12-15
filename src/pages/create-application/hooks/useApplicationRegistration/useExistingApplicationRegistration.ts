import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { useApplicationRegistration } from './useApplicationRegistration'
import { useUpdateRegistration } from './useRegistrationMutations'

export const useExistingApplicationRegistration = (existingRegistration: RegistrationFormValues) => {
  const updateRegistration = useUpdateRegistration()
  const registration = useApplicationRegistration(existingRegistration)

  const submitRegistration = async (): Promise<boolean> => {
    const { setupRegistration, draftRegistration } = registration
    if (setupRegistration.configurationItem !== undefined && draftRegistration.configurationItem === undefined) {
      registration.clearRegistrationFeedback()
      registration.setRegistrationError({ cause: 'Select a configuration item before saving.' })
      return false
    }

    return registration.submitRegistration(draftRegistration, (values, acknowledgeWarnings) =>
      updateRegistration(setupRegistration, values, acknowledgeWarnings)
    )
  }

  return { ...registration, submitRegistration }
}
