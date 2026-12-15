import type { ApplicationRegistration, JobSummary } from '../../store/radix-api'
import { dataSorter, sortCompareDate } from '../../utils/sort-utils'
import type { RegistrationFormValues } from './components/register-application-form/registrationForm.types'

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

export const getLatestApplyConfigJob = (jobs?: ReadonlyArray<JobSummary>): JobSummary | undefined => {
  const applyConfigJobs = jobs?.filter((job) => job.pipeline === 'apply-config')
  return dataSorter(applyConfigJobs, [(left, right) => sortCompareDate(left.created, right.created, 'descending')])[0]
}
