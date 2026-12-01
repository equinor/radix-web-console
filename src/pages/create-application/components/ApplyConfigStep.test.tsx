import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ApplyConfigStep } from './ApplyConfigStep'

vi.mock('./radix-config-source/RadixConfigSource', () => ({
  RadixConfigSource: () => null,
}))

const renderApplyConfigStep = (job: Partial<Parameters<typeof ApplyConfigStep>[0]['applyConfig']>) =>
  render(
    <MemoryRouter>
      <ApplyConfigStep
        registration={{ name: 'example', repository: '', configBranch: 'main', radixConfigFullName: '' }}
        applyConfig={{
          status: 'not-started',
          latestJob: undefined,
          isApplying: false,
          isTrackingSubmittedJob: false,
          applyConfig: async () => {},
          applyErrorMessage: undefined,
          jobErrorMessage: undefined,
          ...job,
        }}
      />
    </MemoryRouter>
  )

describe('ApplyConfigStep', () => {
  it('shows completion and an application link after the pipeline succeeds', () => {
    renderApplyConfigStep({ status: 'succeeded' })

    expect(screen.getByText('Radix config applied successfully')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Go to application' }).getAttribute('href')).toBe('/applications/example')
    expect(screen.queryByRole('button', { name: 'Apply config' })).toBeNull()
  })

  it('shows progress and prevents another apply while a submitted job is running', () => {
    renderApplyConfigStep({
      status: 'in-progress',
      latestJob: { name: 'job-1', status: 'Running', triggeredFromWebhook: false },
      isTrackingSubmittedJob: true,
    })

    expect(screen.getByText('Applying your Radix config…')).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Apply config' }).disabled).toBe(true)
  })

  it('disables the apply button while the start request is pending', () => {
    renderApplyConfigStep({ isApplying: true })

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Apply config' }).disabled).toBe(true)
  })

  it('explains how to check the status of an existing running job', () => {
    renderApplyConfigStep({
      status: 'in-progress',
      latestJob: { name: 'job-1', status: 'Running', triggeredFromWebhook: false },
    })

    expect(screen.getByText(/Refresh the page to check its current status/)).toBeTruthy()
  })

  it('shows an error when starting the pipeline fails', () => {
    renderApplyConfigStep({ applyErrorMessage: 'Request failed' })

    expect(screen.getByRole('alert').textContent).toContain('Could not start the pipeline job. Request failed')
  })

  it('links to the configuration page for the registered application', () => {
    renderApplyConfigStep({})

    expect(screen.getByRole('link', { name: 'Configuration page' }).getAttribute('href')).toBe(
      '/applications/example/config'
    )
  })
})
