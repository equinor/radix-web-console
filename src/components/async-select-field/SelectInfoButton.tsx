import { Button, Icon, Popover } from '@equinor/eds-core-react'
import { info_circle } from '@equinor/eds-icons'
import { type ReactNode, useRef, useState } from 'react'

interface SelectInfoButtonProps {
  readonly ariaLabel: string
  readonly popoverContent: ReactNode
}

/** Info button with a details popover, designed to sit inside react-select's indicators container */
export const SelectInfoButton = (props: SelectInfoButtonProps) => {
  const { ariaLabel, popoverContent } = props
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // react-select opens its menu on mousedown and handles clicks anywhere inside the control,
  // so interactions with the button or popover must not bubble up to it
  const stopEventFromReachingSelect = (event: React.SyntheticEvent) => {
    event.stopPropagation()
  }

  return (
    <span onMouseDown={stopEventFromReachingSelect} onClick={stopEventFromReachingSelect}>
      <Button
        type="button"
        ref={buttonRef}
        variant="ghost_icon"
        aria-label={ariaLabel}
        aria-expanded={isPopoverOpen}
        onClick={() => setIsPopoverOpen((isOpen) => !isOpen)}
      >
        <Icon data={info_circle} />
      </Button>
      <Popover anchorEl={buttonRef.current} open={isPopoverOpen} onClose={() => setIsPopoverOpen(false)}>
        <Popover.Content>{popoverContent}</Popover.Content>
      </Popover>
    </span>
  )
}
