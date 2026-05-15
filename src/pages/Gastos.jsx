import { Trash2 } from 'lucide-react'
import { useApp } from '../App'
import { CATEGORIAS, labelMes, formatBRL, getMes } from '../constants'

export default function Gastos() {
  const { gastos, setGastos, config, mes, setMes } = useApp()
  const gastosMes = gastos.filter(g => g.mes === mes)
  const totalMes  = gastosMes.reduce((s, g) => s + g.valor, 0)
  const mesesDisp = [...new Set([...gastos.map(g => g.mes), getMes()])].sort().reverse()

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Gastos</h1>
          <p className="page-sub">{gastosMes.length} lançamento{gastosMes.length !== 1 ? 's' : ''} · {formatBRL(totalMes)}</p>
        </div>
        <select className="month-sel" value={mes} onChange={e => setMes(e.target.value)} aria-label="Mês">
          {mesesDisp.map(m => <option key={m} value={m}>{labelMes(m)}</option>)}
        </select>
      </header>

      {gastosMes.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🧾</div>
          <div className="empty-title">Nenhum gasto em {labelMes(mes)}</div>
          <div className="empty-body">Toque em + para adicionar, ou digite naturalmente:<br />"gastei 80 no mercado"</div>
        </div>
      ) : (
        gastosMes.map(g => {
          const cat = CATEGORIAS.find(c => c.nome === g.categoria) || CATEGORIAS.at(-1)
          return (
            <article key={g.id} className="exp-item">
              <div className="exp-icon" style={{ background: `${cat.cor}20` }}>{cat.emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="exp-desc">{g.descricao}</div>
                <div className="exp-meta">
                  <span className={`badge badge-${g.pessoa}`}>{g.pessoa === '1' ? config.nome1 : config.nome2}</span>
                  <span className="exp-date">{cat.nome} · {g.data}</span>
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
                <span className="exp-amount">{formatBRL(g.valor)}</span>
                <button className="del-btn" onClick={() => setGastos(prev => prev.filter(x => x.id !== g.id))} aria-label="Remover">
                  <Trash2 size={15} aria-hidden />
                </button>
              </div>
            </article>
          )
        })
      )}
    </>
  )
}
