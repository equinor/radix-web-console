import type { Job } from '../../store/radix-api'

type JobReason = Job['status']

export function getJobExecutionState(status: JobReason): string {
  switch (status) {
    case 'Waiting':
    case 'Queued':
      return 'Will execute'
    case 'Running':
      return 'Executing'
    case 'Stopping':
      return 'Stopping'
    case 'Failed':
    case 'Stopped':
    case 'StoppedNoChanges':
    case 'Succeeded':
      return 'Executed'
    case undefined:
      return 'unknown'
  }
}
