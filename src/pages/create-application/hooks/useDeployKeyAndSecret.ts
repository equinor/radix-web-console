import { radixApi } from '../../../store/radix-api'

const DEPLOY_KEY_POLLING_INTERVAL_MS = 1_000 // Every second

/**
 * Hook to fetch the deploy key and secret for a given application.
 * Polls for the deploy key until it is available.
 */
export const useDeployKeyAndSecret = (appName: string, isRegistered: boolean) => {
  const args = { appName }
  const skip = !isRegistered
  const { currentData: secrets } = radixApi.endpoints.getDeployKeyAndSecret.useQueryState(args, { skip })

  return radixApi.endpoints.getDeployKeyAndSecret.useQuery(args, {
    skip,
    pollingInterval: secrets?.publicDeployKey ? 0 : DEPLOY_KEY_POLLING_INTERVAL_MS,
    refetchOnMountOrArgChange: true,
  })
}
