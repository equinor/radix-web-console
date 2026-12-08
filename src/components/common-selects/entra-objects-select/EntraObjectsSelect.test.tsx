import { render, screen } from '@testing-library/react'
import { EntraObjectsSelect } from './EntraObjectsSelect'

const { getAdGroups, getServicePrincipals } = vi.hoisted(() => ({
  getAdGroups: vi.fn(),
  getServicePrincipals: vi.fn(),
}))

vi.mock('../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: getAdGroups,
  useGetAdServicePrincipalQuery: getServicePrincipals,
}))
vi.mock('./useEntraObjectsSearch', () => ({
  useEntraObjectsSearch: () => ({ loadSelectOptions: () => {}, isSearching: false }),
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
})
