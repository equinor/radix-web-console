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
  Link: (props: { children: React.ReactNode }) => <a href="/setup">{props.children}</a>,
  Outlet: () => <div>Application content</div>,
}))
vi.mock('../../utils/router', () => ({ withRouteParams: (component: unknown) => component }))

describe('ApplicationLayout', () => {
  it('refetches the application on entry even when cached data exists', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'cached',
    })

    render(<ApplicationLayout appName="example" />)

    expect(getApplication).toHaveBeenLastCalledWith(
      { appName: 'example' },
      expect.objectContaining({ refetchOnMountOrArgChange: true })
    )
  })

  it('waits for a fresh result instead of showing the cached setup panel', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'cached',
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)
    expect(screen.getByText('Loading…')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()

    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
      requestId: 'fresh',
    })
    rerender(<ApplicationLayout appName="example" />)
    expect(screen.getByText('Loading…')).toBeTruthy()

    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'fresh',
    })
    rerender(<ApplicationLayout appName="example" />)
    expect(screen.getByText('Application content')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
  })

  it('keeps the setup panel mounted during subsequent polling', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
      requestId: 'fresh',
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'fresh',
    })
    rerender(<ApplicationLayout appName="example" />)
    const deleteButton = screen.getByRole('button', { name: 'Delete application' })

    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
      requestId: 'poll',
    })
    rerender(<ApplicationLayout appName="example" />)

    expect(screen.getByRole('button', { name: 'Delete application' })).toBe(deleteButton)
    expect(screen.queryByText('Loading…')).toBeNull()
  })

  it('shows readers a message without setup or delete actions', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: false },
      isSuccess: true,
      isFetching: true,
      requestId: 'fresh',
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: false },
      isSuccess: true,
      isFetching: false,
      requestId: 'fresh',
    })
    rerender(<ApplicationLayout appName="example" />)

    expect(screen.getByText(/Contact an application administrator/)).toBeTruthy()
    expect(screen.queryByText('Continue with application setup')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Delete application' })).toBeNull()
  })

  it('waits for a fresh request when changing applications', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
      requestId: 'first',
    })
    const { rerender } = render(<ApplicationLayout appName="first" />)
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'first',
    })
    rerender(<ApplicationLayout appName="first" />)
    expect(screen.getByText('Finish setting up your application')).toBeTruthy()

    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
      requestId: 'second-cached',
    })
    rerender(<ApplicationLayout appName="second" />)
    expect(screen.getByText('Loading…')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
  })
})
