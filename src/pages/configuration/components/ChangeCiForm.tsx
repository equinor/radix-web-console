import { Accordion, Button, CircularProgress, Typography } from '@equinor/eds-core-react'
import { type FormEvent, useState } from 'react'
import { Alert } from '../../../components/alert'
import { ConfigurationItemSelect } from '../../../components/common-selects/configuration-item-select/ConfigurationItemSelect'
import { handlePromiseWithToast } from '../../../components/global-top-nav/styled-toaster'
import { useModifyRegistrationDetailsMutation } from '../../../store/radix-api'
import { getFetchErrorMessage } from '../../../store/utils/parse-errors'

interface Props {
  appName: string
  configurationItem?: string
  refetch?: () => unknown
}

export const ChangeConfigurationItemForm = ({ appName, configurationItem, refetch }: Props) => {
  const [newCI, setNewCI] = useState<number | null>()
  const [mutate, { isLoading, error }] = useModifyRegistrationDetailsMutation()
  const savedCIAppId = configurationItem ? Number(configurationItem) : undefined
  const hasSelectionChanged = newCI !== undefined && newCI !== (savedCIAppId ?? null)

  const handleSubmit = handlePromiseWithToast(async (ev: FormEvent) => {
    ev.preventDefault()

    await mutate({
      appName,
      applicationRegistrationPatchRequest: {
        applicationRegistrationPatch: {
          configurationItem: newCI?.toString() ?? '',
        },
      },
    }).unwrap()

    await refetch?.()
    setNewCI(undefined)
  })

  return (
    <Accordion className="accordion" chevronPosition="right">
      <Accordion.Item style={{ overflow: 'visible' }}>
        <Accordion.Header>
          <Accordion.HeaderTitle>
            <Typography>Change configuration item</Typography>
          </Accordion.HeaderTitle>
        </Accordion.Header>
        <Accordion.Panel>
          <form className="grid grid--gap-medium" onSubmit={handleSubmit}>
            {error && (
              <div>
                <Alert type="danger">
                  <Typography>Failed to change Configuration Item. {getFetchErrorMessage(error)}</Typography>
                </Alert>
              </div>
            )}
            <ConfigurationItemSelect
              configurationItem={newCI === undefined ? savedCIAppId : (newCI ?? undefined)}
              onChange={(item) => setNewCI(item?.appId ?? null)}
              disabled={isLoading}
            />
            <div>
              {isLoading ? (
                <>
                  <CircularProgress size={24} /> Updating…
                </>
              ) : (
                <Button color="danger" type="submit" disabled={!hasSelectionChanged}>
                  Change configuration item
                </Button>
              )}
            </div>
          </form>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
