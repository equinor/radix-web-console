import { Typography } from '@equinor/eds-core-react'
import type { PropsWithChildren } from 'react'
import { Navigate } from 'react-router'
import type { useSetupNavigation } from '../hooks/useSetupNavigation'
import { APPLICATION_SETUP_STEPS, SETUP_STEP_INDEX } from './applicationSetup.const'
import styles from './applicationSetup.module.css'
import { SetupProgressIndicator } from './setup-progress-indicator/SetupProgressIndicator'

interface ApplicationSetupLayoutProps extends PropsWithChildren {
  readonly navigation: ReturnType<typeof useSetupNavigation>
  readonly isSetupComplete?: boolean
  readonly isApplyConfigFailed?: boolean
}

export const ApplicationSetupLayout = (props: ApplicationSetupLayoutProps) => {
  const { navigation, isSetupComplete = false, isApplyConfigFailed = false, children } = props
  const steps = APPLICATION_SETUP_STEPS.map((step, index) =>
    index === SETUP_STEP_INDEX.applyConfig ? { ...step, isFailed: isApplyConfigFailed } : step
  )
  const title =
    isSetupComplete && navigation.currentStep === SETUP_STEP_INDEX.applyConfig
      ? 'Setup Complete'
      : steps[navigation.currentStep].title

  return (
    <div ref={navigation.containerRef} className={styles.layout}>
      {navigation.redirect && <Navigate to={navigation.redirect} replace state={navigation.locationState} />}
      <SetupProgressIndicator
        className={styles.progressIndicator}
        currentStep={navigation.currentStep}
        steps={steps}
        onNavigate={navigation.navigateToStep}
        isNavigationDisabled={navigation.isNavigationDisabled}
        maxNavigableStep={navigation.maxNavigableStep}
      />
      <div>
        <Typography variant="h1" className={styles.title}>
          {title}
        </Typography>
        {children}
      </div>
    </div>
  )
}
