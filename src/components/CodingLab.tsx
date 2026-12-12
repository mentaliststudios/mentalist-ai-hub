import { useState } from 'react'
import type { FormEvent } from 'react'
import { Braces, Clipboard, Code2, KeyRound, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react'
import './CodingLab.css'

export default function CodingLab() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [language, setLanguage] = useState('TypeScript')
  const [task, setTask] = useState('')
  const [source, setSource] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function connectKey() {
    const value = draftKey.trim()
    if (!value) return
    sessionStorage.setItem('mental-hub-access-key', value)
    setAccessKey(value)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!task.trim() || !accessKey || busy) return
    setBusy(true)
    setError('')
    setAnswer('')
    const content = `Linguagem/tecnologia: ${language}\n\nTarefa: ${task.trim()}${source.trim() ? `\n\nCódigo de referência:\n\`\`\`${language.toLowerCase()}\n${source.trim()}\n\`\`\`` : ''}`
    try {
      const response = await fetch('/api/code', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${accessKey}` },
        body: JSON.stringify({ messages: [{ role: 'user', content }] }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao consultar o Coding Lab.')
      setAnswer(data.response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao Coding Lab.')
    } finally {
      setBusy(false)
    }
  }

  async function copyAnswer() {
    if (!answer) return
    await navigator.clipboard.writeText(answer)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className="coding-workspace">
      <div className="coding-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST DEVELOPER TOOLS</div><h1>Coding <span>Lab.</span></h1><p>Planeje, gere, explique e revise código com um assistente de programação.</p></div><div className="coding-model-pill"><Braces size={14} /> GLM 4.7 Flash</div></div>
      {!accessKey ? (
        <div className="studio-connect-card coding-connect"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
      ) : (
        <div className="coding-layout">
          <form className="coding-input-panel" onSubmit={submit}>
            <div className="coding-panel-kicker"><Code2 size={15} /> CODING ASSISTANT</div>
            <h2>O que vamos desenvolver?</h2>
            <label htmlFor="coding-language">Linguagem ou stack</label>
            <select id="coding-language" value={language} onChange={(event) => setLanguage(event.target.value)}>{['TypeScript','JavaScript','Python','React','HTML/CSS','Node.js','SQL','Outra / Multiplataforma'].map((item) => <option key={item}>{item}</option>)}</select>
            <label htmlFor="coding-task">Descreva sua tarefa</label>
            <textarea id="coding-task" className="coding-task" value={task} onChange={(event) => setTask(event.target.value)} maxLength={4000} rows={5} placeholder="Ex.: Crie uma função para validar CPF, explique os casos de borda e forneça testes unitários." />
            <label htmlFor="coding-source">Código de referência <span>(opcional)</span></label>
            <textarea id="coding-source" className="coding-source" value={source} onChange={(event) => setSource(event.target.value)} maxLength={4000} rows={7} placeholder="Cole aqui o trecho que deseja explicar, revisar ou corrigir…" />
            <button className="primary-button coding-submit" type="submit" disabled={!task.trim() || busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Analisando…</> : <><Sparkles size={16} /> Gerar solução</>}</button>
            <p className="coding-guardrail">Modo assistente: gera e revisa código, mas não executa comandos nem altera seus repositórios.</p>
          </form>
          <div className="coding-output-panel">
            <div className="coding-output-header"><div><span className="coding-panel-kicker">AI OUTPUT</span><h3>Resultado</h3></div><button onClick={copyAnswer} disabled={!answer}><Clipboard size={14} /> {copied ? 'Copiado' : 'Copiar'}</button></div>
            {busy ? <div className="coding-empty"><LoaderCircle className="spin" size={27} /><span>O assistente está analisando sua tarefa…</span></div> : answer ? <pre className="coding-answer">{answer}</pre> : <div className="coding-empty"><Code2 size={30} /><strong>Seu próximo commit começa aqui</strong><span>A solução e as explicações aparecerão neste painel.</span></div>}
          </div>
        </div>
      )}
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setAnswer('') }}>Desconectar chave desta sessão</button>}
    </section>
  )
}
