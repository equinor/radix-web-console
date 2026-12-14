import { hasAppliedRadixConfig } from '../../../domain/radix-config/radixConfig.utils'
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
  const applicationArgs = { appName }

  // Read the cache separately so polling can stop as soon as environments appear.
  const { currentData: cachedApplication, isError: isCachedApplicationError } =
    radixApi.endpoints.getApplication.useQueryState(applicationArgs, { skip: !shouldCheckApplication })

  const hasAppliedConfig = cachedApplication ? hasAppliedRadixConfig(cachedApplication) : false
  const applicationState = radixApi.endpoints.getApplication.useQuery(applicationArgs, {
    skip: !shouldCheckApplication,
    pollingInterval: hasAppliedConfig && !isCachedApplicationError ? 0 : APPLY_CONFIG_JOB_POLLING_INTERVAL_MS,
    refetchOnMountOrArgChange: true,
  })

  return {
    isApplySucceeded:
      shouldCheckApplication && hasAppliedConfig && !applicationState.isFetching && !applicationState.isError,
    applicationErrorMessage: applicationState.isError ? getFetchErrorMessage(applicationState.error) : undefined,
  }
}
