import { Accordion, Button, CircularProgress, Typography } from '@equinor/eds-core-react'
import { difference } from 'lodash-es'
import { type FormEvent, useState } from 'react'
import { AppConfigAdGroups } from '../../../components/app-config-ad-groups'
import type { EntraObjectsSelection } from '../../../components/common-selects/entra-objects-select/entraObjectsSelect.types'
import { handlePromiseWithToast } from '../../../components/global-top-nav/styled-toaster'
import { type ApplicationRegistration, useModifyRegistrationDetailsMutation } from '../../../store/radix-api'

const isEqual = (a: Array<unknown>, b: Array<unknown>) => a.length == b.length && difference(a, b).length === 0

interface Props {
  registration: ApplicationRegistration
  refetch: () => unknown
}
export default function ChangeAdminForm({ registration, refetch }: Props) {
  const [adminSelection, setAdminSelection] = useState<EntraObjectsSelection>()
  const [readerSelection, setReaderSelection] = useState<EntraObjectsSelection>()
  const [mutate, { isLoading }] = useModifyRegistrationDetailsMutation()

  const handleSubmit = handlePromiseWithToast(async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()

    await mutate({
      appName: registration.name,
      applicationRegistrationPatchRequest: {
        acknowledgeWarnings: true,
        applicationRegistrationPatch: {
          adGroups: adminSelection?.adGroups ?? registration.adGroups,
          adUsers: adminSelection?.adUsers ?? registration.adUsers,
          readerAdGroups: readerSelection?.adGroups ?? registration.readerAdGroups,
          readerAdUsers: readerSelection?.adUsers ?? registration.readerAdUsers,
        },
      },
    }).unwrap()
    await refetch()
    setAdminSelection(undefined)
    setReaderSelection(undefined)
  })

  const adminUnchanged =
    !adminSelection ||
    (isEqual(adminSelection.adGroups, registration.adGroups ?? []) &&
      isEqual(adminSelection.adUsers, registration.adUsers ?? []))

  const readerUnchanged =
    !readerSelection ||
    (isEqual(readerSelection.adGroups, registration.readerAdGroups ?? []) &&
      isEqual(readerSelection.adUsers, registration.readerAdUsers ?? []))

  const isUnchanged = adminUnchanged && readerUnchanged

  return (
    <Accordion className="accordion" chevronPosition="right">
      <Accordion.Item style={{ overflow: 'visible' }} isExpanded={true}>
        <Accordion.Header>
          <Accordion.HeaderTitle>
            <Typography>Access control</Typography>
          </Accordion.HeaderTitle>
        </Accordion.Header>
        <Accordion.Panel>
          <form className="grid grid--gap-medium" onSubmit={handleSubmit}>
            <div className="grid grid--gap-medium">
              <AppConfigAdGroups
                labeling={'Administrators'}
                adGroups={adminSelection?.adGroups ?? registration.adGroups}
                adUsers={adminSelection?.adUsers ?? registration.adUsers}
                onChange={setAdminSelection}
              />
              <AppConfigAdGroups
                labeling={'Readers'}
                adGroups={readerSelection?.adGroups ?? registration.readerAdGroups}
                adUsers={readerSelection?.adUsers ?? registration.readerAdUsers}
                onChange={setReaderSelection}
              />
            </div>
            {isLoading ? (
              <div>
                <CircularProgress size={24} /> Updating…
              </div>
            ) : (
              <div>
                <Button color="danger" type="submit" disabled={isUnchanged}>
                  Change access control
                </Button>
              </div>
            )}
          </form>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
