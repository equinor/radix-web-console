import { useState } from 'react'
import { useParams } from 'react-router'
import { AddDeployKey } from './components/AddDeployKey'
import { AddWebhook } from './components/AddWebhook'
import { ApplyConfigStep } from './components/ApplyConfigStep'
import { RegisterApplicationForm, type RegistrationFormValues } from './components/RegisterApplicationForm'
import { Wizard, type WizardStep } from './components/wizard/Wizard'
import styles from './createApplicationPage.module.css'

const INITIAL_REGISTRATION: RegistrationFormValues = {
  name: '',
  repository: '',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: 0,
  adGroups: [],
}

const APPLY_CONFIG_STEP_INDEX = 3

export const CreateApplicationPage = () => {
  const { appName } = useParams<{ appName?: string }>()

  const [registration, setRegistration] = useState<RegistrationFormValues>(INITIAL_REGISTRATION)

  const wizardSteps: WizardStep[] = [
    {
      title: 'Register Application',
      content: <RegisterApplicationForm registration={registration} onChange={setRegistration} />,
      nextButtonText: 'Register app',
      onNext: () => {
        alert('Register Application step completed')
      },
    },
    {
      title: 'Add Deploy Key',
      skipCheckMark: true,
      nextButtonText: "I've added the deploy key",
      content: <AddDeployKey registration={registration} secrets={{}} />,
    },
    {
      title: '(Optional) Add Webhook',
      skipCheckMark: true,
      content: <AddWebhook registration={registration} secrets={{}} />,
      nextButtonText: 'Continue',
    },
    {
      title: 'Apply your Radix Config',
      titleShort: 'Apply Config',
      content: (
        <ApplyConfigStep
          application={{ name: registration.name, registration: registration }}
          status="not-started"
          latestJob={null}
          isApplying={false}
          onApplyConfig={() => {}}
          configurationPageUrl="/configuration"
        />
      ),
    },
  ]

  // An existing app arrives from ApplicationLayout to finish setup, so start at Apply Config
  const initialStep = appName ? APPLY_CONFIG_STEP_INDEX : 0

  return (
    <div className={styles.centeredLayout}>
      <Wizard steps={wizardSteps} initialStep={initialStep} />
    </div>
  )
}
