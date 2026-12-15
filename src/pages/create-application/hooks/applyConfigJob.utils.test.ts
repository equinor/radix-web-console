import { getApplyConfigJobStatus, isApplyConfigJobFinished } from './applyConfigJob.utils'

describe('apply config job status', () => {
  it.each(['Succeeded', 'Failed', 'Stopped', 'StoppedNoChanges'] as const)('marks %s as finished', (status) => {
    expect(isApplyConfigJobFinished(status)).toBe(true)
  })

  it.each(['Queued', 'Waiting', 'Running', 'Stopping', undefined] as const)('keeps %s unfinished', (status) => {
    expect(isApplyConfigJobFinished(status)).toBe(false)
  })

  it('keeps a job without a status in progress', () => {
    expect(getApplyConfigJobStatus({ name: 'job', pipeline: 'apply-config', triggeredFromWebhook: false })).toBe(
      'in-progress'
    )
  })
})
