import { Typography } from '@equinor/eds-core-react'
import { ConfigureDeployKey } from '../../../components/configure-application-github/configure-deploy-key'

interface AddDeployKeyStepProps {
  registration: any
  secrets: any
}

export const AddDeployKeyStep = ({ registration, secrets }: AddDeployKeyStepProps) => {
  return (
    <div>
      <div className="create-app-content">
        <Typography>
          The application <strong>{registration.name}</strong> has been set up
        </Typography>
        <Typography>To integrate with GitHub you must add a deploy key and a webhook</Typography>
        <ConfigureDeployKey deployKey={secrets} app={registration} />
      </div>
    </div>
  )
}
