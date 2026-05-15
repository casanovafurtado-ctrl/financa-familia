import { useState } from 'react'
import { FileText, Download, Loader, LogOut } from 'lucide-react'
import { useApp } from '../App'
import { getMes, buildExampleData, labelMes } from '../constants'
import { generatePDF } from '../utils/generatePDF'

export default function Config() {
  const { config, setConfig, setGastos, gastos, mes, handleLogout } = useApp()
  const [confirmDel, setConfirmDel] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfMsg,     setPdfMsg]     = useState('')
  const [pdfDone,    setPdfDone]    = useState(false)

  const field = (key, label, type = 'text', placeholder = '', hint = null) => (
    <div className="field" key={key}>
      <label className="field-label" htmlFor={`cfg-${key}`}>{label}</label>
      <input id={`cfg-${key}`} className="field-input" type={type}
        value={config[key] ?? ''} placeholder={placeholder} autoComplete="off"
        onChange={e => setConfig(p => ({
          ...p, [key]: type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value,
        }))} />
      {hint && <p style={{ fontSize:12, color:'var(--t3)', marginTop:7, lineHeight:1.5 }}>{hint}</p>}
    </div>
  )

  const loadExample = () => {
    const ant  = new Date(); ant.setMonth(ant.getMonth()-1)
    const m    = getMes()
    const mAnt = `${ant.getFullYear()}-${String(ant.getMonth()+1).padStart(2,'0')}`
    setGastos(buildExampleData(m, mAnt))
    setConfig(p => ({ ...p, salario1:5000, salario2:4500, meta:1500 }))
  }

  const handleExport = async () => {
    const gastosMes = gastos.filter(g => g.mes === mes)
    if (!gastosMes.length) { setPdfMsg('Nenhum gasto neste mês.'); setPdfDone(false); return }
    setPdfLoading(true); setPdfDone(false); setPdfMsg('Preparando…')
    try {
      const filename = await generatePDF({ gastos, config, mes, apiKey: config.apiKey, onProgress: msg => setPdfMsg(msg) })
      setPdfMsg(`"${filename}" salvo!`); setPdfDone(true)
    } catch(e) { setPdfMsg(`Erro: ${e.message}`) }
    setPdfLoading(false)
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Configurações</h1>
          <p className="page-sub">Perfis e preferências</p>
        </div>
        <button onClick={handleLogout} style={{ background:'var(--card)', border:'0.5px solid var(--border)', color:'var(--t2)', borderRadius:'var(--r-sm)', padding:'8px 12px', cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontSize:13, fontFamily:'inherit' }}>
          <LogOut size={14} aria-hidden /> Sair
        </button>
      </header>

      {/* ── PDF ── */}
      <div className="cfg-section">
        <div className="cfg-sec-title">Relatório PDF</div>
        <div className="sec-card">
          <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:14 }}>
            <div style={{ width:42, height:42, borderRadius:12, background:'var(--accent-dim)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <FileText size={20} color="var(--accent)" aria-hidden />
            </div>
            <div>
              <div style={{ fontSize:14, fontWeight:600, marginBottom:3 }}>Exportar {labelMes(mes)}</div>
              <div style={{ fontSize:12, color:'var(--t2)', lineHeight:1.5 }}>Resumo, categorias, análise IA e lista completa em PDF</div>
            </div>
          </div>
          <button className="action-btn action-accent" onClick={handleExport} disabled={pdfLoading}
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            {pdfLoading
              ? <><Loader size={14} style={{ animation:'spin 1s linear infinite' }} aria-hidden /> Gerando…</>
              : <><Download size={14} aria-hidden /> Gerar e baixar PDF</>}
          </button>
          {pdfMsg && (
            <p style={{ fontSize:12, marginTop:8, lineHeight:1.5, color: pdfDone ? 'var(--accent)' : 'var(--t2)', background: pdfDone ? 'var(--accent-dim)' : 'transparent', borderRadius:8, padding: pdfDone ? '7px 10px' : 0 }}>
              {pdfDone ? '✓ ' : ''}{pdfMsg}
            </p>
          )}
        </div>
      </div>

      {/* ── Perfis ── */}
      <div className="cfg-section">
        <div className="cfg-sec-title">Perfis</div>
        <div className="sec-card">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--blue)', marginBottom:8 }}>💙 Perfil 1</div>
              {field('nome1', 'Nome', 'text', 'Ex: João')}
              {field('pin1', 'PIN (4 dígitos)', 'tel', '••••')}
            </div>
            <div>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--pink)', marginBottom:8 }}>💗 Perfil 2</div>
              {field('nome2', 'Nome', 'text', 'Ex: Maria')}
              {field('pin2', 'PIN (4 dígitos)', 'tel', '••••')}
            </div>
          </div>
        </div>
      </div>

      {/* ── Renda ── */}
      <div className="cfg-section">
        <div className="cfg-sec-title">Renda &amp; meta</div>
        <div className="sec-card">
          {field('salario1', `Salário — ${config.nome1 || 'Perfil 1'} (R$)`, 'number', '0')}
          {field('salario2', `Salário — ${config.nome2 || 'Perfil 2'} (R$)`, 'number', '0')}
          {field('meta', 'Meta de economia mensal (R$)', 'number', '0')}
        </div>
      </div>

      {/* ── API ── */}
      <div className="cfg-section">
        <div className="cfg-sec-title">Consultor IA</div>
        <div className="sec-card">
          {field('apiKey', 'Chave Anthropic API', 'password', 'sk-ant-…',
            'Obtenha em console.anthropic.com → API Keys. Salva só no seu dispositivo.')}
        </div>
      </div>

      {/* ── Dados ── */}
      <div className="cfg-section">
        <div className="cfg-sec-title">Dados</div>
        <div className="sec-card">
          <button className="action-btn action-accent" onClick={loadExample}>Carregar dados de exemplo</button>
          {confirmDel ? (
            <div style={{ display:'flex', gap:8 }}>
              <button className="action-btn action-danger" style={{ flex:1, marginBottom:0 }} onClick={() => { setGastos([]); setConfirmDel(false) }}>Confirmar</button>
              <button className="action-btn" style={{ flex:1, marginBottom:0, background:'var(--card)', border:'0.5px solid var(--border)', color:'var(--t2)' }} onClick={() => setConfirmDel(false)}>Cancelar</button>
            </div>
          ) : (
            <button className="action-btn action-danger" onClick={() => setConfirmDel(true)}>Apagar todos os gastos</button>
          )}
        </div>
      </div>

      <p style={{ textAlign:'center', fontSize:12, color:'var(--t3)', paddingBottom:8 }}>
        No Controle · dados 100% no seu dispositivo
      </p>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </>
  )
}
