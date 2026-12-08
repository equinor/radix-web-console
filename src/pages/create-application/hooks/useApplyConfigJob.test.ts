import { renderHook } from '@testing-library/react'
import type { JobSummary } from '../../../store/radix-api'
import { useApplyConfigJob, WAITING_FOR_FINISH } from './useApplyConfigJob'

const { getApplicationJob } = vi.hoisted(() => ({ getApplicationJob: vi.fn() }))

vi.mock('../../../store/radix-api', () => ({
  useGetApplicationJobQuery: getApplicationJob,
  useTriggerPipelineApplyConfigMutation: () => [vi.fn(), { isLoading: false }],
}))

const initialRunningJob: JobSummary = {
  name: 'apply-123',
  pipeline: 'apply-config',
  status: 'Running',
  triggeredFromWebhook: false,
}

describe('useApplyConfigJob', () => {
  beforeEach(() => {
    getApplicationJob.mockReset()
  })

  it('polls an existing unfinished apply-config job', () => {
    getApplicationJob.mockReturnValue({ currentData: undefined, isError: false })

    renderHook(() => useApplyConfigJob('example', initialRunningJob))

    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: initialRunningJob.name },
      { skip: false, pollingInterval: WAITING_FOR_FINISH }
    )
  })

  it('stops polling an existing apply-config job once it finishes', () => {
    getApplicationJob.mockReturnValue({
      currentData: { ...initialRunningJob, status: 'Succeeded' },
      isError: false,
    })

    const { result } = renderHook(() => useApplyConfigJob('example', initialRunningJob))

    expect(result.current.status).toBe('succeeded')
    expect(getApplicationJob).toHaveBeenLastCalledWith(
      { appName: 'example', jobName: initialRunningJob.name },
      { skip: true, pollingInterval: WAITING_FOR_FINISH }
    )
  })

})
