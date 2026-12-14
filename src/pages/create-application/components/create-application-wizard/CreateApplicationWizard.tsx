import { ConfigureGitHubWebhook } from '../../../../components/configure-application-github/configure-git-hub-webhook'
import type { JobSummary } from '../../../../store/radix-api'
import { useApplicationRegistration } from '../../hooks/useApplicationRegistration/useApplicationRegistration'
import { useApplyConfigJob } from '../../hooks/useApplyConfigJob'
import { useConfirmAppliedRadixConfig } from '../../hooks/useConfirmAppliedRadixConfig'
import { useDeployKeyAndSecret } from '../../hooks/useDeployKeyAndSecret'
import { AddDeployKeyStep } from '../AddDeployKeyStep'
import { ApplyConfigStep } from '../apply-config-step/ApplyConfigStep'
import { RegisterApplicationForm } from '../register-application-form/RegisterApplicationForm'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { Wizard } from '../wizard/Wizard'
import type { WizardStep } from '../wizard/wizard.types'

export const APPLY_CONFIG_STEP_INDEX = 3

interface CreateApplicationWizardProps {
  /**
   * The existing registration for the application, if the wizard
   * was mounted with an existing application.
   */
  readonly existingRegistration?: RegistrationFormValues
  /**
   * The existing apply config job for the application, if the wizard
   * was mounted with an existing application with a previous run of the apply config pipeline.
   */
  readonly existingApplyConfigJob?: JobSummary
}

export const CreateApplicationWizard = (props: CreateApplicationWizardProps) => {
  const { existingRegistration, existingApplyConfigJob } = props

  const {
    draftRegistration,
    setDraftRegistration,
    setupRegistration,
    isRegistered,
    hasUnsavedChanges,
    isSubmitting,
    registrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    submitRegistration,
    discardRegistrationChanges,
  } = useApplicationRegistration(existingRegistration)

  const applyConfig = useApplyConfigJob(setupRegistration.name, existingApplyConfigJob)

  const { isApplySucceeded, applicationErrorMessage } = useConfirmAppliedRadixConfig(
    setupRegistration.name,
    isRegistered,
    applyConfig.status
  )

  const { currentData: deployKeyAndSecrets } = useDeployKeyAndSecret(setupRegistration.name, isRegistered)

  let registrationButtonText = 'Register app'
  if (isRegistered) {
    registrationButtonText = hasUnsavedChanges ? 'Save changes' : 'Continue'
  }

  const wizardSteps: WizardStep[] = [
    {
      title: 'Register Application',
      titleShort: 'Register',
      content: (
        <RegisterApplicationForm
          registration={draftRegistration}
          hasRegisteredApp={isRegistered}
          isSubmitting={isSubmitting}
          error={registrationError}
          warnings={warnings}
          acknowledgeWarnings={acknowledgeWarnings}
          onChange={setDraftRegistration}
          onAcknowledgeWarningsChange={setAcknowledgeWarnings}
        />
      ),
      nextButtonText: registrationButtonText,
      onNext: submitRegistration,
      skip: hasUnsavedChanges ? { buttonText: 'Skip without saving', onSkip: discardRegistrationChanges } : undefined,
    },
    {
      title: 'Add Deploy Key',
      skipCheckMark: true,
      nextButtonText: "I've added the deploy key",
      content: <AddDeployKeyStep registration={setupRegistration} secrets={deployKeyAndSecrets} />,
    },
    {
      title: '(Optional) Add Webhook',
      skipCheckMark: true,
      content: (
        <ConfigureGitHubWebhook
          appName={setupRegistration.name}
          repository={setupRegistration.repository}
          sharedSecret={deployKeyAndSecrets?.sharedSecret}
        />
      ),
      nextButtonText: 'Continue',
    },
    {
      title: isApplySucceeded ? 'Setup Complete' : 'Apply your Radix Config',
      titleShort: 'Apply Config',
      isFailed: applyConfig.status === 'failed' || Boolean(applyConfig.applyErrorMessage),
      content: (
        <ApplyConfigStep
          registration={setupRegistration}
          applyConfig={applyConfig}
          isSetupComplete={isApplySucceeded}
          applicationErrorMessage={applicationErrorMessage}
        />
      ),
    },
  ]

  return (
    <Wizard
      steps={wizardSteps}
      initialStep={existingRegistration ? APPLY_CONFIG_STEP_INDEX : 0}
      maxNavigableStep={isRegistered && !hasUnsavedChanges ? undefined : 0}
      lockedStep={isApplySucceeded ? APPLY_CONFIG_STEP_INDEX : undefined}
    />
  )
}
