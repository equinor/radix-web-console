import { Accordion, Typography } from '@equinor/eds-core-react'
import { StreamingLog } from '../../../components/code/log'
import { usePipelineJobStepLogs } from '../../../hooks/usePipelineStepLogs'
import type { Step } from '../../../store/radix-api'
import { HistoricalLog } from './HistoricalLog'

import '../style.css'
import AsyncResource from '../../../components/async-resource/async-resource'

interface StepLogsProps {
  appName: string
  jobName: string
  step: Pick<Step, 'name'>
}

export const JobStepLogs = (props: StepLogsProps) => {
  const { appName, jobName, step } = props
  const log = usePipelineJobStepLogs(appName, jobName, step.name)

  return (
    <Accordion className="accordion elevated" chevronPosition="right">
      <Accordion.Item isExpanded>
        <Accordion.Header>
          <Accordion.HeaderTitle>
            <Typography variant="h4">Log</Typography>
          </Accordion.HeaderTitle>
        </Accordion.Header>
        <Accordion.Panel>
          {log.isHistorical ? (
            <HistoricalLog appName={appName} jobName={jobName} step={step} />
          ) : (
            <AsyncResource asyncState={log.state}>
              <StreamingLog
                eventStreamUrl={log.eventStreamUrl}
                copy
                download
                downloadCb={log.downloadLog}
              />
            </AsyncResource>
          )}
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
