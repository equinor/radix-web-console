import { Button, Icon } from '@equinor/eds-core-react'
import { add } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { routes } from '../../../router/routes'
import { routeWithParams } from '../../../utils/string'
import { SETUP_STEP_IDS } from '../../create-application/createApplication.const'

export const CreateApplicationButton = () => {
  return (
    <Button
      as={Link}
      to={routeWithParams(routes.createApplication, { appName: '' }, { step: SETUP_STEP_IDS.registration })}
      className="action--justify-end"
      variant="contained"
      color="primary"
    >
      <Icon data={add} />
      Create new app
    </Button>
  )
}
