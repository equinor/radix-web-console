import { Accordion, Typography } from '@equinor/eds-core-react'
import AsyncResource from '../../../../components/async-resource/async-resource'
import { StreamingLog } from '../../../../components/code/log'
import { usePipelineJobStepLogs } from '../../../../hooks/usePipelineJobStepLogs'
import type { Step } from '../../../../store/radix-api'
import { HistoricalLog } from '../../../step/components/HistoricalLog'

interface FailedApplyConfigStepLogProps {
  readonly appName: string
  readonly jobName: string
  readonly step: Step
}

export const FailedApplyConfigStepLog = (props: FailedApplyConfigStepLogProps) => {
  const { appName, jobName, step } = props

  const isValidStep = !!step.name && step.name !== 'sub-pipeline-step'
  const log = usePipelineJobStepLogs(appName, jobName, isValidStep ? step.name : '')

  if (!isValidStep) {
    return <Typography>Log details are unavailable for this pipeline step.</Typography>
  }

  return (
    <Accordion className="accordion elevated" chevronPosition="right">
      <Accordion.Item>
        <Accordion.Header>
          <Accordion.HeaderTitle>
            <Typography variant="h4" as="span">
              Execution Log
            </Typography>
          </Accordion.HeaderTitle>
        </Accordion.Header>
        <Accordion.Panel>
          {log.isHistorical ? (
            <HistoricalLog appName={appName} jobName={jobName} step={step} />
          ) : (
            <AsyncResource asyncState={log.state}>
              <StreamingLog eventStreamUrl={log.eventStreamUrl} copy download downloadCb={log.downloadLog} />
            </AsyncResource>
          )}
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
