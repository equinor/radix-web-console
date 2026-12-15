import { Button, Typography } from '@equinor/eds-core-react'
import clsx from 'clsx'
import { ConfigureDeployKey } from '../../../components/configure-application-github/configure-deploy-key'
import { ConfigureGitHubWebhook } from '../../../components/configure-application-github/configure-git-hub-webhook'
import type { JobSummary } from '../../../store/radix-api'
import { useExistingApplicationRegistration } from '../hooks/useApplicationRegistration/useExistingApplicationRegistration'
import { useApplyConfigJob } from '../hooks/useApplyConfigJob'
import { useConfirmAppliedRadixConfig } from '../hooks/useConfirmAppliedRadixConfig'
import { useDeployKeyAndSecret } from '../hooks/useDeployKeyAndSecret'
import { useSetupNavigation } from '../hooks/useSetupNavigation'
import { ApplicationSetupLayout } from './ApplicationSetupLayout'
import { SETUP_STEP_INDEX } from './applicationSetup.const'
import styles from './applicationSetup.module.css'
import { ApplyConfigStep } from './apply-config-step/ApplyConfigStep'
import { RegistrationStep } from './RegistrationStep'
import type { RegistrationFormValues } from './register-application-form/registrationForm.types'

interface RegisteredApplicationSetupProps {
  readonly existingRegistration: RegistrationFormValues
  readonly existingApplyConfigJob?: JobSummary
}

export const RegisteredApplicationSetup = (props: RegisteredApplicationSetupProps) => {
  const { existingRegistration, existingApplyConfigJob } = props
  const registration = useExistingApplicationRegistration(existingRegistration)
  const { setupRegistration, isRegistered, hasUnsavedChanges } = registration

  const applyConfig = useApplyConfigJob(setupRegistration.name, existingApplyConfigJob)

  const { isApplySucceeded, applicationErrorMessage } = useConfirmAppliedRadixConfig(
    setupRegistration.name,
    isRegistered,
    applyConfig.status
  )

  const { currentData: deployKeyAndSecrets } = useDeployKeyAndSecret(setupRegistration.name, isRegistered)

  const navigation = useSetupNavigation({
    mode: 'existing',
    hasUnsavedChanges,
    isSetupComplete: isApplySucceeded,
    isApplyConfigInProgress: applyConfig.isInProgress,
    isSubmitting: registration.isSubmitting,
  })

  const saveRegistration = async () => {
    if (await registration.submitRegistration()) navigation.continueFromRegistration()
  }

  const discardRegistrationChanges = () => {
    registration.discardRegistrationChanges()
    navigation.continueFromRegistration()
  }

  return (
    <ApplicationSetupLayout
      navigation={navigation}
      isSetupComplete={isApplySucceeded}
      isApplyConfigFailed={applyConfig.status === 'failed' || Boolean(applyConfig.applyErrorMessage)}
    >
      {navigation.currentStep === SETUP_STEP_INDEX.registration && (
        <RegistrationStep registration={registration} onSubmit={saveRegistration} onSkip={discardRegistrationChanges} />
      )}
      {navigation.currentStep === SETUP_STEP_INDEX.deployKey && (
        <>
          <Typography>
            The application <strong>{setupRegistration.name}</strong> has been set up
          </Typography>
          <Typography>To integrate with GitHub you must add a deploy key and a webhook.</Typography>
          <ConfigureDeployKey deployKey={deployKeyAndSecrets} app={setupRegistration} />
        </>
      )}
      {navigation.currentStep === SETUP_STEP_INDEX.webhook && (
        <ConfigureGitHubWebhook
          appName={setupRegistration.name}
          repository={setupRegistration.repository}
          sharedSecret={deployKeyAndSecrets?.sharedSecret}
        />
      )}
      {navigation.currentStep === SETUP_STEP_INDEX.applyConfig && (
        <ApplyConfigStep
          registration={setupRegistration}
          applyConfig={applyConfig}
          isSetupComplete={isApplySucceeded}
          applicationErrorMessage={applicationErrorMessage}
        />
      )}
      {navigation.currentStep > SETUP_STEP_INDEX.registration && (
        <div className={clsx(styles.actions, styles.stepActions)}>
          <Button
            type="button"
            variant="outlined"
            onClick={() => navigation.navigateToStep(navigation.currentStep - 1)}
            disabled={navigation.isNavigationDisabled}
          >
            Previous
          </Button>
          {navigation.currentStep < SETUP_STEP_INDEX.applyConfig && (
            <div className={styles.forwardActions}>
              <Button
                type="button"
                onClick={() => navigation.navigateToStep(navigation.currentStep + 1)}
                disabled={navigation.isNavigationDisabled}
              >
                {navigation.currentStep === SETUP_STEP_INDEX.deployKey ? "I've added the deploy key" : 'Continue'}
              </Button>
            </div>
          )}
        </div>
      )}
    </ApplicationSetupLayout>
  )
}
