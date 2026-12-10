import { Typography } from '@equinor/eds-core-react'
import clsx from 'clsx'
import { useId } from 'react'
import { components, type GroupBase, type IndicatorsContainerProps } from 'react-select'
import ReactAsyncSelect, { type AsyncProps } from 'react-select/async'
import styles from './asyncSelectField.module.css'
import './asyncSelectField.types'
import { SelectInfoButton } from './SelectInfoButton'

type AsyncSelectFieldProps<Option, IsMulti extends boolean, Group extends GroupBase<Option>> = Omit<
  AsyncProps<Option, IsMulti, Group>,
  'inputId' | 'aria-labelledby' | 'aria-describedby'
> & {
  readonly label: string
  readonly helperText?: string
}

/**
 * react-select/async wrapped with an EDS-styled label and helper text.
 *
 * For single-value selects, it supports passing `renderInfoPopoverContent` to show an info button
 * whose popover displays details for the selected option.
 */
export const AsyncSelectField = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: AsyncSelectFieldProps<Option, IsMulti, Group>
) => {
  const { label, helperText, className, components: componentOverrides, ...selectProps } = props
  const inputId = useId()
  const helperTextId = useId()

  return (
    <div className={clsx(styles.field, className)}>
      <Typography
        as="label"
        htmlFor={inputId}
        group="input"
        variant="label"
        color="var(--eds_text_static_icons__tertiary)"
        className={styles.label}
      >
        {label}
      </Typography>

      <ReactAsyncSelect<Option, IsMulti, Group>
        {...selectProps}
        inputId={inputId}
        aria-describedby={helperText ? helperTextId : undefined}
        components={{ DropdownIndicator: null, IndicatorsContainer, ...componentOverrides }}
      />
      {helperText && (
        <Typography
          id={helperTextId}
          group="input"
          variant="helper"
          color="var(--eds_text_static_icons__tertiary)"
          className={styles.helperText}
        >
          {helperText}
        </Typography>
      )}
    </div>
  )
}

const IndicatorsContainer = <Option, IsMulti extends boolean, Group extends GroupBase<Option>>(
  props: IndicatorsContainerProps<Option, IsMulti, Group>
) => {
  const { children, ...indicatorsContainerProps } = props
  const { renderInfoPopoverContent, getOptionLabel, getOptionValue } = props.selectProps
  const [selectedOption] = props.getValue()
  // The info popover describes one option, so it only applies to single-value selects
  const showInfoButton = !props.isMulti && selectedOption && renderInfoPopoverContent

  return (
    <components.IndicatorsContainer {...indicatorsContainerProps}>
      {showInfoButton && (
        <SelectInfoButton
          // Keyed so the popover's open state resets when the value changes
          key={getOptionValue(selectedOption)}
          ariaLabel={`Show details for ${getOptionLabel(selectedOption)}`}
          popoverContent={renderInfoPopoverContent(selectedOption)}
        />
      )}
      {children}
    </components.IndicatorsContainer>
  )
}
