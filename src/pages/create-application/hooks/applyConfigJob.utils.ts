import type { JobSummary } from '../../../store/radix-api'
import { APPLY_CONFIG_JOB_STATUSES, type SimplifiedApplyConfigJobStatus } from './applyConfigJob.const'

export const getApplyConfigJobStatus = (job?: JobSummary): SimplifiedApplyConfigJobStatus => {
  if (!job) return 'not-started'
  if (!job.status) return 'in-progress'
  return APPLY_CONFIG_JOB_STATUSES[job.status] ?? 'not-started'
}

export const isApplyConfigJobFinished = (status: JobSummary['status']) =>
  status === 'Succeeded' || status === 'Failed' || status === 'Stopped' || status === 'StoppedNoChanges'
