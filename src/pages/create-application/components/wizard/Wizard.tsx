import { Button, Typography } from '@equinor/eds-core-react'
import { useRef, useState } from 'react'
import { WizardProgressIndicator } from '../wizard-progress-indicator/WizardProgressIndicator'
import styles from './wizard.module.css'
import { getScrollParent } from './wizard.utils'

export type WizardStep = {
  title: string
  titleShort?: string
  skipCheckMark?: boolean
  content: React.ReactNode
  nextDisabled?: boolean
  previousDisabled?: boolean
  nextButtonText?: string
  previousButtonText?: string
  onNext?: () => void
  onPrevious?: () => void
}

interface WizardProps {
  steps: WizardStep[]
  /** Zero-based index of the step to show first. Defaults to the first step. */
  initialStep?: number
}

export const Wizard = (props: WizardProps) => {
  const [currentStep, setCurrentStep] = useState(() =>
    Math.min(Math.max(props.initialStep ?? 0, 0), props.steps.length - 1)
  )
  const wizardRef = useRef<HTMLDivElement>(null)

  const currentNode = props.steps[currentStep]
  const isLastStep = currentStep === props.steps.length - 1
  const isFirstStep = currentStep === 0

  const scrollToTop = () => {
    getScrollParent(wizardRef.current).scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToNextStep = () => {
    currentNode.onNext?.()
    setCurrentStep((prev) => Math.min(prev + 1, props.steps.length - 1))
    scrollToTop()
  }

  const goToPreviousStep = () => {
    currentNode.onPrevious?.()
    setCurrentStep((prev) => Math.max(prev - 1, 0))
    scrollToTop()
  }

  return (
    <div ref={wizardRef} className={styles.layout}>
      <WizardProgressIndicator currentStep={currentStep} steps={props.steps} />

      <div>
        <Typography variant="h1">{currentNode.title}</Typography>
        <div>{currentNode.content}</div>
      </div>

      <div className={styles.actions}>
        {!isFirstStep && (
          <Button variant="outlined" onClick={goToPreviousStep} disabled={currentNode.previousDisabled}>
            {currentNode.previousButtonText ?? 'Previous'}
          </Button>
        )}
        {!isLastStep && (
          <Button className={styles.nextButton} onClick={goToNextStep} disabled={currentNode.nextDisabled}>
            {currentNode.nextButtonText ?? 'Next'}
          </Button>
        )}
      </div>
    </div>
  )
}
