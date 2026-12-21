import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { arrow_forward } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { Banner } from '../../../../components/banner/Banner'
import { routes } from '../../../../router/routes'
import { routeWithParams } from '../../../../utils/string'
import styles from './applyConfigStep.module.css'

export const ApplyConfigSuccess = ({ registration }: { registration: { name: string } }) => {
  return (
    <div className={styles.panel}>
      <Banner variant="success" className={styles.successBanner}>
        <Banner.Title>Radix config applied successfully</Banner.Title>
        <Banner.Message>Your application setup is complete.</Banner.Message>
      </Banner>
      <div>
        <Typography>
          You have completed setup for <b>{registration.name}</b>.
        </Typography>
        <Typography>Go to your application page to start building and deploying.</Typography>
      </div>
      <Button className={styles.flexStart} as={Link} to={routeWithParams(routes.app, { appName: registration.name })}>
        Go to application page
        <Icon data={arrow_forward} />
      </Button>
    </div>
  )
}
