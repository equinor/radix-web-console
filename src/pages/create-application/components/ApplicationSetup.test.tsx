import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { JobSummary } from '../../../store/radix-api'
import { RegisteredApplicationSetup } from './RegisteredApplicationSetup'
import type { RegistrationFormValues } from './register-application-form/registrationForm.types'

const { getApplicationState, getApplication, getApplicationJob, triggerApply, searchOptions } = vi.hoisted(() => ({
  getApplicationState: vi.fn(),
  getApplication: vi.fn(),
  getApplicationJob: vi.fn(),
  triggerApply: vi.fn(),
  searchOptions: vi.fn(),
}))

vi.mock('../../../router/routes', () => ({
  routes: { apps: '/applications', app: '/applications/:appName', createApplication: '/create/:appName?' },
}))
vi.mock('../../../hooks/use-local-storage', () => ({
  knownApplicationsKey: 'knownApplications',
  useMsalAccountLocalStorage: () => [[], vi.fn()],
}))
vi.mock('../../../store/radix-api', () => ({
  radixApi: {
    endpoints: {
      getApplication: {
        useQueryState: getApplicationState,
        useQuery: getApplication,
        useLazyQuery: () => [vi.fn().mockResolvedValue({})],
      },
      getDeployKeyAndSecret: { useQueryState: () => ({}), useQuery: () => ({}) },
      showApplications: { useLazyQuery: () => [vi.fn().mockResolvedValue({})] },
    },
  },
  useGetApplicationJobQuery: getApplicationJob,
  useTriggerPipelineApplyConfigMutation: () => [triggerApply, { isLoading: false }],
  useRegisterApplicationMutation: () => [vi.fn()],
  useModifyRegistrationDetailsMutation: () => [vi.fn()],
}))
vi.mock('../../../store/service-now-api', () => ({
  useGetApplicationQuery: () => ({}),
  serviceNowApi: { endpoints: { getApplications: { useLazyQuery: () => [searchOptions] } } },
}))
vi.mock('../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: () => ({ currentData: [] }),
  useGetAdServicePrincipalQuery: () => ({ currentData: [] }),
  useLazySearchAdGroupsQuery: () => [searchOptions, { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [searchOptions, { isFetching: false }],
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

const succeededJob: JobSummary = {
  name: 'apply-123',
  pipeline: 'apply-config',
  status: 'Succeeded',
  triggeredFromWebhook: false,
}

describe('application setup', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    getApplicationState.mockReset().mockReturnValue({})
    getApplication.mockReset().mockReturnValue({})
    getApplicationJob.mockReset().mockReturnValue({})
    triggerApply.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('locks setup after successful application of the config', () => {
    getApplicationState.mockReturnValue({ currentData: { environments: [{ name: 'dev' }] } })
    render(
      <MemoryRouter initialEntries={['/create/example?step=apply-config']}>
        <RegisteredApplicationSetup existingRegistration={existingRegistration} existingApplyConfigJob={succeededJob} />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Setup Complete' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Register' }).hasAttribute('disabled')).toBe(true)
  })

  it('does not complete setup while cached environments are being refreshed', () => {
    getApplicationState.mockReturnValue({ currentData: { environments: [{ name: 'dev' }] } })
    getApplication.mockReturnValue({ isFetching: true })
    render(
      <MemoryRouter initialEntries={['/create/example?step=apply-config']}>
        <RegisteredApplicationSetup existingRegistration={existingRegistration} existingApplyConfigJob={succeededJob} />
      </MemoryRouter>
    )

    expect(screen.getByText(/Waiting for your application environments/)).toBeTruthy()
  })

  it('keeps the active apply-config job when navigating between steps', async () => {
    triggerApply.mockReturnValue({
      unwrap: () => Promise.resolve({ ...succeededJob, status: 'Running' }),
    })
    render(
      <MemoryRouter initialEntries={['/create/example?step=apply-config']}>
        <RegisteredApplicationSetup existingRegistration={existingRegistration} />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Apply config' }))
    await screen.findByText('Applying your Radix config…')
    fireEvent.click(screen.getByRole('button', { name: 'Add Deploy Key' }))
    fireEvent.click(screen.getByRole('button', { name: 'Apply Config' }))

    expect(screen.getByText('Applying your Radix config…')).toBeTruthy()
  })
})
