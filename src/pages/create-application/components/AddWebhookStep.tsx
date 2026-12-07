import { ConfigureGitHubWebhook } from '../../../components/configure-application-github/configure-git-hub-webhook'
import type { ApplicationRegistration, DeployKeyAndSecret } from '../../../store/radix-api'

interface AddWebhookStepProps {
  readonly registration: Pick<ApplicationRegistration, 'name' | 'repository'>
  readonly secrets?: Pick<DeployKeyAndSecret, 'sharedSecret'>
}

export const AddWebhookStep = ({ registration, secrets }: AddWebhookStepProps) => {
  return (
    <div className={'create-app'}>
      <div className="create-app-content">
        <ConfigureGitHubWebhook
          appName={registration.name}
          repository={registration.repository}
          sharedSecret={secrets?.sharedSecret}
        />
      </div>
    </div>
  )
}
