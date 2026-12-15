import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { ApplicationSetupLayout } from '../components/ApplicationSetupLayout'
import { useSetupNavigation } from './useSetupNavigation'

interface NavigationHarnessProps {
  readonly mode: 'new' | 'existing' | 'waiting'
  readonly hasUnsavedChanges?: boolean
  readonly isSetupComplete?: boolean
}

const NavigationHarness = (props: NavigationHarnessProps) => {
  const navigation = useSetupNavigation(props)
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <output data-testid="location">{`${location.pathname}${location.search}${location.hash}`}</output>
      <button type="button" onClick={() => void navigate(-1)}>
        Browser back
      </button>
      <ApplicationSetupLayout navigation={navigation}>
        <button type="button" onClick={() => navigation.navigateToStep(navigation.currentStep + 1)}>
          Next
        </button>
      </ApplicationSetupLayout>
    </>
  )
}

const renderNavigation = (url: string, props: NavigationHarnessProps) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <NavigationHarness {...props} />
    </MemoryRouter>
  )

describe('setup navigation', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('defaults to registration for an existing application without a step', async () => {
    renderNavigation('/create/example?other=value#section', { mode: 'existing' })
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toBe('/create/example?other=value&step=registration#section')
    )
  })

  it('restores a valid step from the URL', () => {
    renderNavigation('/create/example?step=deploy-key', { mode: 'existing' })
    expect(screen.getByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
  })

  it('replaces an unknown step with the default after loading', async () => {
    renderNavigation('/create/example?step=unknown', { mode: 'existing' })
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/create/example?step=registration'))
  })

  it('preserves an unknown URL while application data is loading', () => {
    renderNavigation('/create/example?step=unknown', { mode: 'waiting' })
    expect(screen.getByTestId('location').textContent).toBe('/create/example?step=unknown')
  })

  it('restricts a new application to registration', async () => {
    renderNavigation('/create?step=deploy-key', { mode: 'new' })
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/create?step=registration'))
  })

  it('restricts unsaved registration changes to the registration step', async () => {
    renderNavigation('/create/example?step=webhook', { mode: 'existing', hasUnsavedChanges: true })
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/create/example?step=registration'))
  })

  it('locks a completed setup to apply config', async () => {
    renderNavigation('/create/example?step=registration', { mode: 'existing', isSetupComplete: true })
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/create/example?step=apply-config'))
  })

  it('updates the step and preserves other URL parameters when navigating', () => {
    renderNavigation('/create/example?other=value&step=deploy-key#section', { mode: 'existing' })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('location').textContent).toBe('/create/example?other=value&step=webhook#section')
  })

  it('restores the previous step when navigating back in browser history', () => {
    renderNavigation('/create/example?step=deploy-key', { mode: 'existing' })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Browser back' }))
    expect(screen.getByRole('heading', { name: 'Add Deploy Key' })).toBeTruthy()
  })
})
