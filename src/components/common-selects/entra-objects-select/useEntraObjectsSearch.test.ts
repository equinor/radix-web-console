import { act, renderHook } from '@testing-library/react'
import { useEntraObjectsSearch } from './useEntraObjectsSearch'

const { searchGroups, searchServicePrincipals } = vi.hoisted(() => ({
  searchGroups: vi.fn(),
  searchServicePrincipals: vi.fn(),
}))

vi.mock('../../../store/ms-graph-api', () => ({
  useLazySearchAdGroupsQuery: () => [searchGroups, { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [searchServicePrincipals, { isFetching: false }],
}))

describe('useEntraObjectsSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    searchGroups.mockReset()
    searchServicePrincipals.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reports a search error and clears it when a new search starts', async () => {
    searchGroups.mockReturnValue({ unwrap: () => Promise.reject('Graph unavailable') })
    searchServicePrincipals.mockReturnValue({ unwrap: () => Promise.resolve({ value: [] }) })
    const { result } = renderHook(() => useEntraObjectsSearch())

    act(() => result.current.loadSelectOptions('group', vi.fn()))
    await act(async () => vi.advanceTimersByTimeAsync(500))
    expect(result.current.searchError?.cause).toBe('Graph unavailable')

    act(() => result.current.loadSelectOptions('gr', vi.fn()))
    expect(result.current.searchError).toBeUndefined()
  })

  it('cancels a pending search when input becomes too short', async () => {
    const { result } = renderHook(() => useEntraObjectsSearch())
    act(() => {
      result.current.loadSelectOptions('group', vi.fn())
      result.current.loadSelectOptions('gr', vi.fn())
    })
    await act(async () => vi.advanceTimersByTimeAsync(500))

    expect(searchGroups).not.toHaveBeenCalled()
  })
})
