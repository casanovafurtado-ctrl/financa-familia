import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { CATEGORIAS, labelMes, formatBRL } from '../constants'
import { callAI } from './apiClient'

const DARK  = [3,   12,  24]
const TEAL  = [0,   200, 155]
const BLUE  = [60,  140, 240]
const PINK  = [230, 90,  160]
const RED   = [220, 70,  70]
const AMBER = [230, 160, 50]
const GRAY  = [100, 135, 170]
const LGRAY = [215, 228, 240]
const WHITE = [255, 255, 255]
const BG    = [246, 250, 254]

const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x00-\x7F]/g,'')
const fmtN = v => `R$ ${Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}${v<0?' (neg)':''}`

export async function generatePDF({ gastos, config, mes, apiKey, onProgress }) {
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' })
  const W=210, H=297, M=14, CW=W-M*2

  const nome1 = norm(config.nome1) || 'Perfil1'
  const nome2 = norm(config.nome2) || 'Perfil2'

  const gastosMes = gastos.filter(g => g.mes === mes)
  const gP1    = gastosMes.filter(g => g.pessoa==='1')
  const gP2    = gastosMes.filter(g => g.pessoa==='2')
  const totalP1  = gP1.reduce((s,g)=>s+g.valor,0)
  const totalP2  = gP2.reduce((s,g)=>s+g.valor,0)
  const totalMes = totalP1+totalP2
  const totalSal = config.salario1+config.salario2
  const saldo    = totalSal-totalMes
  const pct      = totalSal>0?(totalMes/totalSal)*100:0

  const catData = CATEGORIAS.map(c=>({
    nome:c.nome,
    total:gastosMes.filter(g=>g.categoria===c.nome).reduce((s,g)=>s+g.valor,0),
    p1:gP1.filter(g=>g.categoria===c.nome).reduce((s,g)=>s+g.valor,0),
    p2:gP2.filter(g=>g.categoria===c.nome).reduce((s,g)=>s+g.valor,0),
  })).filter(c=>c.total>0).sort((a,b)=>b.total-a.total)

  const dateStr = new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'})

  // HEADER
  doc.setFillColor(...DARK); doc.rect(0,0,W,48,'F')
  doc.setFillColor(...TEAL); doc.rect(M,16,2,18,'F')
  doc.setTextColor(...TEAL); doc.setFont('helvetica','bold'); doc.setFontSize(20)
  doc.text('No Controle', M+5, 26)
  doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(9)
  doc.text(`Relatorio Financeiro  |  ${labelMes(mes)}`, M+5, 33)
  doc.setTextColor(60,95,135); doc.setFontSize(8)
  doc.text(`Gerado em ${dateStr}`, M+5, 39)
  doc.setTextColor(160,200,240); doc.setFont('helvetica','bold'); doc.setFontSize(9)
  doc.text(`${nome1} & ${nome2}`, W-M, 26, {align:'right'})
  doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(80,120,160)
  doc.text(`${gastosMes.length} lancamentos`, W-M, 33, {align:'right'})
  doc.setFillColor(...TEAL); doc.rect(0,48,W,1.5,'F')

  let y=60

  // CARDS
  doc.setTextColor(...DARK); doc.setFont('helvetica','bold'); doc.setFontSize(9.5)
  doc.text('RESUMO EXECUTIVO', M, y); y+=5

  const cW=(CW-9)/4
  const cards=[
    {label:'Total Gasto',   value:fmtN(totalMes), accent:RED,   sub:`${Math.round(pct)}% da renda`},
    {label:'Saldo do Mes',  value:fmtN(saldo),    accent:saldo>=0?TEAL:RED, sub:saldo>=0?'disponivel':'no vermelho'},
    {label:'Renda Familiar',value:fmtN(totalSal), accent:BLUE,  sub:'bruta mensal'},
    {label:'Meta Economia', value:config.meta>0?fmtN(config.meta):'N/A', accent:AMBER,
     sub:config.meta>0?(saldo>=config.meta?'Atingida!':norm(`Faltam ${fmtN(config.meta-saldo)}`)):''},
  ]
  cards.forEach((c,i)=>{
    const cx=M+i*(cW+3)
    doc.setFillColor(...BG); doc.setDrawColor(...LGRAY); doc.setLineWidth(0.2)
    doc.roundedRect(cx,y,cW,22,2,2,'FD')
    doc.setFillColor(...c.accent); doc.rect(cx,y,cW,1.8,'F')
    doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(7)
    doc.text(c.label,cx+3,y+8)
    doc.setTextColor(...c.accent); doc.setFont('helvetica','bold'); doc.setFontSize(8.5)
    doc.text(c.value,cx+3,y+15)
    doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(6.5)
    doc.text(norm(c.sub),cx+3,y+20)
  })
  y+=27

  // PROGRESS
  doc.setFillColor(...LGRAY); doc.roundedRect(M,y,CW,3,1,1,'F')
  const fc=pct>100?RED:pct>80?AMBER:TEAL
  doc.setFillColor(...fc); doc.roundedRect(M,y,Math.min(CW,CW*pct/100),3,1,1,'F')
  doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(7)
  doc.text(`${Math.round(pct)}% da renda comprometida`,M,y+7)
  doc.text(fmtN(totalSal),W-M,y+7,{align:'right'})
  y+=14

  // POR PESSOA
  doc.setTextColor(...DARK); doc.setFont('helvetica','bold'); doc.setFontSize(9.5)
  doc.text('DIVISAO POR PESSOA', M, y); y+=5
  const hW=(CW-5)/2
  [[nome1,totalP1,BLUE],[nome2,totalP2,PINK]].forEach(([n,t,c],i)=>{
    const px=M+i*(hW+5), pp=totalMes>0?Math.round(t/totalMes*100):0
    doc.setFillColor(...BG); doc.setDrawColor(...LGRAY); doc.setLineWidth(0.2)
    doc.roundedRect(px,y,hW,20,2,2,'FD')
    doc.setFillColor(...c); doc.rect(px,y,2,20,'F')
    doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(8)
    doc.text(n,px+5,y+6)
    doc.setTextColor(...c); doc.setFont('helvetica','bold'); doc.setFontSize(12)
    doc.text(fmtN(t),px+5,y+13)
    doc.setTextColor(...GRAY); doc.setFont('helvetica','normal'); doc.setFontSize(8)
    doc.text(`${pp}% do total`,px+hW-3,y+13,{align:'right'})
    doc.setFillColor(...LGRAY); doc.roundedRect(px+5,y+15.5,hW-10,2,1,1,'F')
    doc.setFillColor(...c); doc.roundedRect(px+5,y+15.5,(hW-10)*pp/100,2,1,1,'F')
  })
  y+=26

  // CATEGORIAS
  doc.setTextColor(...DARK); doc.setFont('helvetica','bold'); doc.setFontSize(9.5)
  doc.text('GASTOS POR CATEGORIA', M, y); y+=3
  autoTable(doc,{
    startY:y, margin:{left:M,right:M},
    head:[[norm('Categoria'),nome1,nome2,norm('Total'),norm('% Renda'),norm('% Gastos')]],
    body:catData.map(c=>[norm(c.nome),fmtN(c.p1),fmtN(c.p2),fmtN(c.total),
      totalSal>0?`${((c.total/totalSal)*100).toFixed(1)}%`:'-',
      totalMes>0?`${((c.total/totalMes)*100).toFixed(1)}%`:'-']),
    foot:[['TOTAL',fmtN(totalP1),fmtN(totalP2),fmtN(totalMes),totalSal>0?`${((totalMes/totalSal)*100).toFixed(1)}%`:'-','100%']],
    headStyles:{fillColor:DARK,textColor:WHITE,fontStyle:'bold',fontSize:8},
    footStyles:{fillColor:[225,238,252],textColor:DARK,fontStyle:'bold',fontSize:8},
    bodyStyles:{fontSize:8,textColor:[25,50,75]},
    alternateRowStyles:{fillColor:BG},
    columnStyles:{0:{cellWidth:36},1:{halign:'right'},2:{halign:'right'},3:{halign:'right',fontStyle:'bold'},4:{halign:'right'},5:{halign:'right'}},
    tableLineColor:LGRAY, tableLineWidth:0.15,
  })
  y=doc.lastAutoTable.finalY+10

  // ANALISE IA
  if (apiKey) {
    onProgress?.('Gerando analise com IA…')
    try {
      const ctx=catData.map(c=>`${c.nome}: ${fmtN(c.total)} (${nome1}: ${fmtN(c.p1)}, ${nome2}: ${fmtN(c.p2)})`).join('; ')
      const res = await callAI({ apiKey, body:{
        model:'claude-haiku-4-5-20251001', max_tokens:700,
        messages:[{role:'user',content:`Redija analise financeira objetiva para o relatorio da familia de ${nome1} e ${nome2}. Use linguagem direta e formal, sem markdown, sem asteriscos.
Dados de ${labelMes(mes)}:
- Renda: ${fmtN(totalSal)} (${nome1}: ${fmtN(config.salario1)}, ${nome2}: ${fmtN(config.salario2)})
- Gasto: ${fmtN(totalMes)} | ${nome1}: ${fmtN(totalP1)} | ${nome2}: ${fmtN(totalP2)}
- Saldo: ${fmtN(saldo)} | Taxa: ${pct.toFixed(1)}%
- Meta: ${config.meta>0?fmtN(config.meta):'nao definida'} | Status: ${saldo>=config.meta&&config.meta>0?'ATINGIDA':'NAO ATINGIDA'}
- Categorias: ${ctx}
Escreva 3 paragrafos: 1) diagnostico geral com dados, 2) pontos de atencao por categoria, 3) recomendacao prioritaria. Max 300 palavras.`}],
      }})
      const analysis = norm(res.content[0].text.replace(/\*/g,'').trim())
      if (y>230){doc.addPage();y=18}
      doc.setTextColor(...DARK); doc.setFont('helvetica','bold'); doc.setFontSize(9.5)
      doc.text('ANALISE INTELIGENTE — IA', M, y); y+=5
      const lines=doc.splitTextToSize(analysis,CW-10)
      const boxH=lines.length*4.2+10
      doc.setFillColor(244,252,248); doc.setDrawColor(...TEAL); doc.setLineWidth(0.4)
      doc.roundedRect(M,y,CW,boxH,3,3,'FD')
      doc.setLineWidth(0); doc.setFillColor(...TEAL); doc.rect(M,y,2.5,boxH,'F')
      doc.setTextColor(25,70,55); doc.setFont('helvetica','normal'); doc.setFontSize(8.2)
      doc.text(lines,M+6,y+7)
      y+=boxH+10
    } catch(_){}
  }

  // LISTA
  if (y>240){doc.addPage();y=18}
  doc.setTextColor(...DARK); doc.setFont('helvetica','bold'); doc.setFontSize(9.5)
  doc.text('LISTA COMPLETA', M, y); y+=3
  autoTable(doc,{
    startY:y, margin:{left:M,right:M},
    head:[['Data','Pessoa',norm('Categoria'),norm('Descricao'),'Valor']],
    body:[...gastosMes].sort((a,b)=>a.data.localeCompare(b.data)).map(g=>[
      g.data, g.pessoa==='1'?nome1:nome2, norm(g.categoria), norm(g.descricao), fmtN(g.valor),
    ]),
    foot:[['','','','TOTAL',fmtN(totalMes)]],
    headStyles:{fillColor:DARK,textColor:WHITE,fontStyle:'bold',fontSize:8},
    footStyles:{fillColor:[225,238,252],textColor:DARK,fontStyle:'bold',fontSize:8},
    bodyStyles:{fontSize:8,textColor:[25,50,75]},
    alternateRowStyles:{fillColor:BG},
    columnStyles:{0:{cellWidth:22},1:{cellWidth:22},2:{cellWidth:28},3:{cellWidth:'auto'},4:{halign:'right',cellWidth:28,fontStyle:'bold'}},
    tableLineColor:LGRAY, tableLineWidth:0.15,
  })

  // FOOTER
  const pages=doc.internal.getNumberOfPages()
  for(let i=1;i<=pages;i++){
    doc.setPage(i)
    doc.setFillColor(...DARK); doc.rect(0,H-11,W,11,'F')
    doc.setFillColor(...TEAL); doc.rect(0,H-11,W,1,'F')
    doc.setTextColor(65,105,150); doc.setFont('helvetica','normal'); doc.setFontSize(7)
    doc.text('No Controle  |  Seus dados ficam 100% no seu dispositivo',M,H-4.5)
    doc.text(`Pagina ${i} de ${pages}`,W-M,H-4.5,{align:'right'})
  }

  const filename=`no-controle-${norm(nome1).toLowerCase()}-${mes}.pdf`
  doc.save(filename)
  return filename
}
