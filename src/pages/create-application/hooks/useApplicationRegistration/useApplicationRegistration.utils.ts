import { difference } from 'lodash-es'
import type { ApplicationRegistrationPatch } from '../../../../store/radix-api'
import type { RegistrationFormValues } from '../../components/register-application-form/RegisterApplicationForm.types'

const haveSameIds = (first: string[], second: string[]) =>
  first.length === second.length && difference(first, second).length === 0

export const sanitizeApplicationName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '-')

/**
 * Compares the saved registration with the data from the current registration form
 * and returns the changes as an ApplicationRegistrationPatch object.
 */
export const getRegistrationChanges = (
  savedRegistration: RegistrationFormValues,
  registration: RegistrationFormValues
): ApplicationRegistrationPatch => {
  const changes: ApplicationRegistrationPatch = {}

  if (registration.repository !== savedRegistration.repository) changes.repository = registration.repository
  if (registration.configBranch !== savedRegistration.configBranch) changes.configBranch = registration.configBranch
  if (registration.radixConfigFullName !== savedRegistration.radixConfigFullName) {
    changes.radixConfigFullName = registration.radixConfigFullName
  }
  if (registration.configurationItem !== savedRegistration.configurationItem) {
    changes.configurationItem = registration.configurationItem?.toString() ?? ''
  }
  if (!haveSameIds(registration.adGroups, savedRegistration.adGroups)) changes.adGroups = registration.adGroups
  if (!haveSameIds(registration.adUsers, savedRegistration.adUsers)) changes.adUsers = registration.adUsers

  return changes
}
