import { useState, useEffect, createContext, useContext } from 'react'
import { getMes, DEFAULT_CONFIG } from './constants'
import Splash     from './pages/Splash'
import Onboarding from './pages/Onboarding'
import Login      from './pages/Login'
import Dashboard  from './pages/Dashboard'
import Gastos     from './pages/Gastos'
import Consultor  from './pages/Consultor'
import Config     from './pages/Config'
import BottomNav  from './components/BottomNav'
import AddSheet   from './components/AddSheet'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export default function App() {
  const [phase,      setPhase]      = useState('splash')  // splash | onboarding | login | app
  const [activeUser, setActiveUser] = useState(null)      // '1' | '2'
  const [tab,        setTab]        = useState('dashboard')
  const [mes,        setMes]        = useState(getMes())
  const [gastos,     setGastos]     = useState([])
  const [config,     setConfig]     = useState(DEFAULT_CONFIG)
  const [showAdd,    setShowAdd]    = useState(false)

  // Load persisted data
  useEffect(() => {
    try { const r = localStorage.getItem('nc-gastos'); if (r) setGastos(JSON.parse(r)) } catch(_) {}
    try { const r = localStorage.getItem('nc-config'); if (r) setConfig(p => ({ ...DEFAULT_CONFIG, ...JSON.parse(r) })) } catch(_) {}
  }, [])

  // Persist on change
  useEffect(() => { localStorage.setItem('nc-gastos', JSON.stringify(gastos)) }, [gastos])
  useEffect(() => { localStorage.setItem('nc-config', JSON.stringify(config)) }, [config])

  const handleSplashDone = () => {
    const stored = localStorage.getItem('nc-config')
    const cfg    = stored ? JSON.parse(stored) : null
    setPhase(cfg && cfg.nome1 && cfg.nome2 ? 'login' : 'onboarding')
  }

  const handleOnboardingFinish = ({ nome1, nome2, pin1, pin2 }) => {
    const updated = { ...config, nome1, nome2, pin1, pin2 }
    setConfig(updated)
    setPhase('login')
  }

  const handleLogin = (user) => {
    setActiveUser(user)
    setPhase('app')
  }

  const handleLogout = () => {
    setActiveUser(null)
    setPhase('login')
  }

  const ctx = { gastos, setGastos, config, setConfig, mes, setMes, setTab, activeUser, handleLogout }

  if (phase === 'splash')     return <div className="app"><div className="amb1" /><div className="amb2" /><Splash onDone={handleSplashDone} /></div>
  if (phase === 'onboarding') return <div className="app"><div className="amb1" /><div className="amb2" /><Onboarding onFinish={handleOnboardingFinish} /></div>
  if (phase === 'login')      return <div className="app"><div className="amb1" /><div className="amb2" /><Login config={config} onLogin={handleLogin} /></div>

  const Pages = { dashboard: Dashboard, gastos: Gastos, consultor: Consultor, config: Config }
  const Page  = Pages[tab] || Dashboard

  return (
    <AppContext.Provider value={ctx}>
      <div className="app">
        <div className="amb1" />
        <div className="amb2" />
        <div className="page">
          <Page onAdd={() => setShowAdd(true)} />
        </div>
        <BottomNav tab={tab} setTab={setTab} onAdd={() => setShowAdd(true)} activeUser={activeUser} config={config} />
        {showAdd && <AddSheet onClose={() => setShowAdd(false)} />}
      </div>
    </AppContext.Provider>
  )
}
