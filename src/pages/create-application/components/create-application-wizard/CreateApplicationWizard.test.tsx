import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { pollingInterval } from '../../../../store/defaults'
import type { JobSummary } from '../../../../store/radix-api'
import { CreateApplicationWizard } from './CreateApplicationWizard'

const { createApp, modifyRegistration, refreshApps, getDeployKeyAndSecret, getApplicationJob, triggerApplyConfig } = vi.hoisted(
  () => ({
    createApp: vi.fn(),
    modifyRegistration: vi.fn(),
    refreshApps: vi.fn().mockResolvedValue({}),
    getDeployKeyAndSecret: vi.fn(() => ({ data: undefined })),
    getApplicationJob: vi.fn(),
    triggerApplyConfig: vi.fn(),
  })
)

vi.mock('../../../../store/radix-api', () => ({
  radixApi: { endpoints: { showApplications: { useLazyQuery: () => [refreshApps] } } },
  useRegisterApplicationMutation: () => [createApp],
  useModifyRegistrationDetailsMutation: () => [modifyRegistration],
  useGetDeployKeyAndSecretQuery: getDeployKeyAndSecret,
  useGetApplicationJobQuery: getApplicationJob,
  useTriggerPipelineApplyConfigMutation: () => [triggerApplyConfig, { isLoading: false }],
}))
vi.mock('../../../../hooks/use-local-storage', () => ({
  knownApplicationsKey: 'knownApplications',
  useMsalAccountLocalStorage: () => [[], vi.fn()],
}))
vi.mock('../register-application-form/ConfigurationItemSelect', () => ({
  ConfigurationItemSelect: (props: { onChange: (selection: null) => void }) => (
    <button type="button" onClick={() => props.onChange(null)}>
      Clear configuration item
    </button>
  ),
}))
vi.mock('../register-application-form/EntraObjectsSelect', () => ({
  EntraObjectsSelect: () => null,
}))
vi.mock('../AddDeployKeyStep', () => ({
  AddDeployKeyStep: (props: { registration: { repository: string } }) => (
    <div data-testid="deploy-key-repository">{props.registration.repository}</div>
  ),
}))
vi.mock('../AddWebhookStep', () => ({ AddWebhookStep: () => null }))
vi.mock('../ApplyConfigStep', () => ({
  ApplyConfigStep: (props: { applyConfig: { status: string; applyConfig: () => void } }) => (
    <div>
      <span>{props.applyConfig.status}</span>
      <button type="button" onClick={props.applyConfig.applyConfig}>
        Apply config
      </button>
    </div>
  ),
}))

beforeEach(() => {
  getApplicationJob.mockReset()
  getApplicationJob.mockReturnValue({ currentData: undefined, isError: false })
  triggerApplyConfig.mockReset()
})

const renderWizard = (
  configurationItem?: number,
  isRegistered = false,
  initialStep = 0,
  initialApplyJob?: JobSummary
) =>
  render(
    <CreateApplicationWizard
      initialRegistration={{
        name: 'example',
        repository: '',
        configBranch: 'main',
        radixConfigFullName: '',
        configurationItem,
        adGroups: [],
        adUsers: [],
      }}
      initialStep={initialStep}
      isRegistered={isRegistered}
      initialApplyJob={initialApplyJob}
    />
  )

