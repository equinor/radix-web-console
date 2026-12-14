import { debounce } from 'lodash-es'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLazySearchAdGroupsQuery, useLazySearchAdServicePrincipalsQuery } from '../../../store/ms-graph-api'
import type { LoadOptionsCallback } from './entraObjectsSelect.types'

const SEARCH_DEBOUNCE_MS = 500
const MIN_SEARCH_LENGTH = 3
const MAX_RESULTS = 10

export const useEntraObjectsSearch = () => {
  const [searchError, setSearchError] = useState<{ cause: unknown }>()
  const searchRequestId = useRef(0)
  const [searchGroups, { isFetching: isSearchingGroups }] = useLazySearchAdGroupsQuery()
  const [searchServicePrincipals, { isFetching: isSearchingServicePrincipals }] =
    useLazySearchAdServicePrincipalsQuery()

  // Debounce the whole load so each callback belongs to the request it triggered.
  const loadOptionsDebounced = useMemo(
    () =>
      debounce((searchText: string, requestId: number, callback: LoadOptionsCallback) => {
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
          .catch((error: unknown) => {
            if (requestId === searchRequestId.current) setSearchError({ cause: error })
            callback([])
          })
      }, SEARCH_DEBOUNCE_MS),
    [searchGroups, searchServicePrincipals]
  )

  useEffect(
    () => () => {
      searchRequestId.current += 1
      loadOptionsDebounced.cancel()
    },
    [loadOptionsDebounced]
  )

  const loadSelectOptions = (searchText: string, callback: LoadOptionsCallback) => {
    const requestId = ++searchRequestId.current
    setSearchError(undefined)

    if (searchText.length < MIN_SEARCH_LENGTH) {
      loadOptionsDebounced.cancel()
      callback([])
      return
    }

    loadOptionsDebounced(searchText, requestId, callback)
  }

  return { loadSelectOptions, isSearching: isSearchingGroups || isSearchingServicePrincipals, searchError }
}
