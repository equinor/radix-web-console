import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getScrollParent } from '../applicationSetup.utils'
import { APPLICATION_SETUP_STEPS, SETUP_STEP_INDEX } from '../components/applicationSetup.const'

interface SetupNavigationOptions {
  readonly mode: 'new' | 'existing' | 'waiting'
  readonly hasUnsavedChanges?: boolean
  readonly isSetupComplete?: boolean
  readonly isApplyConfigInProgress?: boolean
  readonly isSubmitting?: boolean
}

export const useSetupNavigation = (options: SetupNavigationOptions) => {
  const {
    mode,
    hasUnsavedChanges = false,
    isSetupComplete = false,
    isApplyConfigInProgress = false,
    isSubmitting = false,
  } = options
  const location = useLocation()
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const searchParams = new URLSearchParams(location.search)
  const requestedIndex = APPLICATION_SETUP_STEPS.findIndex((step) => step.id === searchParams.get('step'))
  const selectedIndex = requestedIndex < 0 ? SETUP_STEP_INDEX.registration : requestedIndex
  const maxNavigableStep = mode === 'new' || hasUnsavedChanges ? SETUP_STEP_INDEX.registration : undefined
  // Nothing can be changed while the config is being applied, so the user stays on that step until it finishes
  const isLockedToApplyConfig = isSetupComplete || isApplyConfigInProgress
  const currentStep = isLockedToApplyConfig
    ? SETUP_STEP_INDEX.applyConfig
    : Math.min(selectedIndex, maxNavigableStep ?? APPLICATION_SETUP_STEPS.length - 1)
  const isNavigationDisabled = mode === 'waiting' || isLockedToApplyConfig || isSubmitting

  const getStepLocation = (stepIndex: number) => {
    const nextParams = new URLSearchParams(location.search)
    nextParams.set('step', APPLICATION_SETUP_STEPS[stepIndex].id)
    return { pathname: location.pathname, search: `?${nextParams.toString()}`, hash: location.hash }
  }

  const navigateAndScrollToStep = (stepIndex: number) => {
    void navigate(getStepLocation(stepIndex), { state: location.state })
    getScrollParent(containerRef.current).scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToStep = (stepIndex: number) => {
    if (isNavigationDisabled || stepIndex < 0 || stepIndex > (maxNavigableStep ?? APPLICATION_SETUP_STEPS.length - 1))
      return
    navigateAndScrollToStep(stepIndex)
  }

  const continueFromRegistration = () => {
    if (mode !== 'existing' || isLockedToApplyConfig || isSubmitting) return
    navigateAndScrollToStep(SETUP_STEP_INDEX.deployKey)
  }

  const redirect =
    mode !== 'waiting' && searchParams.get('step') !== APPLICATION_SETUP_STEPS[currentStep].id
      ? getStepLocation(currentStep)
      : undefined

  return {
    containerRef,
    currentStep,
    maxNavigableStep,
    isNavigationDisabled,
    navigateToStep,
    continueFromRegistration,
    redirect,
    locationState: location.state,
  }
}
