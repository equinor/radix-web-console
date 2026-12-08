import { render, screen } from '@testing-library/react'
import { ApplicationLayout } from './ApplicationLayout'

const { getApplication } = vi.hoisted(() => ({ getApplication: vi.fn() }))

vi.mock('../../store/radix-api', () => ({ useGetApplicationQuery: getApplication }))
vi.mock('../../components/layout-app', () => ({
  LayoutApp: (props: { children: React.ReactNode }) => props.children,
}))
vi.mock('../../components/document-title', () => ({ DocumentTitle: () => null }))
vi.mock('../../components/delete-application-button/DeleteApplicationButton', () => ({
  DeleteApplicationButton: () => null,
}))
vi.mock('../../router/routes', () => ({ routes: { createApplication: '/create/:appName?' } }))
vi.mock('react-router', () => ({
  Link: () => null,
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

  it('waits for fresh data instead of showing the setup panel from cached empty environments', () => {
    getApplication.mockReturnValue({
      currentData: { environments: [], userIsAdmin: true },
      isSuccess: true,
      isFetching: true,
    })
    const { rerender } = render(<ApplicationLayout appName="example" />)

    expect(screen.queryByText('Finish setting up your application')).toBeNull()
    expect(screen.getByText('Loading…')).toBeTruthy()

    getApplication.mockReturnValue({
      currentData: { environments: [{ name: 'dev' }], userIsAdmin: true },
      isSuccess: true,
      isFetching: false,
    })
    rerender(<ApplicationLayout appName="example" />)

    expect(screen.getByText('Application content')).toBeTruthy()
    expect(screen.queryByText('Finish setting up your application')).toBeNull()
  })
})
