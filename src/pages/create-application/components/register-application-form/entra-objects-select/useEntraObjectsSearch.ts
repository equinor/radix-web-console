import { debounce } from 'lodash-es'
import { useMemo } from 'react'
import { warningToast } from '../../../../../components/global-top-nav/styled-toaster'
import { useLazySearchAdGroupsQuery, useLazySearchAdServicePrincipalsQuery } from '../../../../../store/ms-graph-api'
import { MAX_RESULTS, MIN_SEARCH_LENGTH, SEARCH_DEBOUNCE_MS } from './entraObjectsSelect.const'
import type { LoadOptionsCallback } from './entraObjectsSelect.types'

export const useEntraObjectsSearch = () => {
  const [searchGroups, { isFetching: isSearchingGroups }] = useLazySearchAdGroupsQuery()
  const [searchServicePrincipals, { isFetching: isSearchingServicePrincipals }] =
    useLazySearchAdServicePrincipalsQuery()

  // Debounce the whole load so each callback belongs to the request it triggered.
  const loadOptionsDebounced = useMemo(
    () =>
      debounce((searchText: string, callback: LoadOptionsCallback) => {
        Promise.all([
          searchGroups({ displayName: searchText, limit: MAX_RESULTS }).unwrap(),
          searchServicePrincipals({ displayName: searchText, limit: MAX_RESULTS }).unwrap(),
        ])
          .then(([groups, servicePrincipals]) => {
            callback([
              { label: 'Groups', options: groups.value.map((group) => ({ ...group, type: 'Group' as const })) },
              {
                label: 'Service Principals',
                options: servicePrincipals.value.map((servicePrincipal) => ({
                  ...servicePrincipal,
                  type: 'ServicePrincipal' as const,
                })),
              },
            ])
          })
          .catch(() => {
            warningToast('Error searching Entra ID')
            callback([])
          })
      }, SEARCH_DEBOUNCE_MS),
    [searchGroups, searchServicePrincipals]
  )

  const loadSelectOptions = (searchText: string, callback: LoadOptionsCallback) => {
    if (searchText.length < MIN_SEARCH_LENGTH) {
      callback([])
      return
    }
    loadOptionsDebounced(searchText, callback)
  }

  return { loadSelectOptions, isSearching: isSearchingGroups || isSearchingServicePrincipals }
}
