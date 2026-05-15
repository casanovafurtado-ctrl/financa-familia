import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const SLIDES = [
  { emoji:'📊', title:'Controle financeiro\npara dois', desc:'Você e sua parceira num só lugar. Cada gasto registrado, cada mês visualizado com clareza.' },
  { emoji:'🤖', title:'Adicione como\nno WhatsApp', desc:'"Gastei 80 no mercado" — a IA entende, categoriza e registra automaticamente.' },
  { emoji:'💡', title:'IA que analisa\ne orienta', desc:'Seu consultor financeiro pessoal. Diagnósticos reais, conselhos práticos, plano de ação.' },
]

export default function Onboarding({ onFinish }) {
  const [slide,  setSlide]  = useState(0)
  const [setup,  setSetup]  = useState(false)
  const [nome1,  setNome1]  = useState('')
  const [nome2,  setNome2]  = useState('')
  const [pin1,   setPin1]   = useState('')
  const [pin2,   setPin2]   = useState('')
  const [focus,  setFocus]  = useState(null)

  const finish = () => {
    if (!nome1.trim() || !nome2.trim() || pin1.length < 4 || pin2.length < 4) return
    onFinish({ nome1: nome1.trim(), nome2: nome2.trim(), pin1, pin2 })
  }

  if (setup) return (
    <div className="full-page" style={{ justifyContent:'flex-start', paddingTop:56, overflowY:'auto', gap:0 }}>
      <div className="mesh-bg" />
      <div style={{ width:'100%', position:'relative', zIndex:1 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.6px', lineHeight:1.2 }}>Criar perfis</div>
          <div style={{ fontSize:14, color:'var(--t2)', marginTop:8, lineHeight:1.5 }}>
            Cada um terá seu próprio PIN para entrar no app
          </div>
        </div>

        {/* Perfil 1 */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--blue)', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
            💙 Seu perfil
          </div>
          <div style={{ background:'var(--card)', border:`1.5px solid ${focus===1?'var(--blue)':'var(--border)'}`, borderRadius:'var(--r)', padding:16, transition:'border-color 0.2s' }}>
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--t2)', marginBottom:8 }}>SEU NOME</div>
            <input className="field-input" style={{ width:'100%', marginBottom:16 }} placeholder="Ex: João"
              value={nome1} onChange={e=>setNome1(e.target.value)} onFocus={()=>setFocus(1)} />
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--t2)', marginBottom:8 }}>PIN (4 dígitos)</div>
            <input className="field-input" style={{ width:'100%', letterSpacing:'0.3em', fontSize:20, textAlign:'center' }}
              type="tel" inputMode="numeric" maxLength={4} placeholder="• • • •"
              value={pin1} onChange={e=>setPin1(e.target.value.replace(/\D/g,'').slice(0,4))} onFocus={()=>setFocus(1)} />
          </div>
        </div>

        {/* Perfil 2 */}
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--pink)', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
            💗 Perfil da sua esposa
          </div>
          <div style={{ background:'var(--card)', border:`1.5px solid ${focus===2?'var(--pink)':'var(--border)'}`, borderRadius:'var(--r)', padding:16, transition:'border-color 0.2s' }}>
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--t2)', marginBottom:8 }}>NOME DELA</div>
            <input className="field-input" style={{ width:'100%', marginBottom:16 }} placeholder="Ex: Maria"
              value={nome2} onChange={e=>setNome2(e.target.value)} onFocus={()=>setFocus(2)} />
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--t2)', marginBottom:8 }}>PIN DELA (4 dígitos)</div>
            <input className="field-input" style={{ width:'100%', letterSpacing:'0.3em', fontSize:20, textAlign:'center' }}
              type="tel" inputMode="numeric" maxLength={4} placeholder="• • • •"
              value={pin2} onChange={e=>setPin2(e.target.value.replace(/\D/g,'').slice(0,4))} onFocus={()=>setFocus(2)} />
          </div>
        </div>

        <button className="btn-primary" onClick={finish}
          disabled={!nome1.trim() || !nome2.trim() || pin1.length < 4 || pin2.length < 4}>
          Criar perfis e começar <ArrowRight size={18} aria-hidden />
        </button>
        <div style={{ height:40 }} />
      </div>
    </div>
  )

  const s = SLIDES[slide]
  return (
    <div className="full-page" style={{ gap:0 }}>
      <div className="mesh-bg" />
      <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', width:'100%', position:'relative', zIndex:1 }}>
        <div key={slide} style={{ textAlign:'center', animation:'fadeUp 0.4s ease both' }}>
          <div className="onb-icon">{s.emoji}</div>
          <div className="onb-title" style={{ whiteSpace:'pre-line' }}>{s.title}</div>
          <div className="onb-desc">{s.desc}</div>
        </div>
        <div className="onb-dots" style={{ marginTop:36 }}>
          {SLIDES.map((_,i) => <div key={i} className={`onb-dot ${i===slide?'active':''}`} onClick={()=>setSlide(i)} />)}
        </div>
      </div>
      <div style={{ width:'100%', position:'relative', zIndex:1, display:'flex', flexDirection:'column', gap:10 }}>
        <button className="btn-primary" onClick={() => slide < SLIDES.length-1 ? setSlide(s=>s+1) : setSetup(true)}>
          {slide < SLIDES.length-1 ? 'Próximo' : 'Criar meu perfil'} <ArrowRight size={18} aria-hidden />
        </button>
        {slide < SLIDES.length-1 && (
          <button className="btn-ghost" onClick={() => setSetup(true)}>Pular apresentação</button>
        )}
      </div>
    </div>
  )
}
