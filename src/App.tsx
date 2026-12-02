import { AppHeader } from './components/AppHeader'
import { Dashboard } from './components/Dashboard'
import { useManifest } from './hooks/usePowerData'
import { useSettings } from './hooks/useSettings'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const manifest = useManifest()
  const { settings, actions } = useSettings()
  const theme = useTheme(settings.theme)

  return (
    <>
      <AppHeader unit={settings.unit} onUnitChange={actions.setUnit} theme={theme} onThemeChange={actions.setTheme} />
      {manifest.status === 'ready' && <Dashboard manifest={manifest.value} settings={settings} actions={actions} />}
      {manifest.status === 'loading' && <p className="p-4 text-muted">Laster …</p>}
      {manifest.status === 'error' && <p className="p-4" role="alert">Kunne ikke laste data: {manifest.message}</p>}
    </>
  )
}
