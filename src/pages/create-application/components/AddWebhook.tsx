import { ConfigureGitHubWebhook } from '../../../components/configure-application-github/configure-git-hub-webhook'

interface AddWebhookProps {
  registration: any
  secrets: any
}

export const AddWebhook = ({ registration, secrets }: AddWebhookProps) => {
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
