import { act, renderHook } from '@testing-library/react'
import { knownApplicationsKey } from '../../../../hooks/use-local-storage'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { useNewApplicationRegistration } from './useNewApplicationRegistration'

const { createApp, refreshApps, refreshCurrentApplication, navigate } = vi.hoisted(() => ({
  createApp: vi.fn(),
  refreshApps: vi.fn(),
  refreshCurrentApplication: vi.fn(),
  navigate: vi.fn(),
}))

vi.mock('react-router', () => ({
  useNavigate: () => navigate,
  useLocation: () => ({ search: '?other=value', hash: '#section' }),
}))
vi.mock('../../../../router/routes', () => ({ routes: { createApplication: '/create/:appName?' } }))

vi.mock('@azure/msal-react', () => ({
  useAccount: () => ({ homeAccountId: 'test-account' }),
}))

vi.mock('../../../../store/radix-api', () => ({
  radixApi: {
    endpoints: {
      showApplications: { useLazyQuery: () => [refreshApps] },
      getApplication: { useLazyQuery: () => [refreshCurrentApplication] },
    },
  },
  useRegisterApplicationMutation: () => [createApp],
}))

const createRegistration = (): RegistrationFormValues => ({
  name: 'example',
  repository: '',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: undefined,
  adGroups: [],
  adUsers: [],
})

const renderNewRegistration = (registration = createRegistration()) => {
  const hook = renderHook(() => useNewApplicationRegistration())
  act(() => hook.result.current.setDraftRegistration(registration))
  return hook
}

const submitNewRegistration = async (registration = createRegistration()) => {
  const { result } = renderNewRegistration(registration)
  await act(async () => {
    await result.current.submitRegistration()
  })
  return result
}

describe('useNewApplicationRegistration', () => {
  const accountStorageKey = `${knownApplicationsKey}.test-account`

  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, String(value))
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
      key: (index: number) => [...store.keys()][index] ?? null,
      get length() {
        return store.size
      },
    })
    localStorage.setItem(accountStorageKey, JSON.stringify(['zeta', 'alpha']))
    createApp.mockReset().mockReturnValue({ unwrap: () => Promise.resolve({}) })
    refreshApps.mockReset()
    refreshCurrentApplication.mockReset()
    navigate.mockReset()
    refreshApps.mockResolvedValue({})
    refreshCurrentApplication.mockResolvedValue({})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('adds the sanitized application name to the sorted account application list', async () => {
    await submitNewRegistration({ ...createRegistration(), name: 'My App.Test' })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['alpha', 'my-app-test', 'zeta'])
  })

  it('does not add an app when registration returns warnings', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
    await submitNewRegistration()

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['zeta', 'alpha'])
  })

  it('replaces the URL with the saved name and deploy-key step after creation', async () => {
    createApp.mockReturnValue({
      unwrap: () => Promise.resolve({ applicationRegistration: { ...createRegistration(), name: 'saved-name' } }),
    })
    await submitNewRegistration()

    expect(navigate).toHaveBeenCalledWith(
      { pathname: '/create/saved-name', search: '?other=value&step=deploy-key', hash: '#section' },
      { replace: true }
    )
  })

  it('retries navigation without registering again when navigation fails after creation', async () => {
    navigate.mockRejectedValueOnce(new Error('Navigation failed')).mockResolvedValueOnce(undefined)
    const { result } = renderNewRegistration()

    await act(async () => {
      expect(await result.current.submitRegistration()).toBe(false)
    })
    await act(async () => {
      expect(await result.current.submitRegistration()).toBe(true)
    })

    expect(createApp).toHaveBeenCalledTimes(1)
  })
})
