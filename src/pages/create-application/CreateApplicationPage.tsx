import { useParams } from 'react-router'
import { DocumentTitle } from '../../components/document-title'
import { ExistingApplicationSetup } from './components/ExistingApplicationSetup'
import { NewApplicationSetup } from './components/NewApplicationSetup'
import styles from './createApplicationPage.module.css'

export const CreateApplicationPage = () => {
  const { appName } = useParams<{ appName?: string }>()

  return (
    <div className={styles.bg}>
      <DocumentTitle title={'Create Application'} />
      <div className={styles.centeredLayout}>
        {appName ? <ExistingApplicationSetup appName={appName} /> : <NewApplicationSetup />}
      </div>
    </div>
  )
}
