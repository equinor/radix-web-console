import { useState } from 'react'
import { AsyncSelectField } from '../../../../../components/async-select-field/AsyncSelectField'
import { Banner } from '../../../../../components/banner/Banner'
import { UnknownADGroupsAlert } from '../../../../../components/component/unknown-ad-groups-alert'
import { useGetAdGroupsQuery, useGetAdServicePrincipalQuery } from '../../../../../store/ms-graph-api'
import { getFetchErrorMessage } from '../../../../../store/utils/parse-errors'
import { EntraObjectOptionLabel } from './EntraObjectOptionLabel'
import type { EntraObjectGroup, EntraObjectOption, EntraObjectsSelection } from './entraObjectsSelect.types'
import { toEntraObjectOptions, toEntraObjectsSelection } from './entraObjectsSelect.utils'
import { useEntraObjectsSearch } from './useEntraObjectsSearch'

interface EntraObjectsSelectProps {
  readonly name?: string
  readonly label: string
  /** Entra group ids */
  readonly adGroups: string[]
  /** Entra service principal ids */
  readonly adUsers: string[]
  readonly onChange: (selection: EntraObjectsSelection) => void
  readonly disabled?: boolean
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

  const { loadSelectOptions, isSearching } = useEntraObjectsSearch()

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
  const unknownSelection = toEntraObjectsSelection(unknownOptions)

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
        isLoading={isResolvingStoredIds || isSearching}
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
        <UnknownADGroupsAlert unknownADGroups={unknownSelection.adGroups} unknownADUsers={unknownSelection.adUsers} />
      )}
    </>
  )
}
