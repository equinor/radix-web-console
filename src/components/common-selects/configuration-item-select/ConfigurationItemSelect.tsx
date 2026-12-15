import { debounce } from 'lodash-es'
import { useEffect, useMemo, useRef, useState } from 'react'
import { type Application, serviceNowApi, useGetApplicationQuery } from '../../../store/service-now-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'
import { AsyncSelectField } from '../../async-select-field/AsyncSelectField'
import { Banner } from '../../banner/Banner'
import { ConfigurationItemDetails } from './ConfigurationItemDetails'

const SEARCH_DEBOUNCE_MS = 300
const MIN_SEARCH_LENGTH = 3
const MAX_RESULTS = 10

interface ConfigurationItemSelectProps {
  readonly name?: string
  /** ServiceNow appId of the currently selected configuration item */
  readonly configurationItem?: number
  readonly onChange: (configurationItem: Application | null) => void
  readonly disabled?: boolean
}

/**
 * Select component for choosing a ServiceNow configuration item from the Business Applications Inventory.
 * Lets the user search for and select a configuration item, displaying its details in an info popover.
 * Debounces search requests to avoid excessive API calls.
 */
export const ConfigurationItemSelect = (props: ConfigurationItemSelectProps) => {
  const { name, configurationItem, onChange, disabled } = props
  const hasConfigurationItem = Boolean(configurationItem)

  const [knownItems, setKnownItems] = useState<Record<number, Application>>({})
  const [searchError, setSearchError] = useState<{ cause: unknown }>()
  const searchRequestId = useRef(0)

  const [getApplications] = serviceNowApi.endpoints.getApplications.useLazyQuery()

  const {
    currentData: currentItem,
    isLoading: isLoadingCurrentItem,
    isError: isCurrentItemError,
    error: currentItemError,
  } = useGetApplicationQuery({ appId: configurationItem ?? 0 }, { skip: !hasConfigurationItem })

  // Debounce the whole load so the callback belongs to the request it triggered;
  // lodash's debounce returns undefined for swallowed calls, so a debounced promise can't be awaited.
  const loadOptionsDebounced = useMemo(
    () =>
      debounce((searchText: string, requestId: number, callback: (options: Application[]) => void) => {
        getApplications({ name: searchText, limit: MAX_RESULTS })
          .unwrap()
          .then((applications) => callback(applications))
          .catch((error: unknown) => {
            if (requestId === searchRequestId.current) setSearchError({ cause: error })
            callback([])
          })
      }, SEARCH_DEBOUNCE_MS),
    [getApplications]
  )

  useEffect(
    () => () => {
      searchRequestId.current += 1
      loadOptionsDebounced.cancel()
    },
    [loadOptionsDebounced]
  )

  const loadSelectOptions = (searchText: string, callback: (options: Application[]) => void) => {
    const requestId = ++searchRequestId.current
    setSearchError(undefined)
    if (searchText.length < MIN_SEARCH_LENGTH) {
      loadOptionsDebounced.cancel()
      callback([])
      return
    }
    loadOptionsDebounced(searchText, requestId, callback)
  }

  const onInputValueChange = (configurationItem: Application | null) => {
    if (configurationItem) {
      setKnownItems((items) => ({ ...items, [configurationItem.appId]: configurationItem }))
    }
    onChange(configurationItem)
  }

  const displayedItem = configurationItem === undefined ? null : (currentItem ?? knownItems[configurationItem] ?? null)

  return (
    <>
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

      {isCurrentItemError && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Could not load the configuration item.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(currentItemError)}</Banner.Message>
          </Banner>
        </div>
      )}

      {searchError && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Could not search configuration items.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(searchError.cause)}</Banner.Message>
          </Banner>
        </div>
      )}
    </>
  )
}
