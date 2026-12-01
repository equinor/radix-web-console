import { debounce } from 'lodash-es'
import { useMemo, useState } from 'react'
import type { GroupBase } from 'react-select'
import { AsyncSelectField } from '../../../../components/async-select-field/AsyncSelectField'
import { Banner } from '../../../../components/banner/Banner'
import { UnknownADGroupsAlert } from '../../../../components/component/unknown-ad-groups-alert'
import { warningToast } from '../../../../components/global-top-nav/styled-toaster'
import {
  useGetAdGroupsQuery,
  useGetAdServicePrincipalQuery,
  useLazySearchAdGroupsQuery,
  useLazySearchAdServicePrincipalsQuery,
} from '../../../../store/ms-graph-api'
import { getFetchErrorMessage } from '../../../../store/utils/parse-errors'
import { EntraObjectOptionLabel } from './EntraObjectOptionLabel'
import type { EntraObjectOption, EntraObjectsSelection } from './entraObjectsSelect.types'
import { toEntraObjectOptions, toEntraObjectsSelection } from './entraObjectsSelect.utils'

const SEARCH_DEBOUNCE_MS = 500
const MIN_SEARCH_LENGTH = 3
const MAX_RESULTS = 10

type EntraObjectGroup = GroupBase<EntraObjectOption>
type LoadOptionsCallback = (options: EntraObjectGroup[]) => void

interface EntraObjectsSelectProps {
  name?: string
  label: string
  /** Entra group ids */
  adGroups: string[]
  /** Entra service principal ids */
  adUsers: string[]
  onChange: (selection: EntraObjectsSelection) => void
  disabled?: boolean
}

export const EntraObjectsSelect = (props: EntraObjectsSelectProps) => {
  const { name, label, adGroups, adUsers, onChange, disabled } = props

  const [selectedOptions, setSelectedOptions] = useState<readonly EntraObjectOption[] | undefined>(undefined)

  const {
    currentData: resolvedGroups,
    isFetching: isFetchingGroups,
    isUninitialized: areGroupsUninitialized,
    isError: isGroupsError,
    error: groupsError,
  } = useGetAdGroupsQuery({ ids: adGroups })
  const {
    currentData: resolvedServicePrincipals,
    isFetching: isFetchingServicePrincipals,
    isUninitialized: areServicePrincipalsUninitialized,
    isError: isServicePrincipalsError,
    error: servicePrincipalsError,
  } = useGetAdServicePrincipalQuery({ ids: adUsers })
  const [searchGroups, { isFetching: isSearchingGroups }] = useLazySearchAdGroupsQuery()
  const [searchServicePrincipals, { isFetching: isSearchingServicePrincipals }] =
    useLazySearchAdServicePrincipalsQuery()

  const isResolvingGroups = isFetchingGroups || areGroupsUninitialized
  const isResolvingServicePrincipals = isFetchingServicePrincipals || areServicePrincipalsUninitialized
  const storedOptions = [
    ...toEntraObjectOptions(adGroups, resolvedGroups, 'Group', isResolvingGroups || isGroupsError),
    ...toEntraObjectOptions(
      adUsers,
      resolvedServicePrincipals,
      'ServicePrincipal',
      isResolvingServicePrincipals || isServicePrincipalsError
    ),
  ]
  const isResolvingStoredIds = isResolvingGroups || isResolvingServicePrincipals
  const unknownOptions = isResolvingStoredIds ? [] : storedOptions.filter((option) => option.isUnknown)

  // Debounce the whole load so the callback belongs to the request it triggered;
  // lodash's debounce returns undefined for swallowed calls, so a debounced promise can't be awaited.
  const loadOptionsDebounced = useMemo(
    () =>
      debounce((searchText: string, callback: LoadOptionsCallback) => {
        Promise.all([
          searchGroups({ displayName: searchText, limit: MAX_RESULTS }).unwrap(),
          searchServicePrincipals({ displayName: searchText, limit: MAX_RESULTS }).unwrap(),
        ])
          .then(([groups, servicePrincipals]) => {
            callback([
              { label: 'Groups', options: groups.value.map((item) => ({ ...item, type: 'Group' as const })) },
              {
                label: 'Service Principals',
                options: servicePrincipals.value.map((item) => ({ ...item, type: 'ServicePrincipal' as const })),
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

  const onSelectionChange = (options: readonly EntraObjectOption[]) => {
    setSelectedOptions(options)
    onChange(toEntraObjectsSelection(options))
  }

  // Show the stored objects until the user changes the selection themselves
  const hasUserChangedSelection = selectedOptions !== undefined
  const displayedOptions = hasUserChangedSelection ? selectedOptions : storedOptions

  return (
    <>
      <AsyncSelectField<EntraObjectOption, true, EntraObjectGroup>
        isMulti
        label={label}
        helperText="Entra ID groups and service principals. User authentication is your application's responsibility; it is not related to these Entra objects."
        name={name}
        value={displayedOptions}
        onChange={onSelectionChange}
        loadOptions={loadSelectOptions}
        getOptionLabel={(option) => option.displayName}
        getOptionValue={(option) => option.id}
        components={{ MultiValueLabel: EntraObjectOptionLabel }}
        noOptionsMessage={() => null}
        closeMenuOnSelect={false}
        placeholder="Type at least 3 characters to search"
        isDisabled={disabled}
        isLoading={isResolvingStoredIds || isSearchingGroups || isSearchingServicePrincipals}
      />
      {isGroupsError && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Could not load Entra groups.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(groupsError)}</Banner.Message>
          </Banner>
        </div>
      )}
      {isServicePrincipalsError && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Could not load Entra service principals.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(servicePrincipalsError)}</Banner.Message>
          </Banner>
        </div>
      )}
      {unknownOptions.length > 0 && (
        <UnknownADGroupsAlert
          unknownADGroups={unknownOptions.filter((option) => option.type === 'Group').map((option) => option.id)}
          unknownADUsers={unknownOptions
            .filter((option) => option.type === 'ServicePrincipal')
            .map((option) => option.id)}
        />
      )}
    </>
  )
}
