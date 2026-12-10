import { getRegistrationChanges } from '../../hooks/useApplicationRegistration/useApplicationRegistration.utils'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'

const savedRegistration: RegistrationFormValues = {
  name: 'example',
  repository: 'https://github.com/example/app',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: 123,
  adGroups: ['group-1', 'group-2'],
  adUsers: ['principal-1'],
}

describe('getRegistrationChanges', () => {
  it('omits unchanged fields', () => {
    expect(getRegistrationChanges(savedRegistration, { ...savedRegistration })).toEqual({})
  })

  it('includes changed repository and config fields', () => {
    const registration = {
      ...savedRegistration,
      repository: 'https://github.com/example/new-app',
      configBranch: 'develop',
      radixConfigFullName: 'config/radixconfig.yaml',
    }

    expect(getRegistrationChanges(savedRegistration, registration)).toEqual({
      repository: 'https://github.com/example/new-app',
      configBranch: 'develop',
      radixConfigFullName: 'config/radixconfig.yaml',
    })
  })

  it('sends a new configuration item as a string', () => {
    expect(getRegistrationChanges(savedRegistration, { ...savedRegistration, configurationItem: 456 })).toEqual({
      configurationItem: '456',
    })
  })

  it('sends an empty string when the configuration item is cleared', () => {
    expect(getRegistrationChanges(savedRegistration, { ...savedRegistration, configurationItem: undefined })).toEqual({
      configurationItem: '',
    })
  })

  it('omits administrator lists when only their order changes', () => {
    expect(
      getRegistrationChanges(savedRegistration, { ...savedRegistration, adGroups: ['group-2', 'group-1'] })
    ).toEqual({})
  })

  it('includes an empty list when all service principals are removed', () => {
    expect(getRegistrationChanges(savedRegistration, { ...savedRegistration, adUsers: [] })).toEqual({ adUsers: [] })
  })
})
