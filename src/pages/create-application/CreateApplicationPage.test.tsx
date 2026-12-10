import { render, screen } from '@testing-library/react'
import { CreateApplicationPage } from './CreateApplicationPage'

const { getApplication, getParams, wizardProps } = vi.hoisted(() => ({
  getApplication: vi.fn(),
  getParams: vi.fn(),
  wizardProps: vi.fn(),
}))

vi.mock('react-router', () => ({
  useParams: getParams,
  Link: (props: { children: React.ReactNode }) => <a href="/applications">{props.children}</a>,
}))
vi.mock('../../router/routes', () => ({ routes: { apps: '/applications' } }))
vi.mock('../../store/radix-api', () => ({ useGetApplicationQuery: getApplication }))
vi.mock('./components/create-application-wizard/CreateApplicationWizard', () => ({
  CreateApplicationWizard: (props: unknown) => {
    wizardProps(props)
    return <div>Setup wizard</div>
  },
}))

describe('CreateApplicationPage', () => {
  beforeEach(() => {
    wizardProps.mockClear()
  })

  it('does not show the setup wizard to readers of an existing application', () => {
    getParams.mockReturnValue({ appName: 'example' })
    getApplication.mockReturnValue({ currentData: { userIsAdmin: false }, isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.queryByText('Setup wizard')).toBeNull()
    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
  })

  it('allows administrators to resume setup', () => {
    getParams.mockReturnValue({ appName: 'example' })
    getApplication.mockReturnValue({
      currentData: {
        userIsAdmin: true,
        registration: { name: 'example', repository: 'repo', configBranch: 'main', adGroups: [], adUsers: [] },
      },
      isLoading: false,
      isError: false,
    })

    render(<CreateApplicationPage />)

    expect(screen.getByText('Setup wizard')).toBeTruthy()
    expect(wizardProps).toHaveBeenLastCalledWith(
      expect.objectContaining({ existingRegistration: expect.objectContaining({ name: 'example' }) })
    )
  })

  it('allows creating a new application', () => {
    getParams.mockReturnValue({})
    getApplication.mockReturnValue({ isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.getByText('Setup wizard')).toBeTruthy()
    expect(wizardProps).toHaveBeenLastCalledWith(expect.objectContaining({ existingRegistration: undefined }))
  })

  it('reports a missing existing registration instead of showing the new-application wizard', () => {
    getParams.mockReturnValue({ appName: 'example' })
    getApplication.mockReturnValue({ currentData: { userIsAdmin: true }, isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.queryByText('Setup wizard')).toBeNull()
    expect(screen.getByText('Could not load the application registration.')).toBeTruthy()
  })
})
