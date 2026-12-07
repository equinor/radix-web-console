import { type JobSummary, useGetDeployKeyAndSecretQuery } from '../../../../store/radix-api'
import { APPLY_CONFIG_STEP_INDEX } from '../../createApplicationPage.const'
import { useApplicationRegistration } from '../../hooks/useApplicationRegistration'
import { useApplyConfigJob } from '../../hooks/useApplyConfigJob'
import { AddDeployKeyStep } from '../AddDeployKeyStep'
import { AddWebhookStep } from '../AddWebhookStep'
import { ApplyConfigStep } from '../apply-config-step/ApplyConfigStep'
import { RegisterApplicationForm } from '../register-application-form/RegisterApplicationForm'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { Wizard, type WizardStep } from '../wizard/Wizard'

interface CreateApplicationWizardProps {
  initialRegistration: RegistrationFormValues
  initialStep: number
  /** Whether the app already exists in Radix when the wizard opens */
  isRegistered: boolean
  initialApplyJob?: JobSummary
}

export const CreateApplicationWizard = (props: CreateApplicationWizardProps) => {
  const { initialRegistration, initialStep } = props

  const {
    draftRegistration,
    setDraftRegistration,
    savedRegistration,
    savedAppName,
    isRegistered,
    hasUnsavedChanges,
    isSubmitting,
    registrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    submitRegistration,
    discardRegistrationChanges,
  } = useApplicationRegistration(initialRegistration, props.isRegistered)
  const applyConfig = useApplyConfigJob(savedAppName, props.initialApplyJob)
  const isApplySucceeded = applyConfig.status === 'succeeded'

  const { data: secrets } = useGetDeployKeyAndSecretQuery(
    { appName: savedAppName },
    { skip: !isRegistered, refetchOnMountOrArgChange: true }
  )
  const setupRegistration = savedRegistration ?? initialRegistration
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
          onChange={setDraftRegistration}
          hasRegisteredApp={isRegistered}
          isSubmitting={isSubmitting}
          error={registrationError}
          warnings={warnings}
          acknowledgeWarnings={acknowledgeWarnings}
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
      content: <AddDeployKeyStep registration={setupRegistration} secrets={secrets ?? {}} />,
    },
    {
      title: '(Optional) Add Webhook',
      skipCheckMark: true,
      content: <AddWebhookStep registration={setupRegistration} secrets={secrets ?? {}} />,
      nextButtonText: 'Continue',
    },
    {
      title: isApplySucceeded ? 'Setup Complete' : 'Apply your Radix Config',
      titleShort: 'Apply Config',
      isFailed: applyConfig.status === 'failed' || Boolean(applyConfig.applyErrorMessage),
      content: <ApplyConfigStep registration={setupRegistration} applyConfig={applyConfig} />,
    },
  ]

  return (
    <Wizard
      steps={wizardSteps}
      initialStep={initialStep}
      maxNavigableStep={isRegistered && !hasUnsavedChanges ? undefined : 0}
      lockedStep={isApplySucceeded ? APPLY_CONFIG_STEP_INDEX : undefined}
    />
  )
}
