import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { CreateApplicationPage } from './CreateApplicationPage'

const {
  registerApplication,
  modifyRegistration,
  getApplicationQuery,
  getApplicationJob,
  triggerApply,
  getConfigurationItem,
  searchOptions,
} = vi.hoisted(() => ({
  registerApplication: vi.fn(),
  modifyRegistration: vi.fn(),
  getApplicationQuery: vi.fn(),
  getApplicationJob: vi.fn(),
  triggerApply: vi.fn(),
  getConfigurationItem: vi.fn(),
  searchOptions: vi.fn(),
}))

vi.mock('../../router/routes', () => ({
  routes: { apps: '/applications', app: '/applications/:appName', createApplication: '/create/:appName?' },
}))
vi.mock('../../hooks/use-local-storage', () => ({
  knownApplicationsKey: 'knownApplications',
  useMsalAccountLocalStorage: () => [[], vi.fn()],
}))
vi.mock('../../store/radix-api', () => ({
  radixApi: {
    endpoints: {
      showApplications: { useLazyQuery: () => [vi.fn().mockResolvedValue({})] },
      getApplication: {
        useLazyQuery: () => [vi.fn().mockResolvedValue({})],
        useQueryState: getApplicationQuery,
        useQuery: getApplicationQuery,
      },
      getDeployKeyAndSecret: { useQueryState: () => ({}), useQuery: () => ({}) },
    },
  },
  useRegisterApplicationMutation: () => [registerApplication],
  useModifyRegistrationDetailsMutation: () => [modifyRegistration],
  useGetApplicationJobQuery: getApplicationJob,
  useTriggerPipelineApplyConfigMutation: () => [triggerApply, { isLoading: false }],
}))
vi.mock('../../store/service-now-api', () => ({
  useGetApplicationQuery: getConfigurationItem,
  serviceNowApi: { endpoints: { getApplications: { useLazyQuery: () => [searchOptions] } } },
}))
vi.mock('../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: () => ({ currentData: [] }),
  useGetAdServicePrincipalQuery: () => ({ currentData: [] }),
  useLazySearchAdGroupsQuery: () => [searchOptions, { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [searchOptions, { isFetching: false }],
}))

const LocationObserver = () => {
  const location = useLocation()
  return <output data-testid="location">{`${location.pathname}${location.search}${location.hash}`}</output>
}

const createSetupRoutes = (url = '/create?step=registration') => (
  <MemoryRouter initialEntries={[url]}>
    <LocationObserver />
    <Routes>
      <Route path="/create/:appName?" element={<CreateApplicationPage />} />
    </Routes>
  </MemoryRouter>
)

const existingApplication = {
  userIsAdmin: true,
  registration: { name: 'saved-name', repository: '', configBranch: 'main', adGroups: [], adUsers: [] },
}

const succeededJob = {
  name: 'apply-123',
  pipeline: 'apply-config',
  status: 'Succeeded',
  triggeredFromWebhook: false,
}

