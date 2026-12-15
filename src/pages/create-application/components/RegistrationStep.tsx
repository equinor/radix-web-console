import { Button, CircularProgress } from '@equinor/eds-core-react'
import styles from './applicationSetup.module.css'
import type { RegistrationController } from './applicationSetup.types'
import { RegisterApplicationForm } from './register-application-form/RegisterApplicationForm'

interface RegistrationStepProps {
  readonly registration: RegistrationController
  readonly onSubmit: () => Promise<void>
  readonly onSkip?: () => void
}

export const RegistrationStep = (props: RegistrationStepProps) => {
  const { registration, onSubmit, onSkip } = props
  const {
    draftRegistration,
    setDraftRegistration,
    isRegistered,
    hasUnsavedChanges,
    isSubmitting,
    registrationError,
    warnings,
    acknowledgeWarnings,
    setAcknowledgeWarnings,
  } = registration

  return (
    <form
      className={styles.registrationForm}
      onSubmit={(event) => {
        event.preventDefault()
        if (!isSubmitting) void onSubmit()
      }}
    >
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
      <div className={styles.actions}>
        <div className={styles.forwardActions}>
          {hasUnsavedChanges && onSkip && (
            <Button type="button" variant="outlined" onClick={onSkip} disabled={isSubmitting}>
              Skip without saving
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isRegistered ? (hasUnsavedChanges ? 'Save changes' : 'Continue') : 'Register app'}
            {isSubmitting && <CircularProgress size={24} />}
          </Button>
        </div>
      </div>
    </form>
  )
}
