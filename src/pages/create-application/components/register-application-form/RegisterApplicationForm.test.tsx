import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { RegisterApplicationForm } from './RegisterApplicationForm'
import type { RegistrationFormValues } from './registrationForm.types'

vi.mock('../../../../store/service-now-api', () => ({
  useGetApplicationQuery: () => ({
    currentData: { appId: 123, name: 'Example item' },
    isLoading: false,
    isError: false,
  }),
  serviceNowApi: { endpoints: { getApplications: { useLazyQuery: () => [vi.fn()] } } },
}))
vi.mock('../../../../store/ms-graph-api', () => ({
  useGetAdGroupsQuery: () => ({ currentData: [] }),
  useGetAdServicePrincipalQuery: () => ({ currentData: [] }),
  useLazySearchAdGroupsQuery: () => [vi.fn(), { isFetching: false }],
  useLazySearchAdServicePrincipalsQuery: () => [vi.fn(), { isFetching: false }],
}))

const RegistrationForm = (props: { readonly hasRegisteredApp: boolean }) => {
  const [registration, setRegistration] = useState<RegistrationFormValues>({
    name: 'example',
    repository: '',
    configBranch: 'main',
    radixConfigFullName: 'radixconfig.yaml',
    configurationItem: 123,
    adGroups: [],
    adUsers: [],
  })

  return (
    <RegisterApplicationForm
      registration={registration}
      onChange={setRegistration}
      hasRegisteredApp={props.hasRegisteredApp}
      isSubmitting={false}
      warnings={[]}
      acknowledgeWarnings={false}
      onAcknowledgeWarningsChange={() => {}}
    />
  )
}

describe('RegisterApplicationForm', () => {
  it.each([false, true])('clears the configuration item when hasRegisteredApp is %s', async (hasRegisteredApp) => {
    const user = userEvent.setup()
    render(<RegistrationForm hasRegisteredApp={hasRegisteredApp} />)

    expect(screen.getByText('Example item')).toBeTruthy()
    await user.click(screen.getByRole('combobox', { name: 'Configuration item' }))
    await user.keyboard('{Backspace}')

    expect(screen.queryByText('Example item')).toBeNull()
  })
})
