import { fireEvent, render, screen } from '@testing-library/react'
import { ConfigurationItemSelect } from './ConfigurationItemSelect'

const { getApplication, searchApplications } = vi.hoisted(() => ({
  getApplication: vi.fn(),
  searchApplications: vi.fn(),
}))

vi.mock('../../../../store/service-now-api', () => ({
  useGetApplicationQuery: getApplication,
  serviceNowApi: { endpoints: { getApplications: { useLazyQuery: () => [searchApplications] } } },
}))
vi.mock('../../../../components/async-select-field/AsyncSelectField', () => ({
  AsyncSelectField: (props: {
    loadOptions: (searchText: string, callback: () => void) => void
    value?: { name: string } | null
  }) => (
    <>
      <div data-testid="selected-item">{props.value?.name ?? 'No selection'}</div>
      <button type="button" onClick={() => props.loadOptions('example', () => {})}>
        Search
      </button>
    </>
  ),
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

    expect(screen.getByTestId('selected-item').textContent).toBe('Item 123')

    rerender(<ConfigurationItemSelect configurationItem={456} onChange={() => {}} />)

    expect(screen.getByTestId('selected-item').textContent).toBe('Item 456')
  })

  it('shows an error when searching configuration items fails', async () => {
    searchApplications.mockReturnValue({ unwrap: () => Promise.reject(new Error('ServiceNow unavailable')) })
    render(<ConfigurationItemSelect onChange={() => {}} />)

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Could not search configuration items.')
  })
})
