import type { ReactNode } from 'react'
import type { GroupBase } from 'react-select'
// Augmentation can only merge into a module that is part of the program, so pull it in explicitly
import type {} from 'react-select/base'

/**
 * Extra props our AsyncSelectField passes to react-select so custom inner
 * components (e.g. the indicators container) can read them via `selectProps`.
 */
declare module 'react-select/base' {
  export interface Props<Option, IsMulti extends boolean, Group extends GroupBase<Option>> {
    /** When set, an info button is shown next to the clear button, opening a popover with this content */
    renderInfoPopoverContent?: (option: Option) => ReactNode
  }
}
