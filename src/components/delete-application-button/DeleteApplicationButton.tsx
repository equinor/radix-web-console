import { Button, TextField, Typography } from '@equinor/eds-core-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  favouriteApplicationsKey,
  knownApplicationsKey,
  useMsalAccountLocalStorage,
} from '../../hooks/use-local-storage'
import { routes } from '../../router/routes'
import { useDeleteApplicationMutation } from '../../store/radix-api'
import { Banner } from '../banner/Banner'
import { Dialog } from '../dialog/Dialog'
import { handlePromiseWithToast } from '../global-top-nav/styled-toaster'

interface DeleteApplicationButtonProps {
  readonly appName: string
}

export const DeleteApplicationButton = (props: DeleteApplicationButtonProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [userTypedConfirmationMessage, setUserTypedConfirmationMessage] = useState('')

  const navigate = useNavigate()
  const [deleteApplication, { isLoading: isDeleting }] = useDeleteApplicationMutation()

  const [, setFavourites] = useMsalAccountLocalStorage<Array<string>>(favouriteApplicationsKey, [])
  const [, setKnownApplicationNames] = useMsalAccountLocalStorage<Array<string>>(knownApplicationsKey, [])

  const removeApplicationFromLocalStorage = () => {
    setKnownApplicationNames((applicationNames) =>
      applicationNames.filter((applicationName) => applicationName !== props.appName)
    )
    setFavourites((applicationNames) => applicationNames.filter((applicationName) => applicationName !== props.appName))
  }

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false)
    setUserTypedConfirmationMessage('')
  }

  const confirmDelete = handlePromiseWithToast(async () => {
    await deleteApplication({ appName: props.appName }).unwrap()

    removeApplicationFromLocalStorage()
    closeDeleteDialog()

    await navigate(routes.apps)
  }, 'Deleted')

  return (
    <>
      <Button color="danger" onClick={() => setIsDeleteDialogOpen(true)}>
        Delete application
      </Button>

      <Dialog width="500px" contentAutoGap open={isDeleteDialogOpen} isDismissable onClose={closeDeleteDialog}>
        <Dialog.Header>
          <Dialog.Title>
            Delete <strong>{props.appName}</strong>?
          </Dialog.Title>
        </Dialog.Header>
        <Dialog.Content>
          <Banner variant="warning">This action can not be undone.</Banner>
          <Typography>
            You will permanently remove <strong>{props.appName}</strong> from Radix including all its environments.
          </Typography>
          <Typography>
            If you still want to delete this application and understand the consequences, type <strong>delete</strong>{' '}
            in the text field below.
          </Typography>
          <TextField
            autoComplete="off"
            label="Type delete to confirm"
            onChange={(event) => setUserTypedConfirmationMessage(event.target.value)}
            disabled={isDeleting}
            value={userTypedConfirmationMessage}
          />
        </Dialog.Content>
        <Dialog.Actions>
          <Button color="secondary" onClick={closeDeleteDialog} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            color="danger"
            disabled={userTypedConfirmationMessage.trim() !== 'delete' || isDeleting}
            onClick={confirmDelete}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </>
  )
}