describe('CreateApplicationWizard navigation', () => {
  beforeEach(() => {
    createApp.mockReset()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('disables progress navigation to later steps before registration', () => {
    renderWizard()

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Apply Config' }).disabled).toBe(true)
    expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
  })

  it('allows progress navigation after successful registration', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    fireEvent.click(screen.getByRole('button', { name: 'Apply Config' }))

    expect(screen.getByRole('heading', { name: 'Apply your Radix Config' })).toBeTruthy()
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: '' },
      expect.objectContaining({ skip: true })
    )
  })

  it('keeps later steps disabled when registration returns warnings', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByText('Check administrator access')

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Apply Config' }).disabled).toBe(true)
  })

  it('stays on apply config and locks navigation after its pipeline succeeds', async () => {
    triggerApplyConfig.mockReturnValue({
      unwrap: () => Promise.resolve({ name: 'job-1', status: 'Running', triggeredFromWebhook: false }),
    })
    const { rerender } = renderWizard(undefined, true, 3)

    fireEvent.click(screen.getByRole('button', { name: 'Apply config' }))
    await screen.findByText('in-progress')
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: 'job-1' },
      { skip: false, pollingInterval }
    )
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Register' }).disabled).toBe(false)
    getApplicationJob.mockReturnValue({ currentData: { status: 'Succeeded' }, isError: false })
    rerender(
      <CreateApplicationWizard
        initialRegistration={{
          name: 'example',
          repository: '',
          configBranch: 'main',
          radixConfigFullName: '',
          configurationItem: undefined,
          adGroups: [],
          adUsers: [],
        }}
        initialStep={3}
        isRegistered
      />
    )

    expect(screen.getByText('succeeded')).toBeTruthy()
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: 'job-1' },
      { skip: true, pollingInterval }
    )
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Register' }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Previous' }).disabled).toBe(true)
    expect(screen.getByRole('heading', { name: 'Apply your Radix Config' })).toBeTruthy()
  })

  it('restores a completed apply job and locks the wizard when reopening an application', () => {
    renderWizard(undefined, true, 3, {
      name: 'job-1',
      pipeline: 'apply-config',
      status: 'Succeeded',
      triggeredFromWebhook: false,
    })

    expect(screen.getByText('succeeded')).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Previous' }).disabled).toBe(true)
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: '' },
      expect.objectContaining({ skip: true })
    )
  })

  it('keeps the successful result after polling the submitted job stops', async () => {
    let jobStatus: JobSummary['status'] = 'Running'
    getApplicationJob.mockImplementation((_args, options: { skip: boolean }) => ({
      currentData: options.skip ? undefined : { status: jobStatus },
      isError: false,
    }))
    triggerApplyConfig.mockReturnValue({
      unwrap: () => Promise.resolve({ name: 'job-1', status: 'Running', triggeredFromWebhook: false }),
    })
    const { rerender } = renderWizard(undefined, true, 3)

    fireEvent.click(screen.getByRole('button', { name: 'Apply config' }))
    await screen.findByText('in-progress')
    jobStatus = 'Succeeded'
    rerender(
      <CreateApplicationWizard
        initialRegistration={{
          name: 'example',
          repository: '',
          configBranch: 'main',
          radixConfigFullName: '',
          configurationItem: undefined,
          adGroups: [],
          adUsers: [],
        }}
        initialStep={3}
        isRegistered
      />
    )

    expect(screen.getByText('succeeded')).toBeTruthy()
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: 'job-1' },
      { skip: true, pollingInterval }
    )
  })

  it('returns to apply config if the pipeline succeeds while viewing an earlier step', async () => {
    triggerApplyConfig.mockReturnValue({
      unwrap: () => Promise.resolve({ name: 'job-1', status: 'Running', triggeredFromWebhook: false }),
    })
    const { rerender } = renderWizard(undefined, true, 3)

    fireEvent.click(screen.getByRole('button', { name: 'Apply config' }))
    await screen.findByText('in-progress')
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
    getApplicationJob.mockReturnValue({ currentData: { status: 'Succeeded' }, isError: false })
    rerender(
      <CreateApplicationWizard
        initialRegistration={{
          name: 'example',
          repository: '',
          configBranch: 'main',
          radixConfigFullName: '',
          configurationItem: undefined,
          adGroups: [],
          adUsers: [],
        }}
        initialStep={3}
        isRegistered
      />
    )

    expect(screen.getByRole('heading', { name: 'Apply your Radix Config' })).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Register' }).disabled).toBe(true)
  })
})

