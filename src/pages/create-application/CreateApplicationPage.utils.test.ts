import type { ApplicationRegistration } from '../../store/radix-api'
import { toRegistrationFormValues } from './createApplicationPage.utils'

const registration: ApplicationRegistration = {
  adGroups: [],
  adUsers: [],
  appId: '',
  configBranch: 'main',
  creator: '',
  name: 'example',
  owner: '',
  readerAdGroups: [],
  readerAdUsers: [],
  repository: '',
}

describe('toRegistrationFormValues', () => {
  it.each([undefined, ''])('uses undefined when the configuration item is %s', (configurationItem) => {
    expect(toRegistrationFormValues({ ...registration, configurationItem }).configurationItem).toBeUndefined()
  })

  it('converts an existing configuration item to a number', () => {
    expect(toRegistrationFormValues({ ...registration, configurationItem: '123' }).configurationItem).toBe(123)
  })

  it.each([null, undefined])('uses an empty group list when adGroups is %s', (adGroups) => {
    expect(toRegistrationFormValues({ ...registration, adGroups }).adGroups).toEqual([])
  })

  it.each([null, undefined])('uses an empty service principal list when adUsers is %s', (adUsers) => {
    expect(toRegistrationFormValues({ ...registration, adUsers }).adUsers).toEqual([])
  })

  it('preserves existing group IDs', () => {
    expect(toRegistrationFormValues({ ...registration, adGroups: ['group-id'] }).adGroups).toEqual(['group-id'])
  })

  it('preserves existing service principal IDs', () => {
    expect(toRegistrationFormValues({ ...registration, adUsers: ['service-principal-id'] }).adUsers).toEqual([
      'service-principal-id',
    ])
  })
})
