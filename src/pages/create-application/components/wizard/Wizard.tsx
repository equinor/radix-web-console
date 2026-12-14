import { Button, CircularProgress, Typography } from '@equinor/eds-core-react'
import { useId, useRef, useState } from 'react'
import styles from './wizard.module.css'
import type { WizardStep } from './wizard.types'
import { getScrollParent } from './wizard.utils'
import { WizardProgressIndicator } from './wizard-progress-indicator/WizardProgressIndicator'

interface WizardProps {
  readonly steps: WizardStep[]
  /** Default selected step index. Defaults to the first step. */
  readonly initialStep?: number
  readonly maxNavigableStep?: number
  readonly lockedStep?: number
}

/**
 * Reusable wizard component for multi-step forms.
 * Key features:
 * - Navigation between steps (next, previous, skip)
 * - Locking a specific step
 * - Controlling the maximum navigable step
 * - Progress indicator
 * - Form submission handling for steps that require it
 */
export const Wizard = (props: WizardProps) => {
  const { steps, initialStep, maxNavigableStep, lockedStep } = props

  // Ensure the initial step index is within the valid range of steps.
  const safeIndexInitialStep = Math.min(Math.max(initialStep ?? 0, 0), steps.length - 1)

  const [selectedStep, setSelectedStep] = useState(safeIndexInitialStep)
  const [isNextPending, setIsNextPending] = useState(false)
  const wizardRef = useRef<HTMLDivElement>(null)
  const formId = useId()

  const currentStepIndex = lockedStep ?? selectedStep
  const currentStep = steps[currentStepIndex]

  const isLastStep = currentStepIndex === steps.length - 1
  const isFirstStep = currentStepIndex === 0

  const isNavigationDisabled = isNextPending || lockedStep !== undefined

  const scrollToTop = () => {
    getScrollParent(wizardRef.current).scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToNextStep = async () => {
    setIsNextPending(true)
    try {
      if ((await currentStep.onNext?.()) === false) return
      setSelectedStep((previousStep) => Math.min(previousStep + 1, steps.length - 1))
      scrollToTop()
    } finally {
      setIsNextPending(false)
    }
  }

  const goToPreviousStep = () => {
    if (isNavigationDisabled) return
    currentStep.onPrevious?.()
    setSelectedStep((previousStep) => Math.max(previousStep - 1, 0))
    scrollToTop()
  }

  const skipCurrentStep = () => {
    if (isNavigationDisabled || !currentStep.skip) return
    currentStep.skip.onSkip()
    setSelectedStep((previousStep) => Math.min(previousStep + 1, steps.length - 1))
    scrollToTop()
  }

  const navigateToStep = (stepIndex: number) => {
    if (isNavigationDisabled || stepIndex > (maxNavigableStep ?? Infinity)) return
    setSelectedStep(Math.min(Math.max(stepIndex, 0), steps.length - 1))
    scrollToTop()
  }

  return (
    <div ref={wizardRef} className={styles.layout}>
      <WizardProgressIndicator
        className={styles.progressIndicator}
        currentStep={currentStepIndex}
        steps={steps}
        onNavigate={navigateToStep}
        isNavigationDisabled={isNavigationDisabled}
        maxNavigableStep={maxNavigableStep}
      />

      <div>
        <Typography variant="h1" className={styles.title}>
          {currentStep.title}
        </Typography>
        {currentStep.onNext ? (
          <form
            id={formId}
            onSubmit={(event) => {
              event.preventDefault()
              if (!isNextPending && !currentStep.nextDisabled) void goToNextStep()
            }}
          >
            {currentStep.content}
          </form>
        ) : (
          <div>{currentStep.content}</div>
        )}
      </div>

      <div className={styles.actions}>
        {!isFirstStep && (
          <Button
            variant="outlined"
            onClick={goToPreviousStep}
            disabled={currentStep.previousDisabled || isNavigationDisabled}
          >
            {currentStep.previousButtonText ?? 'Previous'}
          </Button>
        )}

        {!isLastStep && (
          <div className={styles.forwardActions}>
            {currentStep.skip && (
              <Button variant="outlined" onClick={skipCurrentStep} disabled={isNavigationDisabled}>
                {currentStep.skip.buttonText}
              </Button>
            )}
            <Button
              type={currentStep.onNext ? 'submit' : 'button'}
              form={currentStep.onNext ? formId : undefined}
              onClick={currentStep.onNext ? undefined : goToNextStep}
              disabled={currentStep.nextDisabled || isNextPending}
            >
              {currentStep.nextButtonText ?? 'Next'}
              {isNextPending && <CircularProgress size={24} />}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
