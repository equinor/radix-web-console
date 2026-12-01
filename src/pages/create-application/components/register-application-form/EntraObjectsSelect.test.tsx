import { render, screen } from '@testing-library/react'
import { EntraObjectsSelect } from './EntraObjectsSelect'
import type { EntraObjectOption } from './entraObjectsSelect.types'

const { getGroups, getServicePrincipals } = vi.hoisted(() => ({
  getGroups: vi.fn(),
  getServicePrincipals: vi.fn(),
}))

vi.mock('../../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: getGroups,
  useGetAdServicePrincipalQuery: getServicePrincipals,
  useLazySearchAdGroupsQuery: () => [vi.fn(), { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [vi.fn(), { isFetching: false }],
}))
vi.mock('../../../../components/async-select-field/AsyncSelectField', () => ({
  AsyncSelectField: (props: { value: EntraObjectOption[] }) => (
    <div>
      {props.value.map((option) => (
        <span key={option.id} data-testid={option.id} data-unknown={option.isUnknown}>
          {option.displayName}
        </span>
      ))}
    </div>
  ),
}))
vi.mock('../../../../components/component/unknown-ad-groups-alert', () => ({
  UnknownADGroupsAlert: () => <div>Unknown Entra objects</div>,
}))

describe('EntraObjectsSelect stored IDs', () => {
  beforeEach(() => {
    getGroups.mockReturnValue({ currentData: undefined, isFetching: true, isUninitialized: false })
    getServicePrincipals.mockReturnValue({ currentData: [], isFetching: false, isUninitialized: false })
  })

  it('does not mark an ID as unknown while its Entra lookup is pending', () => {
    render(<EntraObjectsSelect label="Administrators" adGroups={['group-id']} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByTestId('group-id').getAttribute('data-unknown')).toBe('false')
    expect(screen.queryByText('Unknown Entra objects')).toBeNull()
  })

  it('marks an ID as unknown when a completed lookup does not find it', () => {
    getGroups.mockReturnValue({ currentData: [], isFetching: false, isUninitialized: false })
    render(<EntraObjectsSelect label="Administrators" adGroups={['group-id']} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByTestId('group-id').getAttribute('data-unknown')).toBe('true')
    expect(screen.getByText('Unknown Entra objects')).toBeTruthy()
  })

  it('shows the resolved name without marking the ID as unknown', () => {
    getGroups.mockReturnValue({
      currentData: [{ id: 'group-id', displayName: 'Example group' }],
      isFetching: false,
      isUninitialized: false,
    })
    render(<EntraObjectsSelect label="Administrators" adGroups={['group-id']} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByTestId('group-id').textContent).toBe('Example group')
    expect(screen.getByTestId('group-id').getAttribute('data-unknown')).toBe('false')
  })

  it('shows a lookup error without marking the group as unknown when Entra fails', () => {
    getGroups.mockReturnValue({
      currentData: undefined,
      isFetching: false,
      isUninitialized: false,
      isError: true,
      error: new Error('Entra unavailable'),
    })
    render(<EntraObjectsSelect label="Administrators" adGroups={['group-id']} adUsers={[]} onChange={() => {}} />)

    expect(screen.getByRole('alert').textContent).toContain('Could not load Entra groups.')
    expect(screen.getByTestId('group-id').getAttribute('data-unknown')).toBe('false')
    expect(screen.queryByText('Unknown Entra objects')).toBeNull()
  })
})