describe('CreateApplicationWizard updates', () => {
  beforeEach(() => {
    createApp.mockReset()
    modifyRegistration.mockReset()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('advances without a request when an existing registration is unchanged', async () => {
    renderWizard(undefined, true)

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
    expect(modifyRegistration).not.toHaveBeenCalled()
    expect(createApp).not.toHaveBeenCalled()
  })

  it('patches only the changed field for an existing registration', async () => {
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard(undefined, true)

    fireEvent.change(screen.getByLabelText('GitHub repository'), {
      target: { value: 'https://github.com/example/app' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    expect(await screen.findByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
    expect(modifyRegistration).toHaveBeenCalledWith({
      appName: 'example',
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch: { repository: 'https://github.com/example/app' },
        acknowledgeWarnings: false,
      },
    })
    expect(createApp).not.toHaveBeenCalled()
  })

  it('disables progress navigation while registration has unsaved changes', () => {
    renderWizard(undefined, true)

    fireEvent.change(screen.getByLabelText('GitHub repository'), {
      target: { value: 'https://github.com/example/changed' },
    })

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Apply Config' }).disabled).toBe(true)
    expect(screen.getByRole('button', { name: 'Update app' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Skip without updating' })).toBeTruthy()
  })

  it('discards unsaved edits when skipping the registration update', () => {
    renderWizard(undefined, true)
    fireEvent.change(screen.getByLabelText('GitHub repository'), {
      target: { value: 'https://github.com/example/changed' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Skip without updating' }))
    expect(screen.getByTestId('deploy-key-repository').textContent).toBe('')
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(screen.getByLabelText<HTMLInputElement>('GitHub repository').value).toBe('')
    expect(modifyRegistration).not.toHaveBeenCalled()
  })

  it('disables registration fields while an update is pending', () => {
    modifyRegistration.mockReturnValue({ unwrap: () => new Promise(() => {}) })
    renderWizard(undefined, true)
    fireEvent.change(screen.getByLabelText('Config Branch'), { target: { value: 'develop' } })

    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    expect(screen.getByLabelText('Config Branch').matches(':disabled')).toBe(true)
  })

  it('sends an empty configuration item when an existing selection is cleared', async () => {
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard(123, true)

    fireEvent.click(screen.getByRole('button', { name: 'Clear configuration item' }))
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(modifyRegistration).toHaveBeenCalledWith({
      appName: 'example',
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch: { configurationItem: '' },
        acknowledgeWarnings: false,
      },
    })
  })

  it('keeps update warnings on the registration step until acknowledged', async () => {
    modifyRegistration
      .mockReturnValueOnce({ unwrap: () => Promise.resolve({ warnings: ['Check repository'] }) })
      .mockReturnValueOnce({ unwrap: () => Promise.resolve({}) })
    renderWizard(undefined, true)

    fireEvent.change(screen.getByLabelText('GitHub repository'), {
      target: { value: 'https://github.com/example/app' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Proceed with warnings' }))
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    expect(await screen.findByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
    expect(modifyRegistration).toHaveBeenLastCalledWith({
      appName: 'example',
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch: { repository: 'https://github.com/example/app' },
        acknowledgeWarnings: true,
      },
    })
  })

  it('shows an update error and stays on registration when the patch fails', async () => {
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.reject(new Error('Update failed')) })
    renderWizard(undefined, true)

    fireEvent.change(screen.getByLabelText('Config Branch'), { target: { value: 'develop' } })
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Failed to update application.Update failed')
    expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
  })

  it('uses the successful update as the baseline when returning to registration', async () => {
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard(undefined, true)

    fireEvent.change(screen.getByLabelText('Config Branch'), { target: { value: 'develop' } })
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))
    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(modifyRegistration).toHaveBeenCalledTimes(1)
  })

  it('uses the successful creation as the baseline for subsequent updates', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard()

    fireEvent.change(screen.getByLabelText('Config Branch'), { target: { value: 'develop' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    fireEvent.click(screen.getByRole('button', { name: 'Update app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(modifyRegistration).not.toHaveBeenCalled()
  })

  it('includes the selected config file when registering a new application', () => {
    createApp.mockReturnValue({ unwrap: () => new Promise(() => {}) })
    renderWizard()

    fireEvent.change(screen.getByLabelText('Config file'), { target: { value: 'config/radixconfig.yaml' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect(createApp.mock.calls[0][0].applicationRegistrationRequest.applicationRegistration.radixConfigFullName).toBe(
      'config/radixconfig.yaml'
    )
  })
})

describe('CreateApplicationWizard configuration item', () => {
  beforeEach(() => {
    createApp.mockReset()
    createApp.mockReturnValue({ unwrap: () => new Promise(() => {}) })
  })

  it('omits the configuration item from the request when none is selected', () => {
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    const request = createApp.mock.calls[0][0].applicationRegistrationRequest.applicationRegistration
    expect(JSON.parse(JSON.stringify(request))).not.toHaveProperty('configurationItem')
  })

  it('sends the selected configuration item as a string', () => {
    renderWizard(123)

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect(createApp.mock.calls[0][0].applicationRegistrationRequest.applicationRegistration.configurationItem).toBe(
      '123'
    )
  })

  it('omits the configuration item after the selection is cleared', () => {
    renderWizard(123)

    fireEvent.click(screen.getByRole('button', { name: 'Clear configuration item' }))
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    const request = createApp.mock.calls[0][0].applicationRegistrationRequest.applicationRegistration
    expect(JSON.parse(JSON.stringify(request))).not.toHaveProperty('configurationItem')
  })
})

describe('CreateApplicationWizard registration errors', () => {
  beforeEach(() => {
    createApp.mockReset()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('CreateApplicationWizard registration warnings', () => {
    it('sends an unacknowledged request on the first attempt', async () => {
      createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
      renderWizard()

      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

      await screen.findByText('Check administrator access')
      expect(createApp).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationRegistrationRequest: expect.objectContaining({ acknowledgeWarnings: false }),
        })
      )
    })

    it('shows backend warnings and stays on registration when warnings are returned', async () => {
      createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
      renderWizard()

      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

      expect(await screen.findByText('Check administrator access')).toBeTruthy()
      expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
      expect(screen.getByRole('checkbox', { name: 'Proceed with warnings' })).toBeTruthy()
    })

    it('sends acknowledgement and advances when the retry returns no warnings', async () => {
      createApp
        .mockReturnValueOnce({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
        .mockReturnValueOnce({ unwrap: () => Promise.resolve({}) })
      renderWizard()

      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
      fireEvent.click(await screen.findByRole('checkbox', { name: 'Proceed with warnings' }))
      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

      expect(await screen.findByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
      expect(createApp).toHaveBeenLastCalledWith(
        expect.objectContaining({
          applicationRegistrationRequest: expect.objectContaining({ acknowledgeWarnings: true }),
        })
      )
    })

    it('does not acknowledge warnings on retry unless the checkbox is selected', async () => {
      createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
      renderWizard()

      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
      await screen.findByRole('checkbox', { name: 'Proceed with warnings' })
      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

      await waitFor(() => expect(createApp).toHaveBeenCalledTimes(2))
      expect(createApp).toHaveBeenLastCalledWith(
        expect.objectContaining({
          applicationRegistrationRequest: expect.objectContaining({ acknowledgeWarnings: false }),
        })
      )
    })

    it('stays on registration if the backend returns warnings after acknowledgement', async () => {
      createApp
        .mockReturnValueOnce({ unwrap: () => Promise.resolve({ warnings: ['First warning'] }) })
        .mockReturnValueOnce({ unwrap: () => Promise.resolve({ warnings: ['New warning'] }) })
      renderWizard()

      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
      fireEvent.click(await screen.findByRole('checkbox', { name: 'Proceed with warnings' }))
      fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

      expect(await screen.findByText('New warning')).toBeTruthy()
      expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
      expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Proceed with warnings' }).checked).toBe(false)
    })
  })

  it('shows the error in the form and stays on the registration step when registration fails', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.reject(new Error('Registration failed')) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Failed to create application.Registration failed')
    expect(screen.getByRole('heading', { name: 'Register Application' })).toBeTruthy()
    expect(screen.getByLabelText('Name').hasAttribute('disabled')).toBe(false)
  })

  it('displays the backend error message without adding a status code or duplicate heading', async () => {
    createApp.mockReturnValue({
      unwrap: () => Promise.reject({ status: 400, data: { type: 'user', error: 'invalid', message: 'Invalid name' } }),
    })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Failed to create application.Invalid name')
  })

  it('shows an error banner when registration rejects with an undefined value', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.reject(undefined) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Failed to create application.unknown error')
  })

  it('clears the previous error while retrying registration', async () => {
    createApp
      .mockReturnValueOnce({ unwrap: () => Promise.reject(new Error('Registration failed')) })
      .mockReturnValueOnce({ unwrap: () => new Promise(() => {}) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })

  it('advances after a successful retry', async () => {
    createApp
      .mockReturnValueOnce({ unwrap: () => Promise.reject(new Error('Registration failed')) })
      .mockReturnValueOnce({ unwrap: () => Promise.resolve({}) })
    renderWizard()

    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    expect(await screen.findByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
  })

  it('starts the secrets query after successful registration', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    renderWizard()

    expect(getDeployKeyAndSecret).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ skip: true })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(getDeployKeyAndSecret).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ skip: false, refetchOnMountOrArgChange: true })
    )
  })
})
