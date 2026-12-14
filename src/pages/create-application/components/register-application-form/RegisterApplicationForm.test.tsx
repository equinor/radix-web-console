import { fireEvent, render, screen } from '@testing-library/react'
import { RegisterApplicationForm } from './RegisterApplicationForm'

vi.mock('../../../../components/common-selects/configuration-item-select/ConfigurationItemSelect', () => ({
  ConfigurationItemSelect: (props: { onChange: (item: null) => void }) => (
    <button type="button" onClick={() => props.onChange(null)}>
      Clear configuration item
    </button>
  ),
}))
vi.mock('../../../../components/common-selects/entra-objects-select/EntraObjectsSelect', () => ({
  EntraObjectsSelect: () => null,
}))

describe('RegisterApplicationForm', () => {
  it.each([false, true])('clears the configuration item when hasRegisteredApp is %s', (hasRegisteredApp) => {
    const onChange = vi.fn()
    render(
      <RegisterApplicationForm
        registration={{
          name: 'example',
          repository: '',
          configBranch: 'main',
          radixConfigFullName: 'radixconfig.yaml',
          configurationItem: 123,
          adGroups: [],
          adUsers: [],
        }}
        onChange={onChange}
        hasRegisteredApp={hasRegisteredApp}
        isSubmitting={false}
        warnings={[]}
        acknowledgeWarnings={false}
        onAcknowledgeWarningsChange={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear configuration item' }))

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ configurationItem: undefined }))
  })
})
