import { Accordion, Typography } from '@equinor/eds-core-react'

import '../style.css'
import { DeleteApplicationButton } from '../../../components/delete-application-button/DeleteApplicationButton'

interface DeleteApplicationFormProps {
  readonly appName: string
}

export const DeleteApplicationForm = ({ appName }: DeleteApplicationFormProps) => {
  return (
    <Accordion className="accordion" chevronPosition="right">
      <Accordion.Item>
        <Accordion.Header>
          <Accordion.HeaderTitle>
            <Typography>Delete application</Typography>
          </Accordion.HeaderTitle>
        </Accordion.Header>
        <Accordion.Panel>
          <div className="grid grid--gap-medium">
            <Typography>Once you delete an application there is no going back</Typography>
            <div>
              <DeleteApplicationButton appName={appName} />
            </div>
          </div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}
