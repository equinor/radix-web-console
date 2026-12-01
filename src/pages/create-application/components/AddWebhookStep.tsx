import { ConfigureGitHubWebhook } from '../../../components/configure-application-github/configure-git-hub-webhook'

interface AddWebhookStepProps {
  registration: any
  secrets: any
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
