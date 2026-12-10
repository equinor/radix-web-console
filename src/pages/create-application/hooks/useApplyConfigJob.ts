import { useEffect, useState } from 'react'
import {
  type JobSummary,
  useGetApplicationJobQuery,
  useTriggerPipelineApplyConfigMutation,
} from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import type { SimplifiedApplyConfigJobStatus } from './applyConfigJob.const'
import { getApplyConfigJobStatus, isApplyConfigJobFinished } from './applyConfigJob.utils'

export const WAITING_FOR_FINISH = 5_000 as const

export const useApplyConfigJob = (appName: string, existingApplyConfigJob?: JobSummary) => {
  const [trackedJob, setTrackedJob] = useState(existingApplyConfigJob)
  const [applyError, setApplyError] = useState<{ cause: unknown }>()
  const [triggerApplyConfig, { isLoading: isApplying }] = useTriggerPipelineApplyConfigMutation()

  const {
    currentData: polledJob,
    isError: isJobError,
    error: jobError,
  } = useGetApplicationJobQuery(
    { appName, jobName: trackedJob?.name ?? '' },
    {
      skip: !trackedJob?.name || isApplyConfigJobFinished(trackedJob.status),
      pollingInterval: WAITING_FOR_FINISH,
    }
  )
  const latestJob = trackedJob ? { ...trackedJob, status: polledJob?.status ?? trackedJob.status } : undefined
  const status: SimplifiedApplyConfigJobStatus = getApplyConfigJobStatus(latestJob)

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
    } catch (error) {
      setApplyError({ cause: error })
    }
  }

  return {
    status,
    latestJob,
    isApplying,
    applyConfig,
    applyErrorMessage: applyError ? (getFetchErrorMessage(applyError.cause) ?? 'Unknown error') : undefined,
    jobErrorMessage: isJobError ? (getFetchErrorMessage(jobError) ?? 'Unknown error') : undefined,
  }
}
