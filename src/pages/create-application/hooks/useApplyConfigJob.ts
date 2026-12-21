import { useEffect, useState } from 'react'
import {
  type JobSummary,
  radixApi,
  useGetApplicationJobQuery,
  useTriggerPipelineApplyConfigMutation,
} from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import { APPLY_CONFIG_JOB_POLLING_INTERVAL_MS, type SimplifiedApplyConfigJobStatus } from './applyConfigJob.const'
import { getApplyConfigJobStatus, isApplyConfigJobFinished } from './applyConfigJob.utils'

/**
 * Hook for managing the apply config job for a given application.
 * Tracks the job status, handles polling, and provides a function to trigger the job.
 */
export const useApplyConfigJob = (appName: string, existingApplyConfigJob?: JobSummary) => {
  const [trackedJob, setTrackedJob] = useState(existingApplyConfigJob)
  const [applyError, setApplyError] = useState<{ cause: unknown }>()
  const [triggerApplyConfig, { isLoading: isApplying }] = useTriggerPipelineApplyConfigMutation()
  const [refreshApplication] = radixApi.endpoints.getApplication.useLazyQuery({})

  const {
    currentData: polledJob,
    isError: isJobError,
    error: jobError,
  } = useGetApplicationJobQuery(
    { appName, jobName: trackedJob?.name ?? '' },
    {
      skip: !trackedJob?.name || isApplyConfigJobFinished(trackedJob.status),
      pollingInterval: APPLY_CONFIG_JOB_POLLING_INTERVAL_MS,
    }
  )
  const latestJob = trackedJob ? { ...trackedJob, status: polledJob?.status ?? trackedJob.status } : undefined
  const status: SimplifiedApplyConfigJobStatus = getApplyConfigJobStatus(latestJob)
  // Covers both the trigger request being in flight and the pipeline job running
  const isInProgress = isApplying || status === 'in-progress'

  useEffect(() => {
    if (trackedJob && !isApplyConfigJobFinished(trackedJob.status) && isApplyConfigJobFinished(polledJob?.status)) {
      setTrackedJob({ ...trackedJob, status: polledJob?.status })
    }
  }, [trackedJob, polledJob?.status])

  const applyConfig = async () => {
    setApplyError(undefined)
    try {
      const newJob = await triggerApplyConfig({
        appName,
        pipelineParametersApplyConfig: { deployExternalDNS: false },
      }).unwrap()

      if (!newJob.name) throw new Error('The pipeline job response did not include a name.')
      setTrackedJob(newJob)
      // TODO: Look at tag invalidation
      // The store has no tag invalidation, so refresh the cached application to include the new job
      await refreshApplication({ appName })
    } catch (error) {
      setApplyError({ cause: error })
    }
  }

  return {
    status,
    latestJob,
    isInProgress,
    applyConfig,
    applyErrorMessage: applyError ? (getFetchErrorMessage(applyError.cause) ?? 'Unknown error') : undefined,
    jobErrorMessage: isJobError ? (getFetchErrorMessage(jobError) ?? 'Unknown error') : undefined,
  }
}
