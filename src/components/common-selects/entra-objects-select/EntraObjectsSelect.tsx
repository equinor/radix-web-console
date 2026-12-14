import { useState } from 'react'
import { useGetAdGroupsQuery, useGetAdServicePrincipalQuery } from '../../../store/ms-graph-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import { AsyncSelectField } from '../../async-select-field/AsyncSelectField'
import { Banner } from '../../banner/Banner'
import { UnknownADGroupsAlert } from '../../component/unknown-ad-groups-alert'
import { EntraObjectOptionLabel } from './EntraObjectOptionLabel'
import type { EntraObjectGroup, EntraObjectOption, EntraObjectsSelection } from './entraObjectsSelect.types'
import { toEntraObjectOptions, toEntraObjectsSelection } from './entraObjectsSelect.utils'
import { useEntraObjectsSearch } from './useEntraObjectsSearch'

interface EntraObjectsSelectProps {
  readonly name?: string
  readonly label: string
  readonly helperText?: string
  /** Entra group ids */
  readonly adGroups: string[]
  /** Entra service principal ids */
  readonly adUsers: string[]
  readonly onChange: (selection: EntraObjectsSelection) => void
  readonly disabled?: boolean
}

export const EntraObjectsSelect = (props: EntraObjectsSelectProps) => {
  const { name, label, helperText, adGroups, adUsers, onChange, disabled } = props

  const [knownOptions, setKnownOptions] = useState<Record<string, EntraObjectOption>>({})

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

  const { loadSelectOptions, isSearching, searchError } = useEntraObjectsSearch()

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
    setKnownOptions((currentOptions) => ({
      ...currentOptions,
      ...Object.fromEntries(options.map((option) => [option.id, option])),
    }))
    onChange(toEntraObjectsSelection(options))
  }

  const displayedOptions = storedOptions.map((option) => {
    const hasResolvedOption = !isResolvingStoredIds && !option.isUnknown
    return hasResolvedOption ? option : (knownOptions[option.id] ?? option)
  })

  return (
    <>
      <AsyncSelectField<EntraObjectOption, true, EntraObjectGroup>
        isMulti
        label={label}
        helperText={
          helperText ??
          "Entra ID groups and service principals. User authentication is your application's responsibility; it is not related to these Entra objects."
        }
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

      {searchError && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Could not search Entra ID.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(searchError.cause)}</Banner.Message>
          </Banner>
        </div>
      )}

      {unknownOptions.length > 0 && (
        <UnknownADGroupsAlert unknownADGroups={unknownSelection.adGroups} unknownADUsers={unknownSelection.adUsers} />
      )}
    </>
  )
}
