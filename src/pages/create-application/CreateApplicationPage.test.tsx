import { act, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import { CreateApplicationPage } from './CreateApplicationPage'

const { getApplication, searchOptions } = vi.hoisted(() => ({
  getApplication: vi.fn(),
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
      getApplication: {
        useQueryState: getApplication,
        useQuery: getApplication,
        useLazyQuery: () => [vi.fn().mockResolvedValue({})],
      },
      getDeployKeyAndSecret: { useQueryState: () => ({}), useQuery: () => ({}) },
      showApplications: { useLazyQuery: () => [vi.fn().mockResolvedValue({})] },
    },
  },
  useGetApplicationJobQuery: () => ({}),
  useTriggerPipelineApplyConfigMutation: () => [vi.fn(), { isLoading: false }],
  useRegisterApplicationMutation: () => [vi.fn()],
  useModifyRegistrationDetailsMutation: () => [vi.fn()],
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

const renderPage = (url = '/create/example?step=deploy-key') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/create/:appName?" element={<CreateApplicationPage />} />
      </Routes>
    </MemoryRouter>
  )

describe('CreateApplicationPage', () => {
  beforeEach(() => {
    getApplication.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not show setup actions to readers of an existing application', () => {
    getApplication.mockReturnValue({ currentData: { userIsAdmin: false }, isLoading: false, isError: false })

    renderPage()

    expect(screen.queryByRole('button', { name: "I've added the deploy key" })).toBeNull()
    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
  })

  it('allows administrators to resume setup', () => {
    getApplication.mockReturnValue({
      currentData: {
        userIsAdmin: true,
        registration: { name: 'example', repository: 'repo', configBranch: 'main', adGroups: [], adUsers: [] },
      },
      isLoading: false,
      isError: false,
    })

    renderPage()

    expect(screen.getByRole('button', { name: "I've added the deploy key" })).toBeTruthy()
  })

  it('shows the active apply-config job when an administrator resumes setup', () => {
    getApplication.mockReturnValue({
      currentData: {
        userIsAdmin: true,
        registration: { name: 'example', repository: 'repo', configBranch: 'main', adGroups: [], adUsers: [] },
        jobs: [{ name: 'apply-123', pipeline: 'apply-config', status: 'Running', created: '2026-01-02T00:00:00Z' }],
      },
      isLoading: false,
      isError: false,
    })

    renderPage('/create/example?step=apply-config')

    expect(screen.getByText('Applying your Radix config…')).toBeTruthy()
  })

  it('does not query an application when creating a new one', () => {
    renderPage('/create')

    expect(getApplication).not.toHaveBeenCalled()
  })

  it('reports a missing registration only after the retry window', () => {
    vi.useFakeTimers()
    getApplication.mockReturnValue({ currentData: { userIsAdmin: true }, isLoading: false, isError: false })

    renderPage()

    act(() => vi.advanceTimersByTime(29_999))
    expect(screen.queryByRole('button', { name: "I've added the deploy key" })).toBeNull()
    expect(screen.getByText('Loading…')).toBeTruthy()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText('Could not load the application registration.')).toBeTruthy()
  })

  it('reports a 403 only after the retry window', () => {
    vi.useFakeTimers()
    getApplication.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })

    renderPage()

    act(() => vi.advanceTimersByTime(29_999))
    expect(screen.getByText('Loading…')).toBeTruthy()
    expect(screen.queryByText("That didn't work 😞")).toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })

  it('keeps the selected progress step visible and disabled while loading an application', () => {
    getApplication.mockReturnValue({ isLoading: true, isError: false })

    renderPage()

    expect(screen.getByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
    const deployStep = screen.getByRole('button', { name: 'Add Deploy Key' })
    expect(deployStep.closest('li')?.getAttribute('aria-current')).toBe('step')
    expect(deployStep.hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Loading…')).toBeTruthy()
  })

  it('shows an unexpected server error without waiting for the retry window', () => {
    getApplication.mockReturnValue({ isLoading: false, isError: true, error: { status: 500, data: {} } })

    renderPage()

    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })

  it('restarts the retry window when the application name changes', () => {
    vi.useFakeTimers()
    getApplication.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })
    render(
      <MemoryRouter initialEntries={['/create/first?step=deploy-key']}>
        <Link to="/create/second?step=deploy-key">Switch application</Link>
        <Routes>
          <Route path="/create/:appName?" element={<CreateApplicationPage />} />
        </Routes>
      </MemoryRouter>
    )

    act(() => vi.advanceTimersByTime(29_000))
    fireEvent.click(screen.getByRole('link', { name: 'Switch application' }))
    act(() => vi.advanceTimersByTime(1_000))

    expect(screen.getByText('Loading…')).toBeTruthy()
    act(() => vi.advanceTimersByTime(29_000))
    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })

  it('keeps a timed-out 403 visible while a retry is in progress', () => {
    vi.useFakeTimers()
    getApplication.mockReturnValue({ isLoading: false, isError: true, error: { status: 403, data: {} } })
    const renderSetupPage = () => (
      <MemoryRouter initialEntries={['/create/example?step=deploy-key']}>
        <Routes>
          <Route path="/create/:appName?" element={<CreateApplicationPage />} />
        </Routes>
      </MemoryRouter>
    )
    const { rerender } = render(renderSetupPage())

    act(() => vi.advanceTimersByTime(30_000))
    getApplication.mockReturnValue({
      isLoading: true,
      isError: false,
      isFetching: true,
      error: { status: 403, data: {} },
    })
    rerender(renderSetupPage())

    expect(screen.getByText("That didn't work 😞")).toBeTruthy()
  })
})
