import { Icon } from '@equinor/eds-core-react'
import { computer, group } from '@equinor/eds-icons'
import clsx from 'clsx'
import { components, type GroupBase, type MultiValueGenericProps } from 'react-select'
import type { EntraObjectOption } from './entraObjectsSelect.types'
import styles from './entraObjectsSelect.module.css'

/** Chip label for a selected Entra object, with a type icon and a warning tint for unknown ids */
export const EntraObjectOptionLabel = (
  props: MultiValueGenericProps<EntraObjectOption, true, GroupBase<EntraObjectOption>>
) => {
  const { data } = props

  return (
    <span className={clsx(styles.optionLabel, data.isUnknown && styles.unknown)}>
      <Icon data={data.type === 'Group' ? group : computer} size={16} />
      <components.MultiValueLabel {...props} />
    </span>
  )
}
