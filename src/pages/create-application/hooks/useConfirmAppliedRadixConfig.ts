import { hasAppliedRadixConfig } from '../../../domain/radix-config/radixConfig.utils'
import { usePollQueryUntil } from '../../../hooks/usePollQueryUntil'
import { radixApi } from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import { APPLY_CONFIG_JOB_POLLING_INTERVAL_MS, type SimplifiedApplyConfigJobStatus } from './applyConfigJob.const'

/**
 * After registration and a successful apply-config job, refresh and poll the application until its environments
 * appear. This confirms setup is complete before navigating to the application page.
 * If this is not done, the user might navigate experience that the application page is cached as "setup not complete".
 *
 * Query errors are reported while polling continues, so transient failures can recover.
 */
export const useConfirmAppliedRadixConfig = (
  appName: string,
  isRegistered: boolean,
  applyConfigStatus: SimplifiedApplyConfigJobStatus
) => {
  const shouldCheckApplication = isRegistered && applyConfigStatus === 'succeeded'
  const { query: applicationState, hasDesiredResult } = usePollQueryUntil(
    radixApi.endpoints.getApplication,
    { appName },
    {
      skip: !shouldCheckApplication,
      intervalMs: APPLY_CONFIG_JOB_POLLING_INTERVAL_MS,
      isReady: hasAppliedRadixConfig,
      retryOnError: true,
    }
  )

  return {
    isApplySucceeded: hasDesiredResult && !applicationState.isFetching && !applicationState.isError,
    applicationErrorMessage: applicationState.isError ? getFetchErrorMessage(applicationState.error) : undefined,
  }
}
