import { AuthenticatedTemplate } from '@azure/msal-react'
import { EntraObjectsSelect } from '../common-selects/entra-objects-select/EntraObjectsSelect'
import type { EntraObjectsSelection } from '../common-selects/entra-objects-select/entraObjectsSelect.types'
import './style.css'

interface Props {
  readonly name?: string
  readonly labeling: string
  readonly adGroups?: Array<string>
  readonly adUsers?: Array<string>
  readonly isDisabled?: boolean
  readonly onChange?: (selection: EntraObjectsSelection) => void
}
export const AppConfigAdGroups = (props: Props) => {
  const { name, labeling, adGroups, adUsers, isDisabled, onChange } = props

  return (
    <div className="ad-groups">
      <AuthenticatedTemplate>
        <EntraObjectsSelect
          name={name}
          label={labeling}
          adGroups={adGroups ?? []}
          adUsers={adUsers ?? []}
          disabled={isDisabled}
          onChange={(selection) => onChange?.(selection)}
        />
      </AuthenticatedTemplate>
    </div>
  )
}
