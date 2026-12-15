import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EntraObjectsSelect } from './EntraObjectsSelect'

const { getAdGroups, getServicePrincipals, searchGroups, searchServicePrincipals } = vi.hoisted(() => ({
  getAdGroups: vi.fn(),
  getServicePrincipals: vi.fn(),
  searchGroups: vi.fn(),
  searchServicePrincipals: vi.fn(),
}))

vi.mock('../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: getAdGroups,
  useGetAdServicePrincipalQuery: getServicePrincipals,
  useLazySearchAdGroupsQuery: () => [searchGroups, { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [searchServicePrincipals, { isFetching: false }],
}))

describe('EntraObjectsSelect', () => {
  beforeEach(() => {
    searchGroups.mockReset()
    searchServicePrincipals.mockReset()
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

    expect(screen.getByText('Group group-1')).toBeTruthy()

    rerender(<EntraObjectsSelect label="Administrators" adGroups={['group-2']} adUsers={[]} onChange={() => {}} />)

    expect(screen.queryByText('Group group-1')).toBeNull()
    expect(screen.getByText('Group group-2')).toBeTruthy()
  })

  it('shows a search failure inline and clears it when another search starts', async () => {
    searchGroups.mockReturnValue({ unwrap: () => Promise.reject('Graph unavailable') })
    searchServicePrincipals.mockReturnValue({ unwrap: () => Promise.resolve({ value: [] }) })
    const user = userEvent.setup()
    render(<EntraObjectsSelect label="Administrators" adGroups={[]} adUsers={[]} onChange={() => {}} />)

    await user.type(screen.getByRole('combobox', { name: 'Administrators' }), 'group')
    expect((await screen.findByRole('alert')).textContent).toContain('Could not search Entra ID.')
    expect(screen.getByRole('alert').textContent).toContain('Graph unavailable')
    await user.clear(screen.getByRole('combobox', { name: 'Administrators' }))
    await user.type(screen.getByRole('combobox', { name: 'Administrators' }), 'new')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
