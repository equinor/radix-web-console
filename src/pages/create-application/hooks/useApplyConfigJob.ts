import { useEffect, useState } from 'react'
import { pollingInterval } from '../../../store/defaults'
import {
  type JobSummary,
  useGetApplicationJobQuery,
  useTriggerPipelineApplyConfigMutation,
} from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'

/**
 * What a job status means for the onboarding prompt specifically. A stopped job is shown as failed
 * because, for the user, the outcome is the same.
 */
const JOB_STATUS_TO_PROMPT_STATUS: Readonly<Record<NonNullable<JobSummary['status']>, ApplyConfigPromptStatus>> = {
  Queued: 'in-progress',
  Waiting: 'in-progress',
  Running: 'in-progress',
  Stopping: 'in-progress',
  Failed: 'failed',
  Stopped: 'failed',
  StoppedNoChanges: 'failed',
  Succeeded: 'not-started',
}

/** Decides what the prompt should say based on the most recent pipeline job. Only meaningful while the config is not applied. */
export const getApplyConfigPromptStatus = (latestJob?: JobSummary): ApplyConfigPromptStatus => {
  if (!latestJob?.status) return 'not-started'
  return JOB_STATUS_TO_PROMPT_STATUS[latestJob.status] ?? 'not-started'
}

export type ApplyConfigPromptStatus = 'not-started' | 'in-progress' | 'failed' | 'succeeded'

const isJobFinished = (status: JobSummary['status']) =>
  status === 'Succeeded' || status === 'Failed' || status === 'Stopped' || status === 'StoppedNoChanges'

export const useApplyConfigJob = (appName: string, initialApplyJob?: JobSummary) => {
  const [initialJob] = useState(initialApplyJob)
  const [submittedJob, setSubmittedJob] = useState<JobSummary>()
  const [applyError, setApplyError] = useState<{ cause: unknown }>()
  const [triggerApplyConfig, { isLoading: isApplying }] = useTriggerPipelineApplyConfigMutation()

  const trackedJob = submittedJob ?? initialJob
  const {
    currentData: job,
    isError: isJobError,
    error: jobError,
  } = useGetApplicationJobQuery(
    { appName, jobName: submittedJob?.name ?? '' },
    {
      skip: !submittedJob?.name || isJobFinished(submittedJob.status),
      pollingInterval,
    }
  )
  const latestJob = trackedJob
    ? { ...trackedJob, status: submittedJob ? (job?.status ?? trackedJob.status) : trackedJob.status }
    : undefined
  const isApplySucceeded = latestJob?.status === 'Succeeded'

  useEffect(() => {
    if (submittedJob && !isJobFinished(submittedJob.status) && isJobFinished(job?.status)) {
      setSubmittedJob({ ...submittedJob, status: job?.status })
    }
  }, [submittedJob, job?.status])

  let status: ApplyConfigPromptStatus = getApplyConfigPromptStatus(latestJob)
  if (isApplySucceeded) {
    status = 'succeeded'
  } else if (latestJob && !latestJob.status) {
    status = 'in-progress'
  }

  let jobErrorMessage: string | undefined
  if (isJobError) {
    jobErrorMessage = getFetchErrorMessage(jobError) ?? 'Unknown error'
  }

  const applyConfig = async () => {
    setApplyError(undefined)
    try {
      const newJob = await triggerApplyConfig({
        appName,
        pipelineParametersApplyConfig: { deployExternalDNS: false },
      }).unwrap()
      console.log(newJob)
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
    isApplySucceeded,
    isTrackingSubmittedJob: Boolean(submittedJob),
    applyConfig,
    applyErrorMessage: applyError ? (getFetchErrorMessage(applyError.cause) ?? 'Unknown error') : undefined,
    jobErrorMessage,
  }
}
