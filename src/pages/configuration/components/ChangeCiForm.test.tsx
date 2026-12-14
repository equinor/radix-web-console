import { fireEvent, render, screen } from '@testing-library/react'
import { ChangeConfigurationItemForm } from './ChangeCiForm'

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }))

vi.mock('../../../store/radix-api', () => ({
  useModifyRegistrationDetailsMutation: () => [mutate, { isLoading: false }],
}))
vi.mock('../../../components/common-selects/configuration-item-select/ConfigurationItemSelect', () => ({
  ConfigurationItemSelect: (props: {
    configurationItem?: number
    onChange: (item: { appId: number } | null) => void
  }) => (
    <>
      <div data-testid="configuration-item">{props.configurationItem ?? 'No selection'}</div>
      <button type="button" onClick={() => props.onChange(null)}>
        Clear
      </button>
      <button type="button" onClick={() => props.onChange({ appId: 456 })}>
        Select
      </button>
    </>
  ),
}))

describe('ChangeConfigurationItemForm', () => {
  it('allows clearing the selection but does not allow saving an empty configuration item', () => {
    render(<ChangeConfigurationItemForm appName="example" configurationItem="123" />)

    fireEvent.click(screen.getByRole('button', { name: 'Change configuration item' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.getByTestId('configuration-item').textContent).toBe('No selection')
    expect(screen.getAllByRole('button', { name: 'Change configuration item' })[1].hasAttribute('disabled')).toBe(true)
    expect(mutate).not.toHaveBeenCalled()
  })

  it('enables submission when a different configuration item is selected', () => {
    render(<ChangeConfigurationItemForm appName="example" configurationItem="123" />)

    fireEvent.click(screen.getByRole('button', { name: 'Change configuration item' }))
    fireEvent.click(screen.getByRole('button', { name: 'Select' }))
    expect(screen.getAllByRole('button', { name: 'Change configuration item' })[1].hasAttribute('disabled')).toBe(false)
  })
})
