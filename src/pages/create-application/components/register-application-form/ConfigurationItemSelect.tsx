import { debounce } from 'lodash-es'
import { useMemo, useState } from 'react'
import { AsyncSelectField } from '../../../../components/async-select-field/AsyncSelectField'
import { type Application, serviceNowApi, useGetApplicationQuery } from '../../../../store/service-now-api'
import { ConfigurationItemDetails } from './ConfigurationItemDetails'

const SEARCH_DEBOUNCE_MS = 300
const MIN_SEARCH_LENGTH = 3
const MAX_RESULTS = 10

interface ConfigurationItemSelectProps {
  name?: string
  /** ServiceNow appId of the currently selected configuration item */
  configurationItem?: number
  onChange: (configurationItem: Application | null) => void
  disabled?: boolean
}

export const ConfigurationItemSelect = (props: ConfigurationItemSelectProps) => {
  const { name, configurationItem, onChange, disabled } = props

  const [selectedItem, setSelectedItem] = useState<Application | null | undefined>(undefined)

  const [getApplications] = serviceNowApi.endpoints.getApplications.useLazyQuery()

  const hasConfigurationItem = Boolean(configurationItem)
  const { data: currentItem, isLoading: isLoadingCurrentItem } = useGetApplicationQuery(
    { appId: configurationItem ?? 0 },
    { skip: !hasConfigurationItem }
  )

  // Debounce the whole load so the callback belongs to the request it triggered;
  // lodash's debounce returns undefined for swallowed calls, so a debounced promise can't be awaited.
  const loadOptionsDebounced = useMemo(
    () =>
      debounce((searchText: string, callback: (options: Application[]) => void) => {
        getApplications({ name: searchText, limit: MAX_RESULTS })
          .unwrap()
          .then((applications) => callback(applications))
          .catch(() => callback([]))
      }, SEARCH_DEBOUNCE_MS),
    [getApplications]
  )

  const loadSelectOptions = (searchText: string, callback: (options: Application[]) => void) => {
    if (searchText.length < MIN_SEARCH_LENGTH) {
      callback([])
      return
    }
    loadOptionsDebounced(searchText, callback)
  }

  const onInputValueChange = (configurationItem: Application | null) => {
    setSelectedItem(configurationItem)
    onChange(configurationItem)
  }

  // Show the stored item until the user picks or clears (null) a value themselves
  const hasUserChangedSelection = selectedItem !== undefined
  const displayedItem = hasUserChangedSelection ? selectedItem : (currentItem ?? null)

  return (
    <AsyncSelectField<Application>
      label="Configuration item"
      helperText="Application from Business Applications Inventory"
      placeholder="Type at least 3 characters to search"
      name={name}
      value={displayedItem}
      onChange={onInputValueChange}
      loadOptions={loadSelectOptions}
      getOptionLabel={(application) => application.name}
      getOptionValue={(application) => String(application.appId)}
      renderInfoPopoverContent={(application) => <ConfigurationItemDetails configurationItem={application} />}
      isClearable
      isDisabled={disabled}
      isLoading={isLoadingCurrentItem}
    />
  )
}
