import type { IconData } from '@equinor/eds-icons'
import type { ClusterConfig } from '../../utils/config'

export type ClusterEntry = [name: string, cluster: ClusterConfig]

export interface NavAction {
  id: string
  icon: IconData
  href: string
  isExternal: boolean
  label: string
  /** Short label for desktop */
  shortLabel?: string
}
