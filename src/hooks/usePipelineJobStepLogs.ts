import { getPipelineJobStepLogsStreamUrl } from '../store/eventstream-log-api'
import { radixApi, useGetPipelineJobStepLogsQuery } from '../store/radix-api'
import { getFetchErrorCode } from '../store/utils/parse-errors'

/**
 * Hook for fetching and streaming logs of a specific pipeline job step (not subpipelines/Tekton steps)
 * Provides different parts of the application same logic for highlighting need for historical logs.
 */
export const usePipelineJobStepLogs = (appName: string, jobName: string, stepName: string) => {
  const [getLog] = radixApi.endpoints.getPipelineJobStepLogs.useLazyQuery()
  const state = useGetPipelineJobStepLogsQuery(
    { appName, jobName, stepName, lines: '1' },
    { skip: !appName || !jobName || !stepName, pollingInterval: 0 }
  )

  return {
    state,
    isHistorical: state.isError && getFetchErrorCode(state.error) === 404,
    eventStreamUrl: getPipelineJobStepLogsStreamUrl(appName, jobName, stepName),
    downloadLog: () => getLog({ appName, jobName, stepName, file: 'true' }, false).unwrap(),
  }
}
