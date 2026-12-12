import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Bot, KeyRound, LoaderCircle, MessageSquare, Send, ShieldCheck, Trash2, UserRound, Wifi, WifiOff } from 'lucide-react'
import './ChatView.css'
import { saveLibraryItem } from '../lib/library'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const starterPrompts = [
  'Explique um conceito difícil de forma simples.',
  'Ajude-me a planejar um projeto do zero.',
  'Revise este texto e sugira melhorias.',
]

export default function ChatView() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatId, setChatId] = useState(() => crypto.randomUUID())
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [configured, setConfigured] = useState<boolean | null>(null)

  const canSend = useMemo(() => Boolean(accessKey.trim() && prompt.trim() && !busy), [accessKey, prompt, busy])

  async function saveKey(event: FormEvent) {
    event.preventDefault()
    const next = draftKey.trim()
    if (!next) return
    setError('')
    try {
      const response = await fetch('/api/health', { headers: { authorization: `Bearer ${next}` } })
      const data = await response.json()
      if (!data.authorized) throw new Error('Chave inválida ou HUB_ACCESS_KEY ainda não configurada no Cloudflare.')
      sessionStorage.setItem('mental-hub-access-key', next)
      setAccessKey(next)
      setConfigured(Boolean(data.aiConfigured))
      if (!data.aiConfigured) setError('O binding Workers AI ainda não está configurado no Worker.')
    } catch (err) {
      setConfigured(false)
      setError(err instanceof Error ? err.message : 'Não foi possível verificar a conexão.')
    }
  }

  async function sendMessage(text = prompt) {
    const content = text.trim()
    if (!content || !accessKey || busy) return
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content }]
    setMessages(nextMessages)
    setPrompt('')
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${accessKey}` },
        body: JSON.stringify({ messages: nextMessages.slice(-16) }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao consultar o modelo.')
      const completed = [...nextMessages, { role: 'assistant' as const, content: data.response }]
      setMessages(completed)
      await saveLibraryItem({ id: chatId, kind: 'chat', title: nextMessages.find((m) => m.role === 'user')?.content.slice(0, 64) || 'Nova conversa', createdAt: Date.now(), updatedAt: Date.now(), payload: { messages: completed } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao AI Chat.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="chat-workspace">
      <div className="chat-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> MENTALIST INTELLIGENCE</div>
          <h1>AI <span>Chat.</span></h1>
          <p>Converse com um modelo de IA hospedado no Cloudflare Workers AI.</p>
        </div>
        <div className="chat-model-pill"><span /> GLM 4.7 Flash · 30B-A3B</div>
      </div>

      {!accessKey ? (
        <form className="chat-setup-card" onSubmit={saveKey}>
          <div className="chat-setup-icon"><KeyRound size={21} /></div>
          <h2>Conecte seu espaço privado</h2>
          <p>O endpoint usa uma chave de acesso particular definida por você nos segredos do Cloudflare. Ela não é enviada ao provedor de IA e fica apenas nesta sessão do navegador.</p>
          <label htmlFor="hub-access-key">Chave de acesso do hub</label>
          <input id="hub-access-key" type="password" autoComplete="off" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Cole a chave configurada no Cloudflare" />
          <button className="primary-button" type="submit">Conectar <ShieldCheck size={15} /></button>
          <small>Configure o segredo <code>HUB_ACCESS_KEY</code> no Worker antes de conectar.</small>
        </form>
      ) : (
        <div className="chat-panel">
          <div className="chat-toolbar">
            <div><span className="chat-online-dot" /> Sessão privada <span className="chat-divider">/</span> Modelo gratuito sujeito à cota diária</div>
            <div className="chat-toolbar-actions"><button className="chat-clear" onClick={() => { setMessages([]); setChatId(crypto.randomUUID()) }} disabled={!messages.length || busy}><Trash2 size={14} /> Nova conversa</button></div>
          </div>
          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-empty">
                <div className="chat-empty-icon"><Bot size={28} /></div>
                <h2>O que vamos construir hoje?</h2>
                <p>Envie uma mensagem ou comece com uma sugestão.</p>
                <div className="chat-starters">{starterPrompts.map((item) => <button key={item} onClick={() => sendMessage(item)} disabled={busy}>{item}<Send size={13} /></button>)}</div>
              </div>
            )}
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}>
                <div className="chat-message-avatar">{message.role === 'assistant' ? <Bot size={16} /> : <UserRound size={16} />}</div>
                <div className="chat-message-body"><span>{message.role === 'assistant' ? 'MENTALIST AI' : 'VOCÊ'}</span><p>{message.content}</p></div>
              </div>
            ))}
            {busy && <div className="chat-loading"><LoaderCircle size={16} /> Gerando resposta…</div>}
          </div>
          {error && <div className="chat-error" role="alert">{error}</div>}
          <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void sendMessage() }}>
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage() } }} placeholder="Escreva sua mensagem… (Enter para enviar)" rows={2} maxLength={8000} />
            <button type="submit" disabled={!canSend} aria-label="Enviar mensagem">{busy ? <LoaderCircle size={18} className="spin" /> : <Send size={18} />}</button>
          </form>
          <div className="chat-footnote"><ShieldCheck size={13} /> Conversas salvas localmente nesta biblioteca do navegador. O processamento ocorre no Workers AI.</div>
        </div>
      )}
      {accessKey && <button className="chat-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setMessages([]); setConfigured(null) }}>Desconectar chave desta sessão</button>}
      {configured === false && <div className="chat-config-note"><WifiOff size={14} /> A configuração do endpoint ainda não foi confirmada. Verifique o segredo e o binding no Cloudflare.</div>}
      {configured === true && <div className="chat-config-note"><Wifi size={14} /> Endpoint do hub respondeu.</div>}
      <div className="chat-disclaimer"><MessageSquare size={13} /> O plano gratuito do Workers AI possui cota diária limitada. Ao atingir o limite, novas respostas podem falhar até a renovação da cota.</div>
    </section>
  )
}