describe('application setup', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    registerApplication.mockReset()
    modifyRegistration.mockReset()
    getApplicationQuery.mockReset()
    getApplicationQuery.mockReturnValue({ currentData: existingApplication, isLoading: false, isError: false })
    getApplicationJob.mockReset().mockReturnValue({})
    triggerApply.mockReset()
    getConfigurationItem.mockReset().mockImplementation(({ appId }: { appId: number }) => ({
      currentData: appId === 123 ? { appId, name: 'Example item' } : undefined,
    }))
    searchOptions.mockReset()
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    registerApplication.mockReturnValue({
      unwrap: () =>
        Promise.resolve({ applicationRegistration: { name: 'saved-name', repository: '', configBranch: 'main' } }),
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shows later setup steps as disabled until registration', () => {
    render(createSetupRoutes())

    expect(screen.getByRole('button', { name: 'Add Deploy Key' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: '(Optional) Add Webhook' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Apply Config' }).hasAttribute('disabled')).toBe(true)
  })

  it('defaults the config branch to main for a new application', () => {
    render(createSetupRoutes())

    expect(screen.getByDisplayValue('main')).toBe(screen.getByLabelText('Config Branch'))
  })

  it('opens the saved application at deploy-key when registration is submitted with Enter', async () => {
    render(createSetupRoutes())
    await userEvent.type(screen.getByLabelText('Name'), 'Draft name{Enter}')

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(screen.getByTestId('location').textContent).toBe('/create/saved-name?step=deploy-key')
  })

  it('sends a sanitized name when registering an application', async () => {
    render(createSetupRoutes())
    await userEvent.type(screen.getByLabelText('Name'), 'Draft name{Enter}')

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(registerApplication).toHaveBeenCalledWith(
      expect.objectContaining({
        applicationRegistrationRequest: expect.objectContaining({
          applicationRegistration: expect.objectContaining({ name: 'draft-name' }),
        }),
      })
    )
  })

  it('uses the sanitized application name when registration returns no saved values', async () => {
    registerApplication.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    render(createSetupRoutes())
    await userEvent.type(screen.getByLabelText('Name'), 'Draft name{Enter}')

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(screen.getByTestId('location').textContent).toBe('/create/draft-name?step=deploy-key')
  })

  it('stays on registration when the backend returns warnings', async () => {
    registerApplication.mockReturnValue({
      unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }),
    })
    render(createSetupRoutes())
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    await screen.findByText('Check administrator access')
    expect(screen.getByTestId('location').textContent).toBe('/create?step=registration')
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('allows clearing a configuration item when registering a new application', async () => {
    searchOptions.mockReturnValue({ unwrap: () => Promise.resolve([{ appId: 123, name: 'Example item' }]) })
    const user = userEvent.setup()
    render(createSetupRoutes())

    const select = screen.getByRole('combobox', { name: 'Configuration item' })
    await user.type(select, 'Example')
    await user.click(await screen.findByText('Example item'))
    await user.click(select)
    await user.keyboard('{Backspace}')

    expect(screen.queryByText('Example item')).toBeNull()
  })

  it('allows clearing an existing configuration item but prevents saving without one', async () => {
    getApplicationQuery.mockReturnValue({
      currentData: {
        ...existingApplication,
        registration: { ...existingApplication.registration, configurationItem: '123' },
      },
    })
    const user = userEvent.setup()
    render(createSetupRoutes('/create/saved-name?step=registration'))

    await user.click(screen.getByRole('combobox', { name: 'Configuration item' }))
    await user.keyboard('{Backspace}')
    expect(screen.queryByText('Example item')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Select a configuration item before saving.')).toBeTruthy()
    expect(modifyRegistration).not.toHaveBeenCalled()
  })

  it('continues from the loading state to the requested step when application access is ready', async () => {
    getApplicationQuery.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })
    const { rerender } = render(createSetupRoutes())
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Draft name' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))
    await screen.findByText('Loading…')

    getApplicationQuery.mockReturnValue({
      currentData: {
        userIsAdmin: true,
        registration: { name: 'saved-name', repository: '', configBranch: 'main' },
      },
      isLoading: false,
      isError: false,
    })
    rerender(createSetupRoutes())

    expect(await screen.findByText('To integrate with GitHub you must add a deploy key and a webhook.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
  })

  it('opens the deploy-key step after discarding registration edits', async () => {
    render(createSetupRoutes('/create/saved-name?step=registration'))
    fireEvent.change(screen.getByLabelText('GitHub repository'), { target: { value: 'unsaved-repository' } })
    fireEvent.click(screen.getByRole('button', { name: 'Skip without saving' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(screen.getByTestId('location').textContent).toBe('/create/saved-name?step=deploy-key')
  })

  it('locks the application name when editing an existing registration', () => {
    render(createSetupRoutes('/create/saved-name?step=registration'))

    expect(screen.getByLabelText('Name').hasAttribute('disabled')).toBe(true)
  })

  it('disables later steps while registration changes are unsaved', () => {
    render(createSetupRoutes('/create/saved-name?step=registration'))
    fireEvent.change(screen.getByLabelText('GitHub repository'), { target: { value: 'unsaved-repository' } })

    expect(screen.getByRole('button', { name: 'Add Deploy Key' }).hasAttribute('disabled')).toBe(true)
  })

  it('opens the deploy-key step after saving registration edits', async () => {
    render(createSetupRoutes('/create/saved-name?step=registration'))
    fireEvent.change(screen.getByLabelText('GitHub repository'), { target: { value: 'saved-repository' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(screen.getByTestId('location').textContent).toBe('/create/saved-name?step=deploy-key')
  })

  it('shows the backend-saved registration after updating an application', async () => {
    modifyRegistration.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          applicationRegistration: { ...existingApplication.registration, repository: 'saved-by-backend' },
        }),
    })
    render(createSetupRoutes('/create/saved-name?step=registration'))
    fireEvent.change(screen.getByLabelText('GitHub repository'), { target: { value: 'draft-repository' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(screen.getByDisplayValue('saved-by-backend')).toBe(screen.getByLabelText('GitHub repository'))
  })

  it('locks setup after successful application of the config', () => {
    getApplicationQuery.mockReturnValue({
      currentData: { ...existingApplication, environments: [{ name: 'dev' }], jobs: [succeededJob] },
    })
    render(createSetupRoutes('/create/saved-name?step=apply-config'))

    expect(screen.getByRole('heading', { name: 'Setup Complete' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Register' }).hasAttribute('disabled')).toBe(true)
  })

  it('does not complete setup while cached environments are being refreshed', () => {
    getApplicationQuery.mockReturnValue({
      currentData: { ...existingApplication, environments: [{ name: 'dev' }], jobs: [succeededJob] },
      isFetching: true,
    })
    render(createSetupRoutes('/create/saved-name?step=apply-config'))

    expect(screen.getByText(/Waiting for your application environments/)).toBeTruthy()
  })

  it('keeps the user on apply config while the apply-config job is running', async () => {
    triggerApply.mockReturnValue({ unwrap: () => Promise.resolve({ ...succeededJob, status: 'Running' }) })
    render(createSetupRoutes('/create/saved-name?step=apply-config'))

    fireEvent.click(screen.getByRole('button', { name: 'Apply config' }))
    await screen.findByText('Applying your Radix config…')

    expect(screen.getByRole('button', { name: 'Add Deploy Key' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Previous' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Applying your Radix config…')).toBeTruthy()
  })

  it('does not show setup actions to readers of an existing application', () => {
    getApplicationQuery.mockReturnValue({ currentData: { userIsAdmin: false }, isLoading: false, isError: false })
    render(createSetupRoutes('/create/saved-name?step=deploy-key'))

    expect(screen.queryByRole('button', { name: "I've added the deploy key" })).toBeNull()
    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
  })

  it('polls a resumed apply-config job until it finishes', async () => {
    getApplicationQuery.mockReturnValue({
      currentData: { ...existingApplication, jobs: [{ ...succeededJob, status: 'Running' }] },
    })
    const { rerender } = render(createSetupRoutes('/create/saved-name?step=apply-config'))

    expect(screen.getByText('Applying your Radix config…')).toBeTruthy()
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'saved-name', jobName: 'apply-123' },
      expect.objectContaining({ skip: false, pollingInterval: expect.any(Number) })
    )
    expect(getApplicationJob.mock.lastCall?.[1].pollingInterval).toBeGreaterThan(0)

    getApplicationJob.mockReturnValue({ currentData: succeededJob })
    rerender(createSetupRoutes('/create/saved-name?step=apply-config'))

    await waitFor(() => expect(getApplicationJob.mock.lastCall?.[1].skip).toBe(true))
    expect(screen.getByText(/Waiting for your application environments/)).toBeTruthy()
  })

  it('reports a missing registration only after the retry window', () => {
    vi.useFakeTimers()
    getApplicationQuery.mockReturnValue({ currentData: { userIsAdmin: true }, isLoading: false, isError: false })
    render(createSetupRoutes('/create/saved-name?step=deploy-key'))

    act(() => vi.advanceTimersByTime(29_999))
    expect(screen.getByText('Loading…')).toBeTruthy()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText('Could not load the application registration.')).toBeTruthy()
  })

  it('reports a 403 only after the retry window', () => {
    vi.useFakeTimers()
    getApplicationQuery.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })
    render(createSetupRoutes('/create/saved-name?step=deploy-key'))

    act(() => vi.advanceTimersByTime(29_999))
    expect(screen.getByText('Loading…')).toBeTruthy()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })

  it('keeps the selected progress step visible and disabled while loading an application', () => {
    getApplicationQuery.mockReturnValue({ isLoading: true, isError: false })
    render(createSetupRoutes('/create/saved-name?step=deploy-key'))

    expect(screen.getByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
    const deployStep = screen.getByRole('button', { name: 'Add Deploy Key' })
    expect(deployStep.closest('li')?.getAttribute('aria-current')).toBe('step')
    expect(deployStep.hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Loading…')).toBeTruthy()
  })

  it('shows an unexpected server error without waiting for the retry window', () => {
    getApplicationQuery.mockReturnValue({ isLoading: false, isError: true, error: { status: 500, data: {} } })
    render(createSetupRoutes('/create/saved-name?step=deploy-key'))

    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })
})
