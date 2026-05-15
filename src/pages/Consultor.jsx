import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { useApp } from '../App'
import { formatBRL, labelMes } from '../constants'
import { callAI } from '../utils/apiClient'

const SUGESTOES = [
  'Analisa nossos gastos e me diz onde erramos',
  'Quais categorias posso cortar primeiro?',
  'Como a gente consegue juntar mais dinheiro?',
  'Qual de nós dois gasta mais e em quê?',
  'Me dá um plano prático para reorganizar as finanças',
  'Nossos gastos estão saudáveis?',
]

export default function Consultor() {
  const { gastos, config, mes, activeUser } = useApp()
  const [msgs,    setMsgs]    = useState([])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs])

  const gMes     = gastos.filter(g => g.mes === mes)
  const totalP1  = gMes.filter(g => g.pessoa==='1').reduce((s,g) => s+g.valor, 0)
  const totalP2  = gMes.filter(g => g.pessoa==='2').reduce((s,g) => s+g.valor, 0)
  const totalMes = totalP1 + totalP2
  const totalSal = config.salario1 + config.salario2
  const saldo    = totalSal - totalMes
  const nome     = activeUser === '1' ? config.nome1 : config.nome2

  const send = async (text) => {
    const q = (text || input).trim()
    if (!q || loading) return

    if (!config.apiKey) {
      setMsgs(prev => [...prev,
        { role:'user', content:q },
        { role:'assistant', content:'⚙️ Configure sua chave API Anthropic em Configurações para usar o Consultor IA.' },
      ])
      setInput(''); return
    }

    const newMsgs = [...msgs, { role:'user', content:q }]
    setMsgs(newMsgs); setInput(''); setLoading(true)

    try {
      const ctx = gastos.slice(0,100).map(g =>
        `${g.data}|${g.pessoa==='1'?config.nome1:config.nome2}|${g.categoria}|${formatBRL(g.valor)}|${g.descricao}`
      ).join('\n')

      const data = await callAI({
        apiKey: config.apiKey,
        body: {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1200,
          system: `Você é o consultor financeiro pessoal de ${nome}, que gerencia as finanças da família ${config.nome1} & ${config.nome2}. Seja amigável, direto e use português brasileiro informal. Quando der conselhos, seja específico com os números reais.

DADOS FINANCEIROS:
- Renda ${config.nome1}: ${formatBRL(config.salario1)}/mês
- Renda ${config.nome2}: ${formatBRL(config.salario2)}/mês
- Renda total: ${formatBRL(totalSal)}/mês
- Meta de economia: ${config.meta > 0 ? formatBRL(config.meta) : 'não definida'}/mês

MÊS ATUAL (${labelMes(mes)}):
- Total gasto: ${formatBRL(totalMes)}
- ${config.nome1}: ${formatBRL(totalP1)}
- ${config.nome2}: ${formatBRL(totalP2)}
- Saldo restante: ${formatBRL(saldo)}

HISTÓRICO DE GASTOS (data|pessoa|categoria|valor|descrição):
${ctx || 'Nenhum gasto registrado ainda.'}

Seja honesto, motivador e cite os dados reais nos conselhos.`,
          messages: newMsgs.map(m => ({ role:m.role, content:m.content })),
        },
      })

      setMsgs(prev => [...prev, { role:'assistant', content:data.content[0].text }])
    } catch(e) {
      setMsgs(prev => [...prev, { role:'assistant', content:`Erro: ${e.message}\n\nVerifique sua chave API em Configurações.` }])
    }
    setLoading(false)
  }

  return (
    <>
      <header className="page-header" style={{ paddingBottom:16 }}>
        <div>
          <h1 className="page-title">Consultor IA</h1>
          <p className="page-sub">Seu gestor financeiro pessoal</p>
        </div>
        <div style={{
          display:'flex', alignItems:'center', gap:6, padding:'6px 12px',
          background:'var(--accent-dim)', borderRadius:'var(--r-full)',
          border:'0.5px solid rgba(0,229,170,0.25)',
        }}>
          <Sparkles size={12} color="var(--accent)" aria-hidden />
          <span style={{ fontSize:11, fontWeight:700, color:'var(--accent)' }}>Sonnet 4</span>
        </div>
      </header>

      {msgs.length === 0 && (
        <div style={{ marginBottom:16 }}>
          <div style={{ fontSize:13, color:'var(--t2)', marginBottom:12, lineHeight:1.5 }}>
            Tenho acesso a todos os seus gastos. Pergunte o que quiser:
          </div>
          {SUGESTOES.map(s => (
            <button key={s} className="suggest-btn" onClick={() => send(s)}>"{s}"</button>
          ))}
        </div>
      )}

      <div className="chat-msgs" role="log" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'ai'}`}>{m.content}</div>
        ))}
        {loading && <div className="bubble ai thinking">Analisando suas finanças…</div>}
        <div ref={endRef} />
      </div>

      <div className="chat-bar">
        <input className="chat-input" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Pergunte sobre suas finanças…" />
        <button className="send-btn" onClick={() => send()}
          disabled={loading || !input.trim()} aria-label="Enviar">
          <Send size={18} aria-hidden />
        </button>
      </div>
    </>
  )
}
