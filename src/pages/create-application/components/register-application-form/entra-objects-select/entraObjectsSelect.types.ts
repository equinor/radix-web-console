import type { GroupBase } from 'react-select'
import type { EntraItem } from '../../../../../store/ms-graph-api'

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

export type EntraObjectGroup = GroupBase<EntraObjectOption>
export type LoadOptionsCallback = (options: EntraObjectGroup[]) => void
