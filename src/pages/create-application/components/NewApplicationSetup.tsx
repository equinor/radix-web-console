import { getScrollParent } from '../applicationSetup.utils'
import { useNewApplicationRegistration } from '../hooks/useApplicationRegistration/useNewApplicationRegistration'
import { useSetupNavigation } from '../hooks/useSetupNavigation'
import { ApplicationSetupLayout } from './ApplicationSetupLayout'
import { RegistrationStep } from './RegistrationStep'

export const NewApplicationSetup = () => {
  const registration = useNewApplicationRegistration()
  const navigation = useSetupNavigation({ mode: 'new', isSubmitting: registration.isSubmitting })

  const registerApplication = async () => {
    const scrollParent = getScrollParent(navigation.containerRef.current)
    if (await registration.submitRegistration()) {
      scrollParent.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <ApplicationSetupLayout navigation={navigation}>
      <RegistrationStep registration={registration} onSubmit={registerApplication} />
    </ApplicationSetupLayout>
  )
}
