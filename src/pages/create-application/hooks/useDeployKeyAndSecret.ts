import { usePollQueryUntil } from '../../../hooks/usePollQueryUntil'
import { type DeployKeyAndSecret, radixApi } from '../../../store/radix-api'

const DEPLOY_KEY_POLLING_INTERVAL_MS = 1_000 // Every second

/**
 * Hook to fetch the deploy key and secret for a given application.
 * Polls for the deploy key until it is available.
 */
export const useDeployKeyAndSecret = (appName: string, isRegistered: boolean) => {
  const { query } = usePollQueryUntil(
    radixApi.endpoints.getDeployKeyAndSecret,
    { appName },
    {
      skip: !isRegistered,
      intervalMs: DEPLOY_KEY_POLLING_INTERVAL_MS,
      isReady: (secrets: DeployKeyAndSecret) => Boolean(secrets.publicDeployKey),
    }
  )

  return query
}
