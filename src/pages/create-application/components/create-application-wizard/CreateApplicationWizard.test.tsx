import { render, screen } from '@testing-library/react'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { CreateApplicationWizard } from './CreateApplicationWizard'

vi.mock('../../hooks/useApplicationRegistration/useApplicationRegistration', () => ({
  useApplicationRegistration: (existingRegistration?: RegistrationFormValues) => ({
    draftRegistration: existingRegistration ?? {},
    setupRegistration: existingRegistration ?? { name: '' },
    isRegistered: Boolean(existingRegistration),
    warnings: [],
  }),
}))
vi.mock('../../hooks/useApplyConfigJob', () => ({
  useApplyConfigJob: () => ({ status: 'not-started' }),
}))
vi.mock('../../hooks/useDeployKeyAndSecret', () => ({
  useDeployKeyAndSecret: () => ({}),
}))
vi.mock('../wizard/Wizard', () => ({
  Wizard: ({ initialStep }: { initialStep: number }) => <div>Initial step: {initialStep}</div>,
}))

const existingRegistration: RegistrationFormValues = {
  name: 'example',
  repository: 'https://github.com/example/app',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: undefined,
  adGroups: [],
  adUsers: [],
}

describe('CreateApplicationWizard', () => {
  it('starts at registration for a new application and apply config for an existing one', () => {
    const { rerender } = render(<CreateApplicationWizard />)
    expect(screen.getByText('Initial step: 0')).toBeTruthy()

    rerender(<CreateApplicationWizard existingRegistration={existingRegistration} />)
    expect(screen.getByText('Initial step: 3')).toBeTruthy()
  })
})
