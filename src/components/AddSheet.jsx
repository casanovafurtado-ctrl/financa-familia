import { useState } from 'react'
import { X, Sparkles } from 'lucide-react'
import { useApp } from '../App'
import { CATEGORIAS, today } from '../constants'
import { callAI } from '../utils/apiClient'

export default function AddSheet({ onClose }) {
  const { config, setGastos, activeUser } = useApp()
  const [pessoa,    setPessoa]    = useState(activeUser || '1')
  const [categoria, setCategoria] = useState('Alimentação')
  const [valor,     setValor]     = useState('')
  const [descricao, setDescricao] = useState('')
  const [data,      setData]      = useState(today())
  const [nlText,    setNlText]    = useState('')
  const [nlLoading, setNlLoading] = useState(false)
  const [nlOk,      setNlOk]      = useState(false)

  const parsearNL = async () => {
    if (!nlText.trim()) return
    if (!config.apiKey) { alert('⚠️ Configure sua chave API em Configurações para usar esse recurso.'); return }
    setNlLoading(true); setNlOk(false)
    try {
      const data = await callAI({
        apiKey: config.apiKey,
        body: {
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 200,
          messages: [{
            role: 'user',
            content: `Extraia o gasto e retorne APENAS JSON válido, sem markdown, sem explicações.
Frase: "${nlText}"
Pessoa "1" = ${config.nome1 || 'Pessoa 1'}, "2" = ${config.nome2 || 'Pessoa 2'}. Sem menção = "${activeUser || '1'}".
Categorias disponíveis: ${CATEGORIAS.map(c => c.nome).join(', ')}
Data de hoje: ${today()}
Formato obrigatório: {"pessoa":"1ou2","categoria":"string","valor":numero,"descricao":"string curta","data":"YYYY-MM-DD"}`,
          }],
        },
      })
      const parsed = JSON.parse(data.content[0].text.replace(/```json|```/g, '').trim())
      setPessoa(parsed.pessoa || activeUser || '1')
      setCategoria(CATEGORIAS.find(c => c.nome === parsed.categoria) ? parsed.categoria : 'Outros')
      setValor(String(parsed.valor || ''))
      setDescricao(parsed.descricao || nlText)
      if (parsed.data) setData(parsed.data)
      setNlText('')
      setNlOk(true)
    } catch(e) {
      alert(`Não entendi 😅 Tente: "gastei 80 reais no mercado hoje"\n\nErro: ${e.message}`)
    }
    setNlLoading(false)
  }

  const salvar = () => {
    if (!valor || !descricao) return
    setGastos(prev => [{
      id: Date.now(), pessoa, categoria,
      valor: parseFloat(valor), descricao, data, mes: data.slice(0, 7),
    }, ...prev])
    onClose()
  }

  const p1color = 'var(--blue)'; const p2color = 'var(--pink)'

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label="Adicionar gasto">
        <div className="sheet-handle" aria-hidden />
        <div className="sheet-top">
          <h2 className="sheet-title">Registrar gasto</h2>
          <button className="close-btn" onClick={onClose} aria-label="Fechar"><X size={18} aria-hidden /></button>
        </div>

        {/* NL input */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(0,229,170,0.06), rgba(77,158,255,0.06))',
          border: `0.5px solid ${nlOk ? 'rgba(0,229,170,0.4)' : 'rgba(0,229,170,0.15)'}`,
          borderRadius: 'var(--r)', padding: '14px', marginBottom: 20,
          transition: 'border-color 0.3s',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:9 }}>
            <Sparkles size={13} color="var(--accent)" aria-hidden />
            <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--accent)' }}>
              {nlOk ? 'IA entendeu! Confira abaixo ↓' : 'Escreva como no WhatsApp'}
            </span>
          </div>
          <div className="nl-row">
            <input className="nl-input" value={nlText}
              onChange={e => { setNlText(e.target.value); setNlOk(false) }}
              onKeyDown={e => e.key === 'Enter' && parsearNL()}
              placeholder={`Ex: "${config.nome2 || 'esposa'} gastou 200 em roupa hoje"`}
            />
            <button className="nl-btn" onClick={parsearNL} disabled={nlLoading || !nlText.trim()}>
              {nlLoading ? '…' : 'IA ✦'}
            </button>
          </div>
        </div>

        <div className="divider-or">preencha manualmente</div>

        {/* Quem gastou */}
        <div className="field">
          <label className="field-label">Quem gastou</label>
          <div className="toggle-row">
            <button className={`tog-btn ${pessoa === '1' ? 't1' : ''}`} onClick={() => setPessoa('1')}>
              💙 {config.nome1 || 'Perfil 1'}
            </button>
            <button className={`tog-btn ${pessoa === '2' ? 't2' : ''}`} onClick={() => setPessoa('2')}>
              💗 {config.nome2 || 'Perfil 2'}
            </button>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div className="field" style={{ marginBottom:0 }}>
            <label className="field-label">Valor (R$)</label>
            <input className="field-input" type="number" inputMode="decimal"
              value={valor} onChange={e => setValor(e.target.value)} placeholder="0,00" min="0" step="0.01" />
          </div>
          <div className="field" style={{ marginBottom:0 }}>
            <label className="field-label">Data</label>
            <input className="field-input" type="date" value={data} onChange={e => setData(e.target.value)} />
          </div>
        </div>

        <div className="field" style={{ marginTop:16 }}>
          <label className="field-label">Descrição</label>
          <input className="field-input" type="text" value={descricao}
            onChange={e => setDescricao(e.target.value)} placeholder="O que foi esse gasto?" />
        </div>

        {/* Categoria */}
        <div className="field">
          <label className="field-label">Categoria</label>
          <div className="cat-grid">
            {CATEGORIAS.map(c => (
              <div key={c.nome} className={`cat-chip ${categoria === c.nome ? 'sel' : ''}`}
                onClick={() => setCategoria(c.nome)} role="button" aria-pressed={categoria === c.nome}>
                <span className="ci">{c.emoji}</span>
                <p className="cn">{c.nome.slice(0,8)}</p>
              </div>
            ))}
          </div>
        </div>

        <button className="save-btn" onClick={salvar} disabled={!valor || !descricao}>
          Salvar gasto
        </button>
      </div>
    </>
  )
}
