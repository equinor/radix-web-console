declare global {
  interface Window {
    injectEnv: Record<string, string> | undefined
  }
}

export interface ClusterConfig {
  href: string
  baseUrl: string
  isDev?: boolean
  /** Inactive applications in this cluster are stopped and eventually deleted by radix-cluster-cleanup. */
  isLifecycled?: boolean
  /** Days without deployments or restarts before an application's components are stopped. Defaults to 7. */
  inactiveDaysBeforeStop?: number
  /** Total days of inactivity (from last activity, not from stop) before an application is deleted. Defaults to 28. */
  inactiveDaysBeforeDeletion?: number
}

export type ClustersType = Map<string, ClusterConfig>

const DefaultClusters =
  '{"Development":{"href":"https://console.dev.radix.equinor.com/","baseUrl":"dev.radix.equinor.com","isDev":true,"isLifecycled":true},"Playground":{"href":"https://console.playground.radix.equinor.com/","baseUrl":"playground.radix.equinor.com","isLifecycled":true},"Platform (North Europe)":{"href":"https://console.radix.equinor.com/","baseUrl":"radix.equinor.com"},"Platform 2 (West Europe)":{"href":"https://console.c2.radix.equinor.com/","baseUrl":"c2.radix.equinor.com"},"Platform 3 (Sweden Central)":{"href":"https://console.c3.radix.equinor.com/","baseUrl":"c3.radix.equinor.com"}}'

export const configVariables = {
  APP_NAME: getVariable('APP_NAME', 'Radix Web Console'),
  RADIX_DNS_ZONE: getVariable('RADIX_DNS_ZONE', 'dev.radix.equinor.com'),
  RADIX_CLUSTERNAME: getVariable('RADIX_CLUSTERNAME', 'weekly-32'),
  RADIX_CLUSTER_TYPE: getVariable('RADIX_CLUSTER_TYPE', 'development'),
  RADIX_ENVIRONMENT: getVariable('RADIX_ENVIRONMENT', 'prod'),
  OAUTH2_CLIENT_ID: getVariable('OAUTH2_CLIENT_ID', '5687b237-eda3-4ec3-a2a1-023e85a2bd84'),
  OAUTH2_AUTHORITY: getVariable(
    'OAUTH2_AUTHORITY',
    'https://login.microsoftonline.com/3aa4a235-b6e2-48d5-9195-7fcf05b459b0/v2.0'
  ),
  OAUTH2_KNOWN_AUTHORITIES: getVariable('OAUTH2_KNOWN_AUTHORITIES', ''),
  RADIXAPI_SCOPES: getVariable(
    'RADIXAPI_SCOPES',
    'openid profile offline_access 6dae42f8-4368-4678-94ff-3960e28e3630/user.read email'
  ),
  SERVICENOW_PROXY_SCOPES: getVariable(
    'SERVICENOW_PROXY_SCOPES',
    '1b4a22f1-d4a1-4b6a-81b2-fd936daf1786/Application.Read'
  ),
  SERVICENOW_PROXY_BASEURL: getVariable(
    'SERVICENOW_PROXY_BASEURL',
    'https://api-radix-servicenow-proxy-qa.dev.radix.equinor.com/api/v1'
  ),
  CMDB_CI_URL: getVariable(
    'CMDB_CI_URL',
    'https://equinor.service-now.com/selfservice?id=form&table=cmdb_ci_business_app&sys_id={CIID}'
  ),
  CLUSTERS: JSON.parse(getVariable('CLUSTERS', DefaultClusters)) as ClustersType,
}

function getVariable(key: string, defaultVariable: string): string {
  const envVar = window.injectEnv?.[key]
  if (envVar === undefined || envVar.startsWith('${')) {
    return defaultVariable
  }

  return envVar
}
