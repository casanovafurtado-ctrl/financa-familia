import { useState } from 'react'
import { Delete } from 'lucide-react'
import { APP_NAME } from '../constants'

const KEYS = [
  {n:'1',l:''},    {n:'2',l:'ABC'}, {n:'3',l:'DEF'},
  {n:'4',l:'GHI'}, {n:'5',l:'JKL'}, {n:'6',l:'MNO'},
  {n:'7',l:'PQR'}, {n:'8',l:'STU'}, {n:'9',l:'VWX'},
  {n:'',l:''},     {n:'0',l:''},     {n:'⌫',l:''},
]

export default function Login({ config, onLogin }) {
  const [sel,   setSel]   = useState(null)
  const [pin,   setPin]   = useState('')
  const [error, setError] = useState(false)

  const pick = (u) => { setSel(u); setPin(''); setError(false) }

  const press = (k) => {
    if (k === '⌫') { setPin(p => p.slice(0,-1)); setError(false); return }
    if (!k || pin.length >= 4) return
    const next = pin + k
    setPin(next)
    if (next.length === 4) validate(next)
  }

  const validate = (p) => {
    const ok = sel === '1' ? config.pin1 : config.pin2
    if (p === ok) { onLogin(sel) }
    else { setError(true); setTimeout(() => { setPin(''); setError(false) }, 700) }
  }

  const c1 = 'var(--blue)'; const c2 = 'var(--pink)'
  const ac = sel === '1' ? c1 : sel === '2' ? c2 : null

  return (
    <div className="full-page" style={{ gap:0 }}>
      <div className="mesh-bg" />
      <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', width:'100%', position:'relative', zIndex:1, gap:0 }}>

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:sel?28:36, animation:'fadeUp 0.5s ease both' }}>
          <div style={{ fontSize:42, marginBottom:6 }}>💰</div>
          <div style={{ fontSize:24, fontWeight:800, letterSpacing:'-0.6px', background:'linear-gradient(135deg,var(--t1) 20%,var(--accent) 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
            {APP_NAME}
          </div>
          {!sel && <div style={{ fontSize:14, color:'var(--t2)', marginTop:8 }}>Quem está acessando?</div>}
        </div>

        {/* User selection */}
        {!sel && (
          <div style={{ display:'flex', gap:12, width:'100%', animation:'fadeUp 0.5s 0.1s ease both' }}>
            {[['1',config.nome1||'Perfil 1','💙','selected-1'],['2',config.nome2||'Perfil 2','💗','selected-2']].map(([u,nome,emoji,cls])=>(
              <div key={u} className={`login-user-card`} onClick={()=>pick(u)}>
                <div className="login-avatar">{emoji}</div>
                <div className="login-name">{nome}</div>
                <div style={{ fontSize:11, color:'var(--t2)' }}>entrar →</div>
              </div>
            ))}
          </div>
        )}

        {/* PIN flow */}
        {sel && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', width:'100%', animation:'fadeUp 0.35s ease both' }}>
            {/* Selected user */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24, padding:'12px 20px', background:'var(--card)', border:`1px solid ${ac}22`, borderRadius:'var(--r-full)' }}>
              <div style={{ width:40, height:40, borderRadius:'50%', background:'var(--surface)', border:`2px solid ${ac}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, boxShadow:`0 0 14px ${ac}44` }}>
                {sel==='1'?'💙':'💗'}
              </div>
              <div style={{ fontWeight:700, fontSize:16, color:ac }}>{sel==='1'?config.nome1:config.nome2}</div>
              <button onClick={()=>setSel(null)} style={{ fontSize:11, color:'var(--t2)', background:'none', border:'none', cursor:'pointer', marginLeft:4, fontFamily:'inherit' }}>trocar</button>
            </div>

            <div style={{ fontSize:13, color:'var(--t2)', fontWeight:600, marginBottom:14, letterSpacing:'0.03em' }}>
              Digite seu PIN
            </div>

            {/* Dots */}
            <div className="pin-dots">
              {[0,1,2,3].map(i=>(
                <div key={i} className={`pin-dot ${pin.length>i?(error?'error':'filled'):''}`} style={pin.length>i&&!error?{background:ac,borderColor:ac,boxShadow:`0 0 14px ${ac}66`}:{}} />
              ))}
            </div>

            {/* Numpad */}
            <div className="pinpad">
              {KEYS.map((k,i)=>{
                if (!k.n && k.l==='') return <div key={i} className="pin-btn empty" />
                if (k.n==='⌫') return (
                  <button key={i} className="pin-btn del" onClick={()=>press('⌫')} aria-label="Apagar">
                    <Delete size={22} color="var(--t2)" aria-hidden />
                  </button>
                )
                return (
                  <button key={i} className="pin-btn" onClick={()=>press(k.n)}>
                    <span>{k.n}</span>
                    {k.l && <span className="pin-letters">{k.l}</span>}
                  </button>
                )
              })}
            </div>

            <button className="pin-skip" onClick={()=>onLogin(sel)}>Esqueci meu PIN</button>
          </div>
        )}
      </div>
    </div>
  )
}
