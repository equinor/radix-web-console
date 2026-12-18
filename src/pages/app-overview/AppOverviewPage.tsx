import { Typography } from '@equinor/eds-core-react'
import { Alert } from '../../components/alert'
import ApplicationCost from '../../components/application-cost'
import { FutureApplicationCost } from '../../components/application-future-cost'
import AsyncResource from '../../components/async-resource/async-resource'
import { DefaultAppAlias } from '../../components/component/default-app-alias'
import { DNSAliases } from '../../components/component/dns-aliases'
import { EnvironmentCardList } from '../../components/environment-card-list/EnvironmentCardList'
import { PipelineJobsTable } from '../../components/pipeline-jobs-table/PipelineJobsTable'
import { pollingInterval } from '../../store/defaults'
import { useGetApplicationQuery } from '../../store/radix-api'
import { configVariables } from '../../utils/config'
import { withRouteParams } from '../../utils/router'

const LATEST_JOBS_LIMIT = 5
const DEFAULT_INACTIVE_DAYS_BEFORE_STOP = 7
const DEFAULT_INACTIVE_DAYS_BEFORE_DELETION = 28

function AppOverviewPage({ appName }: { appName: string }) {
  const [clusterName, cluster] =
    Object.entries(configVariables.CLUSTERS).find(([, { baseUrl }]) => baseUrl === configVariables.RADIX_DNS_ZONE) ?? []
  const isLifecycled = cluster?.isLifecycled ?? false
  const inactiveDaysBeforeStop = cluster?.inactiveDaysBeforeStop ?? DEFAULT_INACTIVE_DAYS_BEFORE_STOP
  const inactiveDaysBeforeDeletion = cluster?.inactiveDaysBeforeDeletion ?? DEFAULT_INACTIVE_DAYS_BEFORE_DELETION
  const inactiveDaysFromStopToDeletion = inactiveDaysBeforeDeletion - inactiveDaysBeforeStop

  const { data: application, ...state } = useGetApplicationQuery({ appName }, { skip: !appName, pollingInterval })

  const { appAlias, dnsAliases, dnsExternalAliases, jobs } = application ?? {}

  return (
    <main className="grid grid--gap-medium">
      <AsyncResource asyncState={state}>
        {isLifecycled && (
          <Alert type="warning">
            <Typography>
              Applications in {clusterName} that have not had any deployments or been restarted in the last{' '}
              {inactiveDaysBeforeStop} days will be stopped. The application will be automatically deleted after another{' '}
              {inactiveDaysFromStopToDeletion} days of inactivity.
            </Typography>
          </Alert>
        )}

        <div className="grid grid--gap-medium grid--overview-columns">
          <ApplicationCost appName={appName} />
          <FutureApplicationCost appName={appName} />
        </div>

        {appAlias && <DefaultAppAlias appName={appName} appAlias={appAlias} />}
        {dnsAliases && <DNSAliases appName={appName} dnsAliases={dnsAliases} title={'DNS aliases'} />}
        {DNSAliases && <DNSAliases appName={appName} dnsAliases={dnsExternalAliases} title={'DNS external aliases'} />}

        <div className="grid grid--gap-small">
          <Typography variant="h4">Environments</Typography>
          {application && <EnvironmentCardList application={application} />}
        </div>

        <PipelineJobsTable appName={appName} jobs={jobs} limit={LATEST_JOBS_LIMIT} />
      </AsyncResource>
    </main>
  )
}
export default withRouteParams(AppOverviewPage)
