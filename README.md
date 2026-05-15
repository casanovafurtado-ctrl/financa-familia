# 💰 FinançaFamília

App de gestão financeira familiar com IA, feito para mobile, com consultor inteligente que conhece seus gastos.

## ✨ Recursos

- **Dashboard** com visão geral, saldo, e meta de economia
- **Registro por linguagem natural** — "gastei 80 no mercado hoje" e a IA entende
- **Separação por pessoa** — você e sua esposa/parceiro(a)
- **10 categorias** de gastos com gráfico de evolução mensal
- **Consultor IA** — chat com contexto de todos os seus gastos
- **100% privado** — todos os dados ficam no seu dispositivo (localStorage)

---

## 🚀 Deploy em 5 minutos

### 1. Suba para o GitHub

```bash
git init
git add .
git commit -m "feat: financa familia app"
gh repo create financa-familia --public --push
```

### 2. Deploy no Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login
2. Clique em **Add New Project**
3. Importe o repositório `financa-familia`
4. Clique em **Deploy** — sem configuração extra necessária!

O Vercel detecta automaticamente que é um projeto Vite.

---

## 💻 Rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`

---

## 🤖 Configurar o Consultor IA

1. Abra o app e vá em **Configurações**
2. Crie sua chave API gratuita em [console.anthropic.com](https://console.anthropic.com)
3. Cole a chave no campo **Chave Anthropic API**

A chave fica salva apenas no seu navegador/dispositivo. Nunca é enviada para nenhum servidor nosso.

---

## 📱 Instalar no celular como app (PWA)

**iPhone (Safari):**
1. Abra o link do Vercel no Safari
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**

**Android (Chrome):**
1. Abra o link no Chrome
2. Toque nos 3 pontos → **Adicionar à tela inicial**

---

## 🛠 Tecnologias

- React 18 + Vite
- Recharts (gráficos)
- Lucide React (ícones)
- Claude API (Anthropic) para IA
- localStorage para persistência local
