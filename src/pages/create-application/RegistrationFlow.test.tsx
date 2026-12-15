import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { CreateApplicationPage } from './CreateApplicationPage'

const { registerApplication, modifyRegistration, getApplicationQuery, searchOptions } = vi.hoisted(() => ({
  registerApplication: vi.fn(),
  modifyRegistration: vi.fn(),
  getApplicationQuery: vi.fn(),
  searchOptions: vi.fn(),
}))

vi.mock('../../router/routes', () => ({ routes: { createApplication: '/create/:appName?' } }))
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
  useGetApplicationJobQuery: () => ({}),
  useTriggerPipelineApplyConfigMutation: () => [vi.fn(), { isLoading: false }],
}))
vi.mock('../../store/service-now-api', () => ({
  useGetApplicationQuery: () => ({}),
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
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>
}

const createSetupRoutes = (url = '/create?step=registration') => (
  <MemoryRouter initialEntries={[url]}>
    <LocationObserver />
    <Routes>
      <Route path="/create/:appName?" element={<CreateApplicationPage />} />
    </Routes>
  </MemoryRouter>
)

describe('registration navigation', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    registerApplication.mockReset()
    modifyRegistration.mockReset()
    getApplicationQuery.mockReset()
    getApplicationQuery.mockReturnValue({
      currentData: {
        userIsAdmin: true,
        registration: { name: 'saved-name', repository: '', configBranch: 'main', adGroups: [], adUsers: [] },
      },
      isLoading: false,
      isError: false,
    })
    modifyRegistration.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    registerApplication.mockReturnValue({
      unwrap: () =>
        Promise.resolve({ applicationRegistration: { name: 'saved-name', repository: '', configBranch: 'main' } }),
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows later setup steps as disabled until registration', () => {
    render(createSetupRoutes())

    expect(screen.getByRole('button', { name: 'Add Deploy Key' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: '(Optional) Add Webhook' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Apply Config' }).hasAttribute('disabled')).toBe(true)
  })

  it('opens the saved application at the deploy-key step after registration', async () => {
    render(createSetupRoutes())
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Draft name' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/create/saved-name?step=deploy-key'))
  })

  it('submits registration when Enter is pressed in the form', async () => {
    render(createSetupRoutes())
    await userEvent.type(screen.getByLabelText('Name'), 'Draft name{Enter}')

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(registerApplication).toHaveBeenCalledTimes(1)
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

  it('scrolls to the loading state after registering an application', async () => {
    getApplicationQuery.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })
    render(
      <MemoryRouter initialEntries={['/create?step=registration']}>
        <div data-testid="scroll-container" style={{ overflowY: 'auto' }}>
          <Routes>
            <Route path="/create/:appName?" element={<CreateApplicationPage />} />
          </Routes>
        </div>
      </MemoryRouter>
    )
    const scrollContainer = screen.getByTestId('scroll-container')
    Object.defineProperties(scrollContainer, {
      scrollHeight: { value: 1000 },
      clientHeight: { value: 500 },
    })
    scrollContainer.scrollTo = vi.fn()

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Draft name' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register app' }))

    await screen.findByRole('heading', { name: 'Add Deploy Key' })
    expect(screen.getByText('Loading…')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add Deploy Key' }).hasAttribute('disabled')).toBe(true)
    await waitFor(() => expect(scrollContainer.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' }))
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
})
