import { renderHook } from '@testing-library/react'
import { useConfirmAppliedRadixConfig } from './useConfirmAppliedRadixConfig'

const { getApplicationState, getApplication } = vi.hoisted(() => ({
  getApplicationState: vi.fn(),
  getApplication: vi.fn(),
}))

vi.mock('../../../store/radix-api', () => ({
  radixApi: { endpoints: { getApplication: { useQueryState: getApplicationState, useQuery: getApplication } } },
}))

describe('useConfirmAppliedRadixConfig', () => {
  beforeEach(() => {
    getApplicationState.mockReset()
    getApplication.mockReset()
    getApplicationState.mockReturnValue({})
    getApplication.mockReturnValue({})
  })

  it('does not check the application before the apply-config job succeeds', () => {
    renderHook(() => useConfirmAppliedRadixConfig('example', true, 'in-progress'))

    expect(getApplication).toHaveBeenLastCalledWith({ appName: 'example' }, expect.objectContaining({ skip: true }))
  })

  it('continues polling after the job succeeds until environments appear', () => {
    getApplicationState.mockReturnValue({ currentData: { environments: [] } })
    renderHook(() => useConfirmAppliedRadixConfig('example', true, 'succeeded'))

    expect(getApplication).toHaveBeenLastCalledWith({ appName: 'example' }, expect.objectContaining({ skip: false }))
    expect(getApplication.mock.lastCall?.[1].pollingInterval).toBeGreaterThan(0)
  })

  it('stops polling when environments appear', () => {
    getApplicationState.mockReturnValue({ currentData: { environments: [{ name: 'dev' }] } })
    renderHook(() => useConfirmAppliedRadixConfig('example', true, 'succeeded'))

    expect(getApplication).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ pollingInterval: 0 })
    )
  })
})
