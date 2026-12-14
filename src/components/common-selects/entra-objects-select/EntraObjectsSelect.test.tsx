import { render, screen } from '@testing-library/react'
import { EntraObjectsSelect } from './EntraObjectsSelect'

const { getAdGroups, getServicePrincipals, searchState } = vi.hoisted(() => ({
  getAdGroups: vi.fn(),
  getServicePrincipals: vi.fn(),
  searchState: vi.fn(),
}))

vi.mock('../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: getAdGroups,
  useGetAdServicePrincipalQuery: getServicePrincipals,
}))
vi.mock('./useEntraObjectsSearch', () => ({
  useEntraObjectsSearch: searchState,
}))
vi.mock('../../async-select-field/AsyncSelectField', () => ({
  AsyncSelectField: (props: { value?: readonly { displayName: string }[] }) => (
    <div data-testid="selected-options">{props.value?.map((option) => option.displayName).join(', ')}</div>
  ),
}))
vi.mock('./EntraObjectOptionLabel', () => ({ EntraObjectOptionLabel: () => null }))
vi.mock('../../component/unknown-ad-groups-alert', () => ({ UnknownADGroupsAlert: () => null }))

describe('EntraObjectsSelect', () => {
  beforeEach(() => {
    searchState.mockReturnValue({ loadSelectOptions: () => {}, isSearching: false })
    getAdGroups.mockImplementation(({ ids }: { ids: string[] }) => ({
      currentData: ids.map((id) => ({ id, displayName: `Group ${id}` })),
      isFetching: false,
      isUninitialized: false,
      isError: false,
    }))
    getServicePrincipals.mockImplementation(({ ids }: { ids: string[] }) => ({
      currentData: ids.map((id) => ({ id, displayName: `Service principal ${id}` })),
      isFetching: false,
      isUninitialized: false,
      isError: false,
    }))
  })

  it('updates the displayed selection when its Entra ID props change', () => {
    const { rerender } = render(
      <EntraObjectsSelect label="Administrators" adGroups={['group-1']} adUsers={[]} onChange={() => {}} />
    )

    expect(screen.getByTestId('selected-options').textContent).toBe('Group group-1')

    rerender(<EntraObjectsSelect label="Administrators" adGroups={['group-2']} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByTestId('selected-options').textContent).toBe('Group group-2')
  })

  it('shows a search failure inline', () => {
    searchState.mockReturnValue({
      loadSelectOptions: () => {},
      isSearching: false,
      searchError: { cause: 'Graph unavailable' },
    })

    render(<EntraObjectsSelect label="Administrators" adGroups={[]} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByRole('alert').textContent).toContain('Could not search Entra ID.')
    expect(screen.getByRole('alert').textContent).toContain('Graph unavailable')
  })
})
