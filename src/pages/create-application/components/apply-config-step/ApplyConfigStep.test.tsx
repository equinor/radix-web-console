import { render, screen } from '@testing-library/react'
import { ApplyConfigStep } from './ApplyConfigStep'

vi.mock('../radix-config-source/RadixConfigSource', () => ({ RadixConfigSource: () => null }))
vi.mock('./ApplyConfigLog', () => ({ ApplyConfigLog: () => null }))
vi.mock('./ApplyConfigSuccess', () => ({ ApplyConfigSuccess: () => <div>Setup complete</div> }))

const registration = {
  name: 'example',
  repository: 'https://github.com/example/app',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
}
const applyConfig = {
  status: 'succeeded' as const,
  latestJob: undefined,
  isApplying: false,
  applyConfig: vi.fn(),
  applyErrorMessage: undefined,
  jobErrorMessage: undefined,
}

describe('ApplyConfigStep', () => {
  it('waits for environments after a successful job', () => {
    render(<ApplyConfigStep registration={registration} applyConfig={applyConfig} isSetupComplete={false} />)

    expect(screen.getByText(/Waiting for your application environments/)).toBeTruthy()
    expect(screen.queryByText('Setup complete')).toBeNull()
  })

  it('shows completion when the config is applied', () => {
    render(<ApplyConfigStep registration={registration} applyConfig={applyConfig} isSetupComplete />)

    expect(screen.getByText('Setup complete')).toBeTruthy()
  })
})
