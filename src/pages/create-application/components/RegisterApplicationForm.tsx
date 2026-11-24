import { TextField, Typography } from '@equinor/eds-core-react'
import { AppConfigAdGroups } from '../../../components/app-config-ad-groups'
import { AppConfigConfigurationItem } from '../../../components/app-config-ci'
import { Banner } from '../../../components/banner/Banner'
import { ExternalLink } from '../../../components/link/external-link'
import { externalUrls } from '../../../externalUrls'

export type RegistrationFormValues = {
  name: string
  repository: string
  configBranch: string
  radixConfigFullName: string
  configurationItem: number
  adGroups: string[]
}

interface RegisterApplicationFormProps {
  registration: RegistrationFormValues
  onChange: (registration: RegistrationFormValues) => void
}

export const RegisterApplicationForm = (props: RegisterApplicationFormProps) => {
  const { registration, onChange } = props

  const updateField = (field: keyof RegistrationFormValues) => (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...registration, [field]: event.target.value })
  }

  return (
    <div>
      <Banner>
        <div>
          <Typography>
            Your application needs a GitHub repository with a radixconfig.yaml file and a Dockerfile.
          </Typography>
          <Typography>
            You can read about <ExternalLink href={externalUrls.referenceRadixConfig}>radixconfig.yaml</ExternalLink>{' '}
            and <ExternalLink href={externalUrls.guideDockerfileComponent}>Dockerfile best practices</ExternalLink>.
          </Typography>
          <Typography>
            Need help? Get in touch on our{' '}
            <ExternalLink href={externalUrls.slackRadixSupport}>Slack support channel</ExternalLink>
          </Typography>
        </div>
      </Banner>

      <fieldset>
        <TextField
          label="Name"
          // @ts-expect-error Textfield does actually allow JSX
          helperText={
            <span>
              Must be exactly the same as <em>name</em> in <em>radixconfig.yaml</em> file. Lower case; no spaces or
              special characters
            </span>
          }
          name="name"
          value={registration.name}
          onChange={updateField('name')}
        />
        <TextField
          label="GitHub repository"
          helperText="Full URL, e.g. 'https://github.com/equinor/my-app'"
          name="repository"
          value={registration.repository}
          onChange={updateField('repository')}
        />
        <TextField
          label="Config Branch"
          // @ts-expect-error Textfield does actually allow JSX
          helperText={
            <span>
              The name of the branch where Radix will read the <em>radixconfig.yaml</em> from, e.g. 'main' or 'master'
            </span>
          }
          name="configBranch"
          value={registration.configBranch}
          onChange={updateField('configBranch')}
        />
        <TextField
          label="Config file"
          helperText="The name and optionally the path of the Radix config file. Located in the repository root folder of the config branch"
          name="radixConfigFullName"
          value={registration.radixConfigFullName}
          onChange={updateField('radixConfigFullName')}
        />
        <AppConfigConfigurationItem
          name="configurationItem"
          configurationItem={Number(registration?.configurationItem)}
        />
        <AppConfigAdGroups
          name="adGroups"
          adGroups={registration?.adGroups}
          onChange={(items) => onChange({ ...registration, adGroups: items })}
          labeling="Administrators"
        />
      </fieldset>
    </div>
  )
}
