import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import type { JobSummary } from '../../store/radix-api'
import { CreateApplicationPage } from './CreateApplicationPage'

const { getApplication } = vi.hoisted(() => ({ getApplication: vi.fn() }))

vi.mock('../../store/radix-api', () => ({ useGetApplicationQuery: getApplication }))
vi.mock('./components/CreateApplicationWizard', () => ({
  CreateApplicationWizard: (props: { initialApplyJob?: JobSummary }) => (
    <div>{props.initialApplyJob?.name ?? 'No apply job'}</div>
  ),
}))

describe('CreateApplicationPage', () => {
  it('passes the latest apply job from the existing application to the wizard', () => {
    getApplication.mockReturnValue({
      data: {
        registration: {
          name: 'example',
          repository: '',
          configBranch: 'main',
          adGroups: [],
          adUsers: [],
        },
        jobs: [
          { name: 'apply-old', pipeline: 'apply-config', created: '2024-01-01T00:00:00Z' },
          { name: 'apply-latest', pipeline: 'apply-config', created: '2024-01-02T00:00:00Z' },
          { name: 'build-latest', pipeline: 'build', created: '2024-01-03T00:00:00Z' },
        ],
      },
      isLoading: false,
      isError: false,
    })

    render(
      <MemoryRouter initialEntries={['/create/example']}>
        <Routes>
          <Route path="/create/:appName?" element={<CreateApplicationPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('apply-latest')).toBeTruthy()
    expect(getApplication).toHaveBeenLastCalledWith({ appName: 'example' }, { skip: false })
  })
})
