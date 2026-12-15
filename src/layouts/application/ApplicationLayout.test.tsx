import { render, screen } from '@testing-library/react'
import { ApplicationLayout } from './ApplicationLayout'

const { getApplication } = vi.hoisted(() => ({ getApplication: vi.fn() }))

vi.mock('../../store/radix-api', () => ({ useGetApplicationQuery: getApplication }))
vi.mock('../../components/layout-app', () => ({
  LayoutApp: (props: { children: React.ReactNode }) => props.children,
}))
vi.mock('../../components/document-title', () => ({ DocumentTitle: () => null }))
vi.mock('../../components/delete-application-button/DeleteApplicationButton', () => ({
  DeleteApplicationButton: () => <button type="button">Delete application</button>,
}))
vi.mock('../../router/routes', () => ({ routes: { createApplication: '/create/:appName?' } }))
vi.mock('react-router', () => ({
  Link: (props: { children: React.ReactNode; to: string }) => <a href={props.to}>{props.children}</a>,
  Outlet: () => <div>Application content</div>,
}))
vi.mock('../../utils/router', () => ({ withRouteParams: (component: unknown) => component }))

describe('ApplicationLayout', () => {
  it('refetches the application on entry even when cached data exists', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })

    render(<ApplicationLayout appName="example" />)

    expect(getApplication).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ refetchOnMountOrArgChange: true })
    )
  })

  it('shows a loading indicator while the initial request is in flight', () => {
    getApplication.mockReturnValue({
      currentData: undefined,
      isSuccess: false,
      isLoading: true,
      isFetching: true,
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByText('Loading…')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
    expect(screen.queryByText('Application content')).toBeNull()
  })

  it('shows admins the setup panel when the application has no environments', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByText('Finish setting up your application')).toBeTruthy()
    expect(screen.getByText('Continue with application setup')).toBeTruthy()
    expect(screen.queryByText('Application content')).toBeNull()
  })

  it('links directly to apply config for an incomplete application', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByRole('link', { name: /Continue with application setup/ }).getAttribute('href')).toBe(
      '/create/example?step=apply-config'
    )
  })

  it('renders application content once the radix config has been applied', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByText('Application content')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
  })

  it('keeps the setup panel mounted during subsequent polling', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)
    const deleteButton = screen.getByRole('button', { name: 'Delete application' })

    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
    })
    rerender(<ApplicationLayout appName="example" />)

    expect(screen.getByRole('button', { name: 'Delete application' })).toBe(deleteButton)
    expect(screen.queryByText('Loading…')).toBeNull()
  })

  it('keeps the application content mounted when a background poll fails', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)

    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isError: true,
      error: { status: 500, data: 'boom' },
    })
    rerender(<ApplicationLayout appName="example" />)

    expect(screen.getByText('Application content')).toBeTruthy()
    expect(screen.queryByText(/That didn't work/)).toBeNull()
  })

  it('shows only the error when the initial request fails', () => {
    getApplication.mockReturnValue({
      currentData: undefined,
      isError: true,
      error: { status: 500, data: 'boom' },
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByText(/That didn't work/)).toBeTruthy()
    expect(screen.queryByText('Application content')).toBeNull()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
  })

  it('shows readers a message without setup or delete actions', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: false },
      isSuccess: true,
      isFetching: false,
    })

    render(<ApplicationLayout appName="example" />)

    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
    expect(screen.queryByText('Continue with application setup')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Delete application' })).toBeNull()
  })
})
