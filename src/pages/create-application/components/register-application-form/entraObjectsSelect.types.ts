import type { EntraItem } from '../../../../store/ms-graph-api'

export type EntraObjectType = 'Group' | 'ServicePrincipal'

export type EntraObjectOption = EntraItem & {
  type: EntraObjectType
  /** The id is stored on the registration but no longer resolves in Entra */
  isUnknown?: boolean
}

export type EntraObjectsSelection = {
  adGroups: string[]
  adUsers: string[]
}
