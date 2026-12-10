import { Button, Icon } from '@equinor/eds-core-react'
import { add } from '@equinor/eds-icons'
import { useNavigate } from 'react-router'
import { routes } from '../../../router/routes'
import { routeWithParams } from '../../../utils/string'

export const CreateApplicationButton = () => {
  const navigate = useNavigate()
  const navigateToCreateApplicationPage = async () => {
    await navigate(routeWithParams(routes.createApplication, { appName: '' }))
  }
  return (
    <Button
      className="action--justify-end"
      variant="contained"
      color="primary"
      onClick={navigateToCreateApplicationPage}
    >
      <Icon data={add} />
      Create new app
    </Button>
  )
}
