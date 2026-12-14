import { act, renderHook } from '@testing-library/react'
import { knownApplicationsKey } from '../../../../hooks/use-local-storage'
import type { RegistrationFormValues } from '../../components/register-application-form/RegisterApplicationForm.types'
import { useApplicationRegistration } from './useApplicationRegistration'

const { createApp, modifyRegistration, refreshApps, refreshCurrentApplication } = vi.hoisted(() => ({
  createApp: vi.fn(),
  modifyRegistration: vi.fn(),
  refreshApps: vi.fn(),
  refreshCurrentApplication: vi.fn(),
}))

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
  const hook = renderHook(() => useApplicationRegistration())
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
    refreshApps.mockResolvedValue({})
    refreshCurrentApplication.mockResolvedValue({})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('uses the default registration for setup until the draft is saved', () => {
    const registration = createRegistration()
    const { result } = renderNewRegistration(registration)

    expect(result.current.setupRegistration.name).toBe('')
    expect(result.current.setupRegistration.configBranch).toBe('main')
    expect(result.current.isRegistered).toBe(false)
  })

  it('uses an existing registration when resuming setup', () => {
    const registration = createRegistration()
    const { result } = renderHook(() => useApplicationRegistration(registration))

    expect(result.current.setupRegistration).toEqual(registration)
    expect(result.current.isRegistered).toBe(true)
  })

  it('adds a successfully registered app to the sorted account application list', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const { result } = renderNewRegistration()

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toEqual(['alpha', 'example', 'zeta'])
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

  it('adds the sanitized name to the account application list after creation', async () => {
    createApp.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    const registration = { ...createRegistration(), name: 'My App.Test' }
    const { result } = renderNewRegistration(registration)

    await act(async () => {
      await result.current.submitRegistration()
    })

    expect(JSON.parse(localStorage.getItem(accountStorageKey) ?? 'null')).toContain('my-app-test')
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

  it('uses registration values returned by the backend after an update', async () => {
    modifyRegistration.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          applicationRegistration: { ...createRegistration(), repository: 'https://github.com/example/saved' },
        }),
    })
    const { result } = renderHook(() => useApplicationRegistration(createRegistration()))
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
    const { result } = renderHook(() => useApplicationRegistration(registration))
    act(() => result.current.setDraftRegistration({ ...registration, configurationItem: undefined }))

    await act(async () => {
      expect(await result.current.submitRegistration()).toBe(false)
    })

    expect(result.current.registrationError?.cause).toBe('Select a configuration item before saving.')
    expect(modifyRegistration).not.toHaveBeenCalled()
  })
})
