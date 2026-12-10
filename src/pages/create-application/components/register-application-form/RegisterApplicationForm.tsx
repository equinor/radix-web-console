import { Checkbox, List, TextField, Typography } from '@equinor/eds-core-react'
import { Banner } from '../../../../components/banner/Banner'
import { ConfigurationItemSelect } from '../../../../components/common-selects/configuration-item-select/ConfigurationItemSelect'
import { EntraObjectsSelect } from '../../../../components/common-selects/entra-objects-select/EntraObjectsSelect'
import { ExternalLink } from '../../../../components/link/external-link'
import { externalUrls } from '../../../../externalUrls'
import { getFetchErrorMessage } from '../../../../store/utils/parse-errors'
import type { RegistrationFormValues } from './RegisterApplicationForm.types'
import styles from './registerApplicationForm.module.css'

interface RegisterApplicationFormProps {
  readonly registration: RegistrationFormValues
  readonly onChange: (registration: RegistrationFormValues) => void
  /**
   * When true, indicates that the application has already been registered,
   * this will turn the form into a edit mode where certain fields are locked and cannot be changed.
   */
  readonly hasRegisteredApp: boolean
  readonly isSubmitting: boolean
  readonly error?: { cause: unknown }
  /** In some cases (eg. playground) there may be warnings that need to be acknowledged by the user before proceeding */
  readonly warnings: string[]
  readonly acknowledgeWarnings: boolean
  readonly onAcknowledgeWarningsChange: (acknowledgeWarnings: boolean) => void
}

export const RegisterApplicationForm = (props: RegisterApplicationFormProps) => {
  const {
    registration,
    onChange,
    hasRegisteredApp,
    isSubmitting,
    error,
    warnings,
    acknowledgeWarnings,
    onAcknowledgeWarningsChange,
  } = props

  const updateField = (field: keyof RegistrationFormValues) => (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...registration, [field]: event.target.value })
  }

  const nameFieldHelperText = hasRegisteredApp ? (
    'The name cannot be changed after registration'
  ) : (
    <span>
      Must be exactly the same as <em>name</em> in <em>radixconfig.yaml</em> file. Lower case; no spaces or special
      characters
    </span>
  )

  return (
    <div className={styles.form}>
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

      <fieldset className={styles.fieldset} disabled={isSubmitting}>
        <TextField
          label="Name"
          // @ts-expect-error Textfield does actually allow JSX
          helperText={nameFieldHelperText}
          name="name"
          value={registration.name}
          onChange={updateField('name')}
          disabled={hasRegisteredApp}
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
        <ConfigurationItemSelect
          name="configurationItem"
          configurationItem={registration.configurationItem}
          onChange={(configurationItem) => onChange({ ...registration, configurationItem: configurationItem?.appId })}
          disabled={isSubmitting}
        />
        <EntraObjectsSelect
          name="adGroups"
          label="Administrators"
          adGroups={registration.adGroups}
          adUsers={registration.adUsers}
          onChange={(selection) => onChange({ ...registration, ...selection })}
          disabled={isSubmitting}
        />
      </fieldset>

      {error && (
        <div role="alert">
          <Banner variant="danger">
            <Banner.Title>Failed to {hasRegisteredApp ? 'update' : 'create'} application.</Banner.Title>
            <Banner.Message>{getFetchErrorMessage(error.cause)}</Banner.Message>
          </Banner>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="grid grid--gap-medium">
          <List>
            {warnings.map((warning, index) => (
              <List.Item key={index}>
                <Banner variant="warning">
                  <Banner.Message>{warning}</Banner.Message>
                </Banner>
              </List.Item>
            ))}
          </List>
          <Checkbox
            label="Proceed with warnings"
            name="acknowledgeWarnings"
            checked={acknowledgeWarnings}
            disabled={isSubmitting}
            onChange={(event) => onAcknowledgeWarningsChange(event.target.checked)}
          />
        </div>
      )}
    </div>
  )
}
