import { Typography } from '@equinor/eds-core-react'
import type { Application } from '../../../store/service-now-api'
import { configVariables } from '../../../utils/config'
import { ExternalLink } from '../../link/external-link'

interface ConfigurationItemDetailsProps {
  readonly configurationItem: Application
}

const getConfigurationItemUrl = (id: string) => configVariables.CMDB_CI_URL.replace(/{CIID}/g, encodeURIComponent(id))

/** Details for a ServiceNow configuration item, shown in the select's info popover */
export const ConfigurationItemDetails = (props: ConfigurationItemDetailsProps) => {
  const { configurationItem } = props

  return (
    <dl className="grid grid--gap-small">
      <div>
        <Typography as="dt" group="input" variant="label">
          Name
        </Typography>
        <Typography as="dd">
          <ExternalLink href={getConfigurationItemUrl(configurationItem.id)}>{configurationItem.name}</ExternalLink>
        </Typography>
      </div>
      <div>
        <Typography as="dt" group="input" variant="label">
          App ID
        </Typography>
        <Typography as="dd">{configurationItem.appId || 'N/A'}</Typography>
      </div>
      <div>
        <Typography as="dt" group="input" variant="label">
          Business Solution Owner
        </Typography>
        <Typography as="dd">{configurationItem.businessSolutionOwner || 'N/A'}</Typography>
      </div>
      <div>
        <Typography as="dt" group="input" variant="label">
          Technical Contact Persons
        </Typography>
        <Typography as="dd">{configurationItem.technicalContactPersons || 'N/A'}</Typography>
      </div>
      <div>
        <Typography as="dt" group="input" variant="label">
          Description
        </Typography>
        <Typography as="dd">{configurationItem.description || 'N/A'}</Typography>
      </div>
    </dl>
  )
}
