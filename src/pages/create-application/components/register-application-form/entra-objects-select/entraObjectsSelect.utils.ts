import type { EntraItem } from '../../../../../store/ms-graph-api'
import type { EntraObjectOption, EntraObjectsSelection, EntraObjectType } from './entraObjectsSelect.types'

/** Builds select options from stored ids, marking ids that Entra could not resolve */
export const toEntraObjectOptions = (
  ids: string[],
  resolvedItems: EntraItem[] | undefined,
  type: EntraObjectType,
  isResolving: boolean
): EntraObjectOption[] =>
  ids.map((id) => {
    const resolvedItem = resolvedItems?.find((item) => item.id === id)
    return { id, displayName: resolvedItem?.displayName ?? id, type, isUnknown: !isResolving && !resolvedItem }
  })

export const toEntraObjectsSelection = (options: readonly EntraObjectOption[]): EntraObjectsSelection => ({
  adGroups: options.filter((option) => option.type === 'Group').map((option) => option.id),
  adUsers: options.filter((option) => option.type === 'ServicePrincipal').map((option) => option.id),
})
