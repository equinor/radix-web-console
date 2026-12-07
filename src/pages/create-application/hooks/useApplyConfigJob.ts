import { useEffect, useState } from 'react'
import { pollingInterval } from '../../../store/defaults'
import {
  type JobSummary,
  useGetApplicationJobQuery,
  useTriggerPipelineApplyConfigMutation,
} from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import { getApplyConfigJobStatus, isApplyConfigJobFinished } from './applyConfigJob.utils'

export const useApplyConfigJob = (appName: string, initialApplyJob?: JobSummary) => {
  const [initialJob] = useState(initialApplyJob)
  const [submittedJob, setSubmittedJob] = useState<JobSummary>()
  const [applyError, setApplyError] = useState<{ cause: unknown }>()
  const [triggerApplyConfig, { isLoading: isApplying }] = useTriggerPipelineApplyConfigMutation()

  const {
    currentData: polledJob,
    isError: isJobError,
    error: jobError,
  } = useGetApplicationJobQuery(
    { appName, jobName: submittedJob?.name ?? '' },
    {
      skip: !submittedJob?.name || isApplyConfigJobFinished(submittedJob.status),
      pollingInterval,
    }
  )
  const latestJob = submittedJob ? { ...submittedJob, status: polledJob?.status ?? submittedJob.status } : initialJob
  const status = getApplyConfigJobStatus(latestJob)

  useEffect(() => {
    if (submittedJob && !isApplyConfigJobFinished(submittedJob.status) && isApplyConfigJobFinished(polledJob?.status)) {
      setSubmittedJob({ ...submittedJob, status: polledJob?.status })
    }
  }, [submittedJob, polledJob?.status])

  const applyConfig = async () => {
    setApplyError(undefined)
    try {
      const newJob = await triggerApplyConfig({
        appName,
        pipelineParametersApplyConfig: { deployExternalDNS: false },
      }).unwrap()

      if (!newJob.name) throw new Error('The pipeline job response did not include a name.')
      setSubmittedJob(newJob)
    } catch (error) {
      setApplyError({ cause: error })
    }
  }

  return {
    status,
    latestJob,
    isApplying,
    isTrackingSubmittedJob: Boolean(submittedJob),
    applyConfig,
    applyErrorMessage: applyError ? (getFetchErrorMessage(applyError.cause) ?? 'Unknown error') : undefined,
    jobErrorMessage: isJobError ? (getFetchErrorMessage(jobError) ?? 'Unknown error') : undefined,
  }
}
