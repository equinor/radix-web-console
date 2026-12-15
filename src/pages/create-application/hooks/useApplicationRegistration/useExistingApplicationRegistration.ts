import { radixApi, useModifyRegistrationDetailsMutation } from '../../../../store/radix-api'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { useApplicationRegistration } from './useApplicationRegistration'
import { getRegistrationChanges } from './useApplicationRegistration.utils'

export const useExistingApplicationRegistration = (existingRegistration: RegistrationFormValues) => {
  const [modifyRegistrationDetails] = useModifyRegistrationDetailsMutation()
  const [refreshApplication] = radixApi.endpoints.getApplication.useLazyQuery({})
  const registration = useApplicationRegistration(existingRegistration)

  const submitRegistration = async (): Promise<boolean> => {
    const { setupRegistration, draftRegistration } = registration
    if (setupRegistration.configurationItem !== undefined && draftRegistration.configurationItem === undefined) {
      registration.clearRegistrationFeedback()
      registration.setRegistrationError({ cause: 'Select a configuration item before saving.' })
      return false
    }

    return registration.submitRegistration(draftRegistration, async (values, acknowledgeWarnings) => {
      const applicationRegistrationPatch = getRegistrationChanges(setupRegistration, values)
      if (Object.keys(applicationRegistrationPatch).length === 0) return {}

      const response = await modifyRegistrationDetails({
        appName: setupRegistration.name,
        applicationRegistrationPatchRequest: { applicationRegistrationPatch, acknowledgeWarnings },
      }).unwrap()

      // The store has no tag invalidation, so refresh the cached application with the saved registration
      if (!response.warnings?.length) await refreshApplication({ appName: setupRegistration.name })
      return response
    })
  }

  return { ...registration, submitRegistration }
}
