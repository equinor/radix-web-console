import { render, screen } from '@testing-library/react'
import { WizardProgressIndicator } from './WizardProgressIndicator'
import styles from './wizardProgressIndicator.module.css'

describe('WizardProgressIndicator', () => {
  it('marks a failed current step with the failed style', () => {
    render(
      <WizardProgressIndicator
        currentStep={1}
        steps={[{ title: 'Register' }, { title: 'Apply Config', isFailed: true }]}
        onNavigate={() => {}}
      />
    )

    const step = screen.getByRole('button', { name: 'Apply Config (failed)' }).closest('li')
    expect(step?.classList.contains(styles.failed)).toBe(true)
  })

  it('retains the current-step semantics when the current step fails', () => {
    render(
      <WizardProgressIndicator
        currentStep={1}
        steps={[{ title: 'Register' }, { title: 'Apply Config', isFailed: true }]}
        onNavigate={() => {}}
      />
    )

    const step = screen.getByRole('button', { name: 'Apply Config (failed)' }).closest('li')
    expect(step?.getAttribute('aria-current')).toBe('step')
  })

  it('keeps a failed step marked after navigating to an earlier step', () => {
    render(
      <WizardProgressIndicator
        currentStep={0}
        steps={[{ title: 'Register' }, { title: 'Apply Config', isFailed: true }]}
        onNavigate={() => {}}
      />
    )

    const step = screen.getByRole('button', { name: 'Apply Config (failed)' }).closest('li')
    expect(step?.classList.contains(styles.failed)).toBe(true)
  })

  it('removes the failed state when the step is no longer failed', () => {
    const { rerender } = render(
      <WizardProgressIndicator currentStep={0} steps={[{ title: 'Apply Config', isFailed: true }]} onNavigate={() => {}} />
    )

    rerender(<WizardProgressIndicator currentStep={0} steps={[{ title: 'Apply Config' }]} onNavigate={() => {}} />)

    const step = screen.getByRole('button', { name: 'Apply Config' }).closest('li')
    expect(step?.classList.contains(styles.current)).toBe(true)
  })
})
