// Centraliza todas as chamadas à IA
// Em produção (Vercel): usa /api/ai (proxy serverless, sem CORS)
// Em dev local: usa o proxy do Vite ou chama diretamente com header especial

const isDev = import.meta.env.DEV

export async function callAI({ apiKey, body }) {
  if (!apiKey) throw new Error('Chave API não configurada')

  const url     = isDev ? 'https://api.anthropic.com/v1/messages' : '/api/ai'
  const headers = { 'Content-Type': 'application/json', 'x-api-key': apiKey }
  if (isDev) headers['anthropic-dangerous-direct-browser-access'] = 'true'

  const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  const data = await resp.json()
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error))
  return data
}
