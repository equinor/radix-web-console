import { Icon, Typography } from '@equinor/eds-core-react'
import { check, close } from '@equinor/eds-icons'
import clsx from 'clsx'
import type { WizardStep, WizardStepState } from '../wizard.types'
import styles from './wizardProgressIndicator.module.css'

interface WizardProgressIndicatorProps {
  readonly className?: string
  readonly currentStep: number
  readonly steps: ReadonlyArray<WizardStep>
  readonly onNavigate: (stepIndex: number) => void
  readonly isNavigationDisabled?: boolean
  readonly maxNavigableStep?: number
}

export const WizardProgressIndicator = (props: WizardProgressIndicatorProps) => {
  const { currentStep, steps } = props

  const getStepState = (stepIndex: number): WizardStepState => {
    if (steps[stepIndex].isFailed) return 'failed'
    if (stepIndex < currentStep && !steps[stepIndex].skipCheckMark) return 'done'
    if (stepIndex === currentStep) return 'current'
    return 'upcoming'
  }

  return (
    <ol className={clsx(styles.steps, props.className)} aria-label="Wizard progress">
      {steps.map((step, stepIndex) => {
        const stepState = getStepState(stepIndex)
        const isCurrent = stepIndex === currentStep

        return (
          <li
            key={stepIndex}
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
                {stepState === 'failed' && <Icon data={close} size={16} />}
                {stepState === 'current' && stepIndex + 1}
                {stepState === 'upcoming' && stepIndex + 1}
              </span>

              <Typography variant={isCurrent ? 'body_short_bold' : 'body_short'} as="span" className={styles.label}>
                {step.titleShort ?? step.title}
              </Typography>

              {step.isFailed && <span className={styles.visuallyHidden}> (failed)</span>}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
