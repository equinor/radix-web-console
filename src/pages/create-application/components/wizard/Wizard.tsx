import { Button, CircularProgress, Typography } from '@equinor/eds-core-react'
import { useRef, useState } from 'react'
import styles from './wizard.module.css'
import { getScrollParent } from './wizard.utils'
import { WizardProgressIndicator } from './wizard-progress-indicator/WizardProgressIndicator'

export type WizardStep = {
  title: string
  titleShort?: string
  skipCheckMark?: boolean
  isFailed?: boolean
  content: React.ReactNode
  nextDisabled?: boolean
  previousDisabled?: boolean
  nextButtonText?: string
  previousButtonText?: string
  /** Return false to stay on the current step. */
  onNext?: () => false | undefined | Promise<false | undefined>
  onPrevious?: () => void
  skip?: { buttonText: string; onSkip: () => void }
}

interface WizardProps {
  steps: WizardStep[]
  /** Zero-based index of the step to show first. Defaults to the first step. */
  initialStep?: number
  maxNavigableStep?: number
  lockedStep?: number
}

export const Wizard = (props: WizardProps) => {
  const [selectedStep, setSelectedStep] = useState(() =>
    Math.min(Math.max(props.initialStep ?? 0, 0), props.steps.length - 1)
  )
  const [isNextPending, setIsNextPending] = useState(false)
  const wizardRef = useRef<HTMLDivElement>(null)

  const currentStep = props.lockedStep ?? selectedStep
  const currentNode = props.steps[currentStep]
  const isLastStep = currentStep === props.steps.length - 1
  const isFirstStep = currentStep === 0
  const isNavigationDisabled = isNextPending || props.lockedStep !== undefined

  const scrollToTop = () => {
    getScrollParent(wizardRef.current).scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToNextStep = async () => {
    setIsNextPending(true)
    try {
      if ((await currentNode.onNext?.()) === false) return
      setSelectedStep((previousStep) => Math.min(previousStep + 1, props.steps.length - 1))
      scrollToTop()
    } finally {
      setIsNextPending(false)
    }
  }

  const goToPreviousStep = () => {
    if (isNavigationDisabled) return
    currentNode.onPrevious?.()
    setSelectedStep((previousStep) => Math.max(previousStep - 1, 0))
    scrollToTop()
  }

  const skipCurrentStep = () => {
    if (isNavigationDisabled || !currentNode.skip) return
    currentNode.skip.onSkip()
    setSelectedStep((previousStep) => Math.min(previousStep + 1, props.steps.length - 1))
    scrollToTop()
  }

  const navigateToStep = (stepIndex: number) => {
    if (isNavigationDisabled || stepIndex > (props.maxNavigableStep ?? Infinity)) return
    setSelectedStep(Math.min(Math.max(stepIndex, 0), props.steps.length - 1))
    scrollToTop()
  }

  return (
    <div ref={wizardRef} className={styles.layout}>
      <WizardProgressIndicator
        className={styles.progressIndicator}
        currentStep={currentStep}
        steps={props.steps}
        onNavigate={navigateToStep}
        isNavigationDisabled={isNavigationDisabled}
        maxNavigableStep={props.maxNavigableStep}
      />

      <div>
        <Typography variant="h1" className={styles.title}>
          {currentNode.title}
        </Typography>
        <div>{currentNode.content}</div>
      </div>

      <div className={styles.actions}>
        {!isFirstStep && (
          <Button
            variant="outlined"
            onClick={goToPreviousStep}
            disabled={currentNode.previousDisabled || isNavigationDisabled}
          >
            {currentNode.previousButtonText ?? 'Previous'}
          </Button>
        )}
        {!isLastStep && (
          <div className={styles.forwardActions}>
            {currentNode.skip && (
              <Button variant="outlined" onClick={skipCurrentStep} disabled={isNavigationDisabled}>
                {currentNode.skip.buttonText}
              </Button>
            )}
            <Button onClick={goToNextStep} disabled={currentNode.nextDisabled || isNextPending}>
              {currentNode.nextButtonText ?? 'Next'}
              {isNextPending && <CircularProgress size={24} />}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
