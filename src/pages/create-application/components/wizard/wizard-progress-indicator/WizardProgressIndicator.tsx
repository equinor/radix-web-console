import { Icon, Typography } from '@equinor/eds-core-react'
import { check } from '@equinor/eds-icons'
import clsx from 'clsx'

import styles from './wizardProgressIndicator.module.css'

interface WizardProgressIndicatorProps {
  currentStep: number
  steps: {
    title: string
    titleShort?: string
    skipCheckMark?: boolean
  }[]
  onNavigate: (stepIndex: number) => void
  isNavigationDisabled?: boolean
  maxNavigableStep?: number
}

export const WizardProgressIndicator = (props: WizardProgressIndicatorProps) => {
  const { currentStep, steps } = props

  const getStepState = (stepIndex: number) => {
    if (stepIndex < currentStep && !steps[stepIndex].skipCheckMark) return 'done'
    if (stepIndex === currentStep) return 'current'
    return 'upcoming'
  }

  return (
    <ol className={styles.steps} aria-label="Wizard progress">
      {steps.map((step, stepIndex) => {
        const stepState = getStepState(stepIndex)
        const isCurrent = stepState === 'current'

        return (
          <li
            key={step.title}
            className={clsx(styles.step, styles[stepState])}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <button
              type="button"
              onClick={() => props.onNavigate(stepIndex)}
              disabled={props.isNavigationDisabled || stepIndex > (props.maxNavigableStep ?? Infinity)}
            >
              <span className={styles.marker} aria-hidden="true">
                {stepState === 'done' && <Icon data={check} size={16} />}
                {stepState === 'current' && stepIndex + 1}
                {stepState === 'upcoming' && stepIndex + 1}
              </span>
              <Typography variant="body_short" as="span" className={styles.label}>
                {step.titleShort ?? step.title}
              </Typography>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
