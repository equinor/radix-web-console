import { render, screen } from '@testing-library/react'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { CreateApplicationWizard } from './CreateApplicationWizard'

const { getApplicationState, getApplication, getApplyConfigJob, wizardProps } = vi.hoisted(() => ({
  getApplicationState: vi.fn(),
  getApplication: vi.fn(),
  getApplyConfigJob: vi.fn(),
  wizardProps: vi.fn(),
}))

vi.mock('../../../../store/radix-api', () => ({
  radixApi: { endpoints: { getApplication: { useQueryState: getApplicationState, useQuery: getApplication } } },
}))
vi.mock('../../hooks/useApplicationRegistration/useApplicationRegistration', () => ({
  useApplicationRegistration: (existingRegistration?: RegistrationFormValues) => ({
    draftRegistration: existingRegistration ?? {},
    setupRegistration: existingRegistration ?? { name: '' },
    isRegistered: Boolean(existingRegistration),
    warnings: [],
  }),
}))
vi.mock('../../hooks/useApplyConfigJob', () => ({
  useApplyConfigJob: getApplyConfigJob,
}))
vi.mock('../../hooks/useDeployKeyAndSecret', () => ({
  useDeployKeyAndSecret: () => ({}),
}))
vi.mock('../wizard/Wizard', () => ({
  Wizard: (props: { initialStep: number }) => {
    wizardProps(props)
    return <div>Initial step: {props.initialStep}</div>
  },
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
  beforeEach(() => {
    getApplicationState.mockReturnValue({})
    getApplication.mockReturnValue({})
    getApplyConfigJob.mockReturnValue({ status: 'not-started' })
    wizardProps.mockClear()
  })

  it('starts at registration for a new application and apply config for an existing one', () => {
    const { rerender } = render(<CreateApplicationWizard />)
    expect(screen.getByText('Initial step: 0')).toBeTruthy()

    rerender(<CreateApplicationWizard existingRegistration={existingRegistration} />)
    expect(screen.getByText('Initial step: 3')).toBeTruthy()
  })

  it('keeps setup incomplete and polls when a successful job has no environments', () => {
    getApplyConfigJob.mockReturnValue({ status: 'succeeded' })
    getApplicationState.mockReturnValue({ currentData: { environments: [] } })

    render(<CreateApplicationWizard existingRegistration={existingRegistration} />)

    expect(wizardProps).toHaveBeenLastCalledWith(expect.objectContaining({ lockedStep: undefined }))
    expect(getApplication).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ skip: false, pollingInterval: 5000 })
    )
  })

  it('does not check the application before the apply-config job succeeds', () => {
    getApplyConfigJob.mockReturnValue({ status: 'in-progress' })

    render(<CreateApplicationWizard existingRegistration={existingRegistration} />)

    expect(getApplication).toHaveBeenLastCalledWith({ appName: 'example' }, expect.objectContaining({ skip: true }))
  })

  it('does not check an unregistered application even if the job is marked successful', () => {
    getApplyConfigJob.mockReturnValue({ status: 'succeeded' })

    render(<CreateApplicationWizard />)

    expect(getApplication).toHaveBeenLastCalledWith({ appName: '' }, expect.objectContaining({ skip: true }))
  })

  it('completes setup and stops polling after environments appear', () => {
    getApplyConfigJob.mockReturnValue({ status: 'succeeded' })
    getApplicationState.mockReturnValue({ currentData: { environments: [{ name: 'dev' }] } })

    render(<CreateApplicationWizard existingRegistration={existingRegistration} />)

    expect(wizardProps).toHaveBeenLastCalledWith(expect.objectContaining({ lockedStep: 3 }))
    expect(getApplication).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ pollingInterval: 0 })
    )
  })

  it('does not complete setup while cached environments are being refreshed', () => {
    getApplyConfigJob.mockReturnValue({ status: 'succeeded' })
    getApplicationState.mockReturnValue({ currentData: { environments: [{ name: 'dev' }] } })
    getApplication.mockReturnValue({ isFetching: true })

    render(<CreateApplicationWizard existingRegistration={existingRegistration} />)

    expect(wizardProps).toHaveBeenLastCalledWith(expect.objectContaining({ lockedStep: undefined }))
  })
})
