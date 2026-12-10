export type WizardStep = {
  readonly title: string
  readonly titleShort?: string
  readonly skipCheckMark?: boolean
  readonly isFailed?: boolean
  readonly content: React.ReactNode
  readonly nextDisabled?: boolean
  readonly previousDisabled?: boolean
  readonly nextButtonText?: string
  readonly previousButtonText?: string
  /** Return false to stay on the current step. */
  readonly onNext?: () => false | undefined | Promise<false | undefined>
  readonly onPrevious?: () => void
  readonly skip?: { buttonText: string; onSkip: () => void }
}

export type WizardStepState = 'done' | 'failed' | 'current' | 'upcoming'
