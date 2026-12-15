import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigurationItemSelect } from './ConfigurationItemSelect'

const { getApplication, searchApplications } = vi.hoisted(() => ({
  getApplication: vi.fn(),
  searchApplications: vi.fn(),
}))

vi.mock('../../../store/service-now-api', () => ({
  useGetApplicationQuery: getApplication,
  serviceNowApi: { endpoints: { getApplications: { useLazyQuery: () => [searchApplications] } } },
}))
describe('ConfigurationItemSelect lookup errors', () => {
  beforeEach(() => {
    getApplication.mockReset()
    getApplication.mockReturnValue({ data: undefined, isLoading: false, isError: false })
    searchApplications.mockReset()
  })

  it('shows an error when the saved configuration item cannot be loaded', () => {
    getApplication.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('ServiceNow unavailable'),
    })

    render(<ConfigurationItemSelect configurationItem={123} onChange={() => {}} />)

    expect(screen.getByRole('alert').textContent).toContain('Could not load the configuration item.')
  })

  it('updates the displayed item when the configuration item prop changes', () => {
    getApplication.mockImplementation(({ appId }: { appId: number }) => ({
      currentData: { appId, name: `Item ${appId}` },
      isLoading: false,
      isError: false,
    }))

    const { rerender } = render(<ConfigurationItemSelect configurationItem={123} onChange={() => {}} />)

    expect(screen.getByText('Item 123')).toBeTruthy()

    rerender(<ConfigurationItemSelect configurationItem={456} onChange={() => {}} />)

    expect(screen.queryByText('Item 123')).toBeNull()
    expect(screen.getByText('Item 456')).toBeTruthy()
  })

  it('shows an error when searching configuration items fails', async () => {
    searchApplications.mockReturnValue({ unwrap: () => Promise.reject(new Error('ServiceNow unavailable')) })
    render(<ConfigurationItemSelect onChange={() => {}} />)

    await userEvent.type(screen.getByRole('combobox', { name: 'Configuration item' }), 'example')

    expect((await screen.findByRole('alert')).textContent).toContain('Could not search configuration items.')
  })
})
