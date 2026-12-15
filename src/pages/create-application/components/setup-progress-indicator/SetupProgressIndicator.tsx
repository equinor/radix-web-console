import { Icon, Typography } from '@equinor/eds-core-react'
import { check, close } from '@equinor/eds-icons'
import clsx from 'clsx'
import styles from './setupProgressIndicator.module.css'
import type { SetupProgressStep, SetupStepState } from './setupProgressIndicator.types'

interface SetupProgressIndicatorProps {
  readonly className?: string
  readonly currentStep: number
  readonly steps: ReadonlyArray<SetupProgressStep>
  readonly onNavigate: (stepIndex: number) => void
  readonly isNavigationDisabled?: boolean
  readonly maxNavigableStep?: number
}

export const SetupProgressIndicator = (props: SetupProgressIndicatorProps) => {
  const { currentStep, steps } = props

  const getStepState = (stepIndex: number): SetupStepState => {
    if (steps[stepIndex].isFailed) return 'failed'
    if (stepIndex < currentStep && !steps[stepIndex].skipCheckMark) return 'done'
    if (stepIndex === currentStep) return 'current'
    return 'upcoming'
  }

  return (
    <ol className={clsx(styles.steps, props.className)} aria-label="Application setup progress">
      {steps.map((step, stepIndex) => {
        const stepState = getStepState(stepIndex)
        const isCurrent = stepIndex === currentStep

        return (
          <li
            key={step.id}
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
