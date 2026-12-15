import { act, renderHook } from '@testing-library/react'
import { knownApplicationsKey } from '../../../../hooks/use-local-storage'
import type { RegistrationFormValues } from '../../components/register-application-form/registrationForm.types'
import { useExistingApplicationRegistration } from './useExistingApplicationRegistration'
import { useNewApplicationRegistration } from './useNewApplicationRegistration'

const { createApp, modifyRegistration, refreshApps, refreshCurrentApplication, navigate } = vi.hoisted(() => ({
  createApp: vi.fn(),
  modifyRegistration: vi.fn(),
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
  useModifyRegistrationDetailsMutation: () => [modifyRegistration],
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

describe('useApplicationRegistration', () => {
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
    createApp.mockReset()
    modifyRegistration.mockReset()
    refreshApps.mockReset()
    refreshCurrentApplication.mockReset()
    navigate.mockReset()
    refreshApps.mockResolvedValue({})
    refreshCurrentApplication.mockResolvedValue({})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('defaults the config branch to main for a new registration', () => {
    const { result } = renderHook(() => useNewApplicationRegistration())

    expect(result.current.draftRegistration.configBranch).toBe('main')
  })

  it('does not use an unsaved draft as the registered application', () => {
    const { result } = renderNewRegistration()

    expect(result.current.setupRegistration.name).toBe('')
  })

  it('adds the sanitized application name to the sorted account application list', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const { result } = renderNewRegistration({ ...createRegistration(), name: 'My App.Test' })

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['alpha', 'my-app-test', 'zeta'])
  })

  it('does not add an app when registration returns warnings', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({ warnings: ['Check administrator access'] }) })
    const { result } = renderNewRegistration()

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['zeta', 'alpha'])
  })

  it('does not duplicate an app already in the account application list', async () => {
    localStorage.setItem(accountStorageKey, JSON.stringify(['alpha', 'example', 'zeta']))
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const { result } = renderNewRegistration()

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['alpha', 'example', 'zeta'])
  })

  it('sends a sanitized name when creating an application', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const registration = { ...createRegistration(), name: 'My App.Test' }
    const { result } = renderNewRegistration(registration)

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(createApp).toHaveBeenCalledWith(
      expect.objectContaining({
        applicationRegistrationRequest: expect.objectContaining({
          applicationRegistration: expect.objectContaining({ name: 'my-app-test' }),
        }),
      })
    )
  })

  it('uses the sanitized name for the saved registration after creation', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const registration = { ...createRegistration(), name: 'My App.Test' }
    const { result } = renderNewRegistration(registration)

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(result.current.setupRegistration.name).toBe('my-app-test')
  })

  it('uses registration values returned by the backend after creation', async () => {
    createApp.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          applicationRegistration: { ...createRegistration(), repository: 'https://github.com/example/saved' },
        }),
    })
    const { result } = renderNewRegistration()

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(result.current.setupRegistration.repository).toBe('https://github.com/example/saved')
  })

  it('replaces the URL with the saved name and deploy-key step after creation', async () => {
    createApp.mockReturnValue({
      unwrap: () => Promise.resolve({ applicationRegistration: { ...createRegistration(), name: 'saved-name' } }),
    })
    const { result } = renderNewRegistration()

    await act(async () => {
      expect(await result.current.submitRegistration()).toBe(true)
    })

    expect(navigate).toHaveBeenCalledWith(
      { pathname: '/create/saved-name', search: '?other=value&step=deploy-key', hash: '#section' },
      { replace: true }
    )
  })

  it('retries navigation without registering again when navigation fails after creation', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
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

  it('uses registration values returned by the backend after an update', async () => {
    modifyRegistration.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          applicationRegistration: { ...createRegistration(), repository: 'https://github.com/example/saved' },
        }),
    })
    const { result } = renderHook(() => useExistingApplicationRegistration(createRegistration()))
    act(() => {
      result.current.setDraftRegistration({ ...createRegistration(), repository: 'https://github.com/example/draft' })
    })

    expect(result.current.setupRegistration.repository).toBe('')

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(result.current.setupRegistration.repository).toBe('https://github.com/example/saved')
  })

  it('reports an error instead of saving when an existing configuration item is cleared', async () => {
    const registration = { ...createRegistration(), configurationItem: 123 }
    const { result } = renderHook(() => useExistingApplicationRegistration(registration))
    act(() => result.current.setDraftRegistration({ ...registration, configurationItem: undefined }))

    await act(async () => {
      expect(await result.current.submitRegistration()).toBe(false)
    })

    expect(result.current.registrationError?.cause).toBe('Select a configuration item before saving.')
    expect(modifyRegistration).not.toHaveBeenCalled()
  })
})
