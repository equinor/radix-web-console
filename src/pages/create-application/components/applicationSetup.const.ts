import { SETUP_STEP_IDS } from '../createApplication.const'

export const APPLICATION_SETUP_STEPS = [
  { id: SETUP_STEP_IDS.registration, title: 'Register Application', titleShort: 'Register' },
  { id: SETUP_STEP_IDS.deployKey, title: 'Add Deploy Key', skipCheckMark: true },
  { id: SETUP_STEP_IDS.webhook, title: '(Optional) Add Webhook', skipCheckMark: true },
  { id: SETUP_STEP_IDS.applyConfig, title: 'Apply your Radix Config', titleShort: 'Apply Config' },
] as const

export const SETUP_STEP_INDEX = { registration: 0, deployKey: 1, webhook: 2, applyConfig: 3 } as const
