import type { JobSummary } from '../../../store/radix-api'

/**
 * Simplified status of an apply config job.
 * Converts the detailed API job status into a simplified status relevant for UI.
 */
export type SimplifiedApplyConfigJobStatus = 'not-started' | 'in-progress' | 'failed' | 'succeeded' | 'stopped'

export const APPLY_CONFIG_JOB_STATUSES = {
  Queued: 'in-progress',
  Waiting: 'in-progress',
  Running: 'in-progress',
  Stopping: 'in-progress',
  Failed: 'failed',
  Stopped: 'stopped',
  StoppedNoChanges: 'stopped',
  Succeeded: 'succeeded',
} as const satisfies Readonly<Record<NonNullable<JobSummary['status']>, SimplifiedApplyConfigJobStatus>>

export const APPLY_CONFIG_JOB_POLLING_INTERVAL_MS = 5_000 as const
