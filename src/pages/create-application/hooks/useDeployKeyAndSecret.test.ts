import { renderHook } from '@testing-library/react'
import { useDeployKeyAndSecret } from './useDeployKeyAndSecret'

const { useQueryState, useQuery } = vi.hoisted(() => ({
  useQueryState: vi.fn(),
  useQuery: vi.fn(),
}))

vi.mock('../../../store/radix-api', () => ({
  radixApi: { endpoints: { getDeployKeyAndSecret: { useQueryState, useQuery } } },
}))

describe('useDeployKeyAndSecret', () => {
  beforeEach(() => {
    useQueryState.mockReset()
    useQuery.mockReset()
    useQueryState.mockReturnValue({})
    useQuery.mockReturnValue({})
  })

  it('retries every second while the deploy key is unavailable', () => {
    renderHook(() => useDeployKeyAndSecret('example', true))

    expect(useQuery).toHaveBeenLastCalledWith(
      { appName: 'example' },
      { skip: false, pollingInterval: 1_000, refetchOnMountOrArgChange: true }
    )
  })

  it('stops polling when the query receives the deploy key', () => {
    const { rerender } = renderHook(() => useDeployKeyAndSecret('example', true))
    useQueryState.mockReturnValue({ currentData: { publicDeployKey: 'ssh-key' } })

    rerender()

    expect(useQuery).toHaveBeenLastCalledWith(
      { appName: 'example' },
      { skip: false, pollingInterval: 0, refetchOnMountOrArgChange: true }
    )
  })

  it('skips fetching before the application is registered', () => {
    renderHook(() => useDeployKeyAndSecret('example', false))

    expect(useQuery).toHaveBeenLastCalledWith(
      { appName: 'example' },
      { skip: true, pollingInterval: 1_000, refetchOnMountOrArgChange: true }
    )
  })

  it('resumes polling when switching to an application without a key', () => {
    useQueryState.mockReturnValue({ currentData: { publicDeployKey: 'ssh-key' } })
    const { rerender } = renderHook((appName: string) => useDeployKeyAndSecret(appName, true), {
      initialProps: 'first',
    })
    useQueryState.mockReturnValue({})

    rerender('second')

    expect(useQuery).toHaveBeenLastCalledWith(
      { appName: 'second' },
      { skip: false, pollingInterval: 1_000, refetchOnMountOrArgChange: true }
    )
  })
})
