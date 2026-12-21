export type SetupProgressStep = {
  readonly id: string
  readonly title: string
  readonly titleShort?: string
  readonly skipCheckMark?: boolean
  readonly isFailed?: boolean
}

export type SetupStepState = 'done' | 'failed' | 'current' | 'upcoming'
