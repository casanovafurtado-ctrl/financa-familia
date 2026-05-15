export const APP_NAME    = 'No Controle'
export const APP_TAGLINE = 'Suas finanças, no controle.'

export const CATEGORIAS = [
  { nome: 'Alimentação', cor: '#FFB547', emoji: '🛒' },
  { nome: 'Transporte',  cor: '#4D9EFF', emoji: '🚗' },
  { nome: 'Saúde',       cor: '#00E5AA', emoji: '💊' },
  { nome: 'Lazer',       cor: '#B57BFF', emoji: '🎉' },
  { nome: 'Moradia',     cor: '#FF7B7B', emoji: '🏠' },
  { nome: 'Educação',    cor: '#7BBBFF', emoji: '📚' },
  { nome: 'Vestuário',   cor: '#FF6BAB', emoji: '👗' },
  { nome: 'Restaurante', cor: '#FF9A4A', emoji: '🍽️' },
  { nome: 'Assinaturas', cor: '#9B7BFF', emoji: '📱' },
  { nome: 'Outros',      cor: '#7BA3C8', emoji: '📦' },
]

export const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export const getMes = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
}

export const labelMes = (s) => {
  if (!s) return ''
  const [a, m] = s.split('-')
  return `${MESES[parseInt(m)-1]}/${a.slice(2)}`
}

export const formatBRL = (v) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0)

export const today = () => new Date().toISOString().split('T')[0]

export const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

export const healthScore = (totalMes, totalSal, saldo, meta) => {
  if (totalSal === 0) return null
  let score = 100
  const pct = totalMes / totalSal
  score -= pct * 70
  if (saldo < 0) score -= 20
  if (meta > 0 && saldo >= meta) score += 10
  return Math.min(100, Math.max(0, Math.round(score)))
}

export const DEFAULT_CONFIG = {
  nome1:'', nome2:'', pin1:'', pin2:'',
  salario1:0, salario2:0, meta:0, apiKey:'',
  avatar1:'💙', avatar2:'💗',
}

export const buildExampleData = (mes, mesAnt) => [
  {id:1,  pessoa:'1', categoria:'Alimentação', valor:450, descricao:'Supermercado semanal',     data:`${mes}-05`,    mes},
  {id:2,  pessoa:'2', categoria:'Alimentação', valor:380, descricao:'Feira e mercadinho',        data:`${mes}-06`,    mes},
  {id:3,  pessoa:'1', categoria:'Transporte',  valor:200, descricao:'Combustível',               data:`${mes}-08`,    mes},
  {id:4,  pessoa:'2', categoria:'Lazer',       valor:150, descricao:'Cinema e passeio',          data:`${mes}-10`,    mes},
  {id:5,  pessoa:'1', categoria:'Restaurante', valor:280, descricao:'Almoços fora',             data:`${mes}-12`,    mes},
  {id:6,  pessoa:'2', categoria:'Vestuário',   valor:350, descricao:'Roupas novas',             data:`${mes}-14`,    mes},
  {id:7,  pessoa:'1', categoria:'Assinaturas', valor:120, descricao:'Netflix, Spotify, Prime',  data:`${mes}-15`,    mes},
  {id:8,  pessoa:'2', categoria:'Saúde',       valor:180, descricao:'Farmácia e consulta',      data:`${mes}-18`,    mes},
  {id:9,  pessoa:'1', categoria:'Alimentação', valor:520, descricao:'Supermercado',             data:`${mesAnt}-07`, mes:mesAnt},
  {id:10, pessoa:'2', categoria:'Vestuário',   valor:600, descricao:'Compras diversas',         data:`${mesAnt}-20`, mes:mesAnt},
  {id:11, pessoa:'1', categoria:'Lazer',       valor:400, descricao:'Viagem fim de semana',     data:`${mesAnt}-15`, mes:mesAnt},
  {id:12, pessoa:'2', categoria:'Alimentação', valor:410, descricao:'Feira e mercado',          data:`${mesAnt}-09`, mes:mesAnt},
]
