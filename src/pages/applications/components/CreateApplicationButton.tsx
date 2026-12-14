import { Button, Icon } from '@equinor/eds-core-react'
import { add } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { routes } from '../../../router/routes'
import { routeWithParams } from '../../../utils/string'

export const CreateApplicationButton = () => {
  return (
    <Button
      as={Link}
      to={routeWithParams(routes.createApplication, { appName: '' })}
      className="action--justify-end"
      variant="contained"
      color="primary"
    >
      <Icon data={add} />
      Create new app
    </Button>
  )
}
