import { type JobSummary, useGetDeployKeyAndSecretQuery } from '../../../../store/radix-api'
import { APPLY_CONFIG_STEP_INDEX } from '../../createApplicationPage.const'
import { useApplicationRegistration } from '../../hooks/useApplicationRegistration'
import { useApplyConfigJob } from '../../hooks/useApplyConfigJob'
import { AddDeployKeyStep } from '../AddDeployKeyStep'
import { AddWebhookStep } from '../AddWebhookStep'
import { ApplyConfigStep } from '../ApplyConfigStep'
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
    savedAppName,
    isRegistered,
    registrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
    submitRegistration,
  } = useApplicationRegistration(initialRegistration, props.isRegistered)
  const applyConfig = useApplyConfigJob(savedAppName, props.initialApplyJob)

  const { data: secrets } = useGetDeployKeyAndSecretQuery(
    { appName: draftRegistration.name },
    { skip: !isRegistered, refetchOnMountOrArgChange: true }
  )

  const wizardSteps: WizardStep[] = [
    {
      title: 'Register Application',
      titleShort: 'Register',
      content: (
        <RegisterApplicationForm
          registration={draftRegistration}
          onChange={setDraftRegistration}
          hasRegisteredApp={isRegistered}
          error={registrationError}
          warnings={warnings}
          acknowledgeWarnings={acknowledgeWarnings}
          onAcknowledgeWarningsChange={setAcknowledgeWarnings}
        />
      ),
      nextButtonText: isRegistered ? 'Update app' : 'Register app',
      onNext: submitRegistration,
    },
    {
      title: 'Add Deploy Key',
      skipCheckMark: true,
      nextButtonText: "I've added the deploy key",
      content: <AddDeployKeyStep registration={draftRegistration} secrets={secrets ?? {}} />,
    },
    {
      title: '(Optional) Add Webhook',
      skipCheckMark: true,
      content: <AddWebhookStep registration={draftRegistration} secrets={secrets ?? {}} />,
      nextButtonText: 'Continue',
    },
    {
      title: 'Apply your Radix Config',
      titleShort: 'Apply Config',
      content: <ApplyConfigStep registration={draftRegistration} applyConfig={applyConfig} />,
    },
  ]

  return (
    <Wizard
      steps={wizardSteps}
      initialStep={initialStep}
      maxNavigableStep={isRegistered ? undefined : 0}
      lockedStep={applyConfig.isApplySucceeded ? APPLY_CONFIG_STEP_INDEX : undefined}
    />
  )
}
