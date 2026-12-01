import type { ApplicationRegistration } from '../../store/radix-api'
import type { RegistrationFormValues } from './components/register-application-form/RegisterApplicationForm.types'

type ExistingApplicationRegistration = Omit<ApplicationRegistration, 'adGroups' | 'adUsers'> & {
  adGroups?: string[] | null
  adUsers?: string[] | null
}

export const toRegistrationFormValues = (registration: ExistingApplicationRegistration): RegistrationFormValues => ({
  name: registration.name,
  repository: registration.repository,
  configBranch: registration.configBranch,
  radixConfigFullName: registration.radixConfigFullName ?? 'radixconfig.yaml',
  configurationItem: registration.configurationItem ? Number(registration.configurationItem) : undefined,
  adGroups: registration.adGroups ?? [],
  adUsers: registration.adUsers ?? [],
})
