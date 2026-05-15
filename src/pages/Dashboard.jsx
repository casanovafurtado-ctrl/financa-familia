import { useApp } from '../App'
import { CATEGORIAS, labelMes, formatBRL, getMes, getGreeting, healthScore } from '../constants'
import { ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts'

const getHealthColor = s => s>=80?'var(--accent)':s>=60?'var(--blue)':s>=40?'var(--warn)':'var(--danger)'
const getHealthWord  = s => s>=80?'Ótimo':s>=60?'Bom':s>=40?'Regular':'Atenção'

export default function Dashboard() {
  const { gastos, config, mes, setMes, activeUser } = useApp()

  const gastosMes = gastos.filter(g => g.mes === mes)
  const gP1       = gastosMes.filter(g => g.pessoa === '1')
  const gP2       = gastosMes.filter(g => g.pessoa === '2')
  const totalP1   = gP1.reduce((s,g) => s+g.valor, 0)
  const totalP2   = gP2.reduce((s,g) => s+g.valor, 0)
  const totalMes  = totalP1 + totalP2
  const totalSal  = config.salario1 + config.salario2
  const saldo     = totalSal - totalMes
  const pct       = totalSal > 0 ? Math.min(100, (totalMes/totalSal)*100) : 0

  const mesesDisp = [...new Set([...gastos.map(g=>g.mes), getMes()])].sort().reverse()
  const catData   = CATEGORIAS.map(c=>({...c, total:gastosMes.filter(g=>g.categoria===c.nome).reduce((s,g)=>s+g.valor,0)}))
                              .filter(c=>c.total>0).sort((a,b)=>b.total-a.total)
  const tendencia = [...new Set([...gastos.map(g=>g.mes), getMes()])].sort().slice(-6).map(m=>({
    mes: labelMes(m),
    total: gastos.filter(g=>g.mes===m).reduce((s,g)=>s+g.valor,0),
  }))

  const score      = healthScore(totalMes, totalSal, saldo, config.meta)
  const scoreColor = score != null ? getHealthColor(score) : 'var(--t3)'
  const nome       = activeUser==='1' ? config.nome1 : config.nome2
  const progClass  = pct > 100 ? 'over' : pct > 85 ? 'warn' : ''

  const ms = (() => {
    if (!config.meta) return null
    if (saldo >= config.meta) return { cls:'badge-ok',     txt:`✓ Meta atingida — ${formatBRL(saldo)} poupados` }
    if (saldo > 0)             return { cls:'badge-warn',   txt:`Faltam ${formatBRL(config.meta-saldo)} pra meta` }
    return                             { cls:'badge-danger', txt:`${formatBRL(-saldo)} além da renda` }
  })()

  const R=22, CIRC=2*Math.PI*R, dash=score!=null?(score/100)*CIRC:0

  const dateStr = new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})

  return (
    <>
      <div className="page-header" style={{ paddingBottom:16 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.5px' }}>No Controle</div>
          <div style={{ fontSize:12, color:'var(--t2)', marginTop:2 }}>{labelMes(mes)}</div>
        </div>
        <select className="month-sel" value={mes} onChange={e=>setMes(e.target.value)} aria-label="Mês">
          {mesesDisp.map(m=><option key={m} value={m}>{labelMes(m)}</option>)}
        </select>
      </div>

      {/* ── HERO ── */}
      <div className="hero-card">
        <div className="hero-top">
          <div>
            <div className="hero-greeting">{getGreeting()},</div>
            <div className="hero-name">{nome || 'bem-vindo'} 👋</div>
            <div className="hero-date">{dateStr}</div>
          </div>
          {score != null && (
            <div className="health-ring" title={`Saúde financeira: ${score}/100`}>
              <svg width="60" height="60">
                <circle cx="30" cy="30" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5"/>
                <circle cx="30" cy="30" r={R} fill="none" stroke={scoreColor} strokeWidth="5"
                  strokeDasharray={`${dash} ${CIRC}`} strokeLinecap="round"
                  style={{ transition:'stroke-dasharray 0.8s ease, stroke 0.5s ease' }}/>
              </svg>
              <div className="health-inner">
                <div className="health-num" style={{ color:scoreColor }}>{score}</div>
                <div className="health-word">{getHealthWord(score)}</div>
              </div>
            </div>
          )}
        </div>

        <div className="hero-sep" />

        <div className="hero-amounts">
          <div className="hero-amt">
            <div className="amt-lbl">Gasto</div>
            <div className="amt-val" style={{ color:pct>100?'var(--danger)':'var(--t1)' }}>{formatBRL(totalMes)}</div>
          </div>
          <div className="hero-amt">
            <div className="amt-lbl">Saldo</div>
            <div className="amt-val" style={{ color:saldo>=0?'var(--accent)':'var(--danger)' }}>{formatBRL(saldo)}</div>
          </div>
          {config.meta > 0 && (
            <div className="hero-amt">
              <div className="amt-lbl">Meta</div>
              <div className="amt-val" style={{ color:'var(--warn)' }}>{formatBRL(config.meta)}</div>
            </div>
          )}
        </div>

        {totalSal > 0 && (
          <div className="prog-wrap">
            <div className="prog-track">
              <div className={`prog-fill ${progClass}`} style={{ width:`${pct}%` }} />
            </div>
            <div className="prog-lbls">
              <span>{Math.round(pct)}% da renda usada</span>
              <span>de {formatBRL(totalSal)}</span>
            </div>
          </div>
        )}
        {ms && <span className={`status-badge ${ms.cls}`}>{ms.txt}</span>}
      </div>

      {/* ── SPLIT ── */}
      <div className="split-row">
        {[
          {u:'1', nome:config.nome1, total:totalP1, color:'var(--blue)',  dot:'#4D9EFF'},
          {u:'2', nome:config.nome2, total:totalP2, color:'var(--pink)', dot:'#FF6BAB'},
        ].map(p => {
          const ppct = totalMes>0 ? Math.round(p.total/totalMes*100) : 0
          return (
            <div key={p.u} className="split-card" style={{ borderColor:activeUser===p.u?`${p.dot}44`:'var(--border)' }}>
              <div className="split-top">
                <div className="split-dot" style={{ background:p.dot, boxShadow:`0 0 8px ${p.dot}88` }} />
                <div className="split-nm">{p.nome || `Perfil ${p.u}`}</div>
              </div>
              <div className="split-val" style={{ color:p.color }}>{formatBRL(p.total)}</div>
              <div className="split-pct">{ppct}% do total</div>
              <div className="split-bar"><div className="split-fill" style={{ width:`${ppct}%`, background:p.dot }} /></div>
            </div>
          )
        })}
      </div>

      {/* ── CATEGORIES ── */}
      {catData.length > 0 && (
        <div className="sec-card">
          <div className="sec-title">Gastos por categoria</div>
          {catData.map(c => (
            <div key={c.nome} className="cat-row">
              <div className="cat-icon" style={{ background:`${c.cor}18`, border:`0.5px solid ${c.cor}30` }}>{c.emoji}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div className="cat-name">{c.nome}</div>
                <div className="cat-pct">{totalMes>0?Math.round(c.total/totalMes*100):0}% dos gastos</div>
              </div>
              <div className="cat-right">
                <div className="cat-val" style={{ color:c.cor }}>{formatBRL(c.total)}</div>
                <div className="cat-bar-wrap">
                  <div className="cat-bar" style={{ width:`${totalMes>0?(c.total/totalMes)*100:0}%`, background:c.cor }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── TREND ── */}
      {tendencia.length > 1 && (
        <div className="sec-card">
          <div className="sec-title">Evolução mensal</div>
          <div className="trend-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tendencia} margin={{ top:4, right:4, bottom:0, left:4 }}>
                <Tooltip formatter={v=>[formatBRL(v),'Total']}
                  contentStyle={{ background:'#0A1928', border:'0.5px solid rgba(60,140,255,0.08)', borderRadius:10, fontSize:12, color:'#ECF4FF' }} />
                <Line type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={2.5}
                  dot={{ fill:'var(--accent)', r:3, strokeWidth:0 }} activeDot={{ r:5, fill:'var(--accent)', stroke:'rgba(0,219,160,0.3)', strokeWidth:4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {catData.length === 0 && (
        <div className="empty">
          <div className="empty-icon">💸</div>
          <div className="empty-title">Nenhum gasto em {labelMes(mes)}</div>
          <div className="empty-body">Toque no botão + para registrar seu primeiro gasto do mês</div>
        </div>
      )}
    </>
  )
}
