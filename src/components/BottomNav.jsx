import { LayoutDashboard, CreditCard, MessageSquare, Settings, Plus } from 'lucide-react'

const NAV = [
  { id: 'dashboard', Icon: LayoutDashboard, label: 'Início'     },
  { id: 'gastos',    Icon: CreditCard,       label: 'Gastos'    },
  { id: 'consultor', Icon: MessageSquare,    label: 'Consultor' },
  { id: 'config',    Icon: Settings,         label: 'Config'    },
]

export default function BottomNav({ tab, setTab, onAdd, activeUser, config }) {
  const emoji = activeUser === '1' ? '💙' : activeUser === '2' ? '💗' : '👤'
  const nome  = activeUser === '1' ? config?.nome1 : config?.nome2

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Navegação principal">
      {NAV.slice(0, 2).map(({ id, Icon, label }) => (
        <button key={id} className={`nav-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)} aria-label={label} aria-current={tab === id ? 'page' : undefined}>
          <Icon size={22} aria-hidden />
          <span>{label}</span>
        </button>
      ))}

      <button className="nav-fab" onClick={onAdd} aria-label="Adicionar gasto">
        <Plus size={24} color="#030C18" strokeWidth={2.8} aria-hidden />
      </button>

      {NAV.slice(2, 3).map(({ id, Icon, label }) => (
        <button key={id} className={`nav-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)} aria-label={label} aria-current={tab === id ? 'page' : undefined}>
          <Icon size={22} aria-hidden />
          <span>{label}</span>
        </button>
      ))}

      {/* Active user indicator */}
      <button className="nav-btn" onClick={() => setTab('config')} aria-label={`Perfil de ${nome}`}>
        <div className="nav-user" title={nome}>{emoji}</div>
        <span style={{ fontSize: 9, maxWidth: 44, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome}</span>
      </button>
    </nav>
  )
}
