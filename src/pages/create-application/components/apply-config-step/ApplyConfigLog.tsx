import { Typography } from '@equinor/eds-core-react'
import AsyncResource from '../../../../components/async-resource/async-resource'
import { type Step, useGetApplicationJobQuery } from '../../../../store/radix-api'
import { getStepKey } from '../../../pipeline-job/components/pipeline-job-step-list/pipelineJobStepList.utils'
import { FailedApplyConfigStepLog } from './FailedApplyConfigStepLog'

const isFailedStep = (step: Step) => step.status === 'Failed'

interface ApplyConfigLogProps {
  readonly appName: string
  readonly jobName: string
}

export const ApplyConfigLog = (props: ApplyConfigLogProps) => {
  const { appName, jobName } = props

  const { currentData: job, ...jobState } = useGetApplicationJobQuery(
    { appName, jobName },
    { refetchOnMountOrArgChange: true }
  )
  const failedSteps = job?.steps?.filter(isFailedStep) ?? []
  const isLoadingJob = jobState.isLoading || (!job && jobState.isFetching)

  return (
    <AsyncResource asyncState={{ ...jobState, isLoading: isLoadingJob }}>
      {failedSteps.length === 0 && <Typography>No logs are available.</Typography>}

      {failedSteps.map((step) => (
        <FailedApplyConfigStepLog key={getStepKey(step)} appName={appName} jobName={jobName} step={step} />
      ))}
    </AsyncResource>
  )
}
