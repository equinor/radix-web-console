export const SETUP_STEP_IDS = {
  registration: 'registration',
  deployKey: 'deploy-key',
  webhook: 'webhook',
  applyConfig: 'apply-config',
} as const

export const REGISTRATION_AVAILABILITY_TIMEOUT_MS = 30_000
export const REGISTRATION_POLL_INTERVAL_MS = 5000
