import type { JobSummary } from '../../../store/radix-api'

export const APPLY_CONFIG_JOB_STATUSES = {
  Queued: 'in-progress',
  Waiting: 'in-progress',
  Running: 'in-progress',
  Stopping: 'in-progress',
  Failed: 'failed',
  Stopped: 'failed',
  StoppedNoChanges: 'failed',
  Succeeded: 'succeeded',
} as const satisfies Readonly<Record<NonNullable<JobSummary['status']>, 'in-progress' | 'failed' | 'succeeded'>>
