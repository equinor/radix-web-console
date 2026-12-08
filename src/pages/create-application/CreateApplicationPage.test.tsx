import { render, screen } from '@testing-library/react'
import { CreateApplicationPage } from './CreateApplicationPage'

const { getApplication, getParams } = vi.hoisted(() => ({
  getApplication: vi.fn(),
  getParams: vi.fn(),
}))

vi.mock('react-router', () => ({
  useParams: getParams,
  Link: (props: { children: React.ReactNode }) => <a href="/applications">{props.children}</a>,
}))
vi.mock('../../router/routes', () => ({ routes: { apps: '/applications' } }))
vi.mock('../../store/radix-api', () => ({ useGetApplicationQuery: getApplication }))
vi.mock('./components/create-application-wizard/CreateApplicationWizard', () => ({
  CreateApplicationWizard: () => <div>Setup wizard</div>,
}))

describe('CreateApplicationPage', () => {
  it('does not show the setup wizard to readers of an existing application', () => {
    getParams.mockReturnValue({ appName: 'example' })
    getApplication.mockReturnValue({ currentData: { userIsAdmin: false }, isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.queryByText('Setup wizard')).toBeNull()
    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
  })

  it('allows administrators to resume setup', () => {
    getParams.mockReturnValue({ appName: 'example' })
    getApplication.mockReturnValue({ currentData: { userIsAdmin: true }, isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.getByText('Setup wizard')).toBeTruthy()
  })

  it('allows creating a new application', () => {
    getParams.mockReturnValue({})
    getApplication.mockReturnValue({ isLoading: false, isError: false })

    render(<CreateApplicationPage />)

    expect(screen.getByText('Setup wizard')).toBeTruthy()
  })
})
