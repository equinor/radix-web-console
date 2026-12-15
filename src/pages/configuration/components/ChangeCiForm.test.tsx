import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChangeConfigurationItemForm } from './ChangeCiForm'

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }))

vi.mock('../../../store/radix-api', () => ({
  useModifyRegistrationDetailsMutation: () => [mutate, { isLoading: false }],
}))
vi.mock('../../../store/service-now-api', () => ({
  useGetApplicationQuery: ({ appId }: { appId: number }) => ({
    currentData: appId === 123 ? { appId, name: 'Current item' } : undefined,
  }),
  serviceNowApi: {
    endpoints: {
      getApplications: {
        useLazyQuery: () => [() => ({ unwrap: () => Promise.resolve([{ appId: 456, name: 'New item' }]) })],
      },
    },
  },
}))

describe('ChangeConfigurationItemForm', () => {
  it('clears the selected configuration item on backspace', async () => {
    const user = userEvent.setup()
    render(<ChangeConfigurationItemForm appName="example" configurationItem="123" />)

    await user.click(screen.getByRole('button', { name: 'Change configuration item' }))
    await user.click(screen.getByRole('combobox', { name: 'Configuration item' }))
    await user.keyboard('{Backspace}')

    expect(screen.queryByText('Current item')).toBeNull()
  })

  it('does not allow saving an empty configuration item', async () => {
    const user = userEvent.setup()
    render(<ChangeConfigurationItemForm appName="example" configurationItem="123" />)

    await user.click(screen.getByRole('button', { name: 'Change configuration item' }))
    await user.click(screen.getByRole('combobox', { name: 'Configuration item' }))
    await user.keyboard('{Backspace}')

    expect(screen.getAllByRole('button', { name: 'Change configuration item' })[1].hasAttribute('disabled')).toBe(true)
    expect(mutate).not.toHaveBeenCalled()
  })

  it('enables submission when a different configuration item is selected', async () => {
    const user = userEvent.setup()
    render(<ChangeConfigurationItemForm appName="example" configurationItem="123" />)

    await user.click(screen.getByRole('button', { name: 'Change configuration item' }))
    await user.type(screen.getByRole('combobox', { name: 'Configuration item' }), 'New')
    await user.click(await screen.findByText('New item'))
    expect(screen.getAllByRole('button', { name: 'Change configuration item' })[1].hasAttribute('disabled')).toBe(false)
  })
})
