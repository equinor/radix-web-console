import type { JobSummary } from '../../../store/radix-api'
import { APPLY_CONFIG_JOB_STATUSES, type SimplifiedApplyConfigJobStatus } from './applyConfigJob.const'

export const getApplyConfigJobStatus = (job?: JobSummary): SimplifiedApplyConfigJobStatus => {
  if (!job) return 'not-started'
  if (!job.status) return 'in-progress'
  return APPLY_CONFIG_JOB_STATUSES[job.status] ?? 'not-started'
}

export const isApplyConfigJobFinished = (status: JobSummary['status']) =>
  status !== undefined && ['succeeded', 'failed', 'stopped'].includes(APPLY_CONFIG_JOB_STATUSES[status])
