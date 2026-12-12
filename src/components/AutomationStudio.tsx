import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowDownToLine, Bot, Clipboard, KeyRound, LoaderCircle, Network, ShieldCheck, Workflow } from 'lucide-react'
import './AutomationStudio.css'

export default function AutomationStudio() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [name, setName] = useState('Minha automação')
  const [trigger, setTrigger] = useState('Webhook HTTP')
  const [apps, setApps] = useState('')
  const [goal, setGoal] = useState('')
  const [constraints, setConstraints] = useState('Não incluir credenciais reais. Usar placeholders claros.')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const workflowJson = useMemo(() => {
    const cleaned = answer.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
    try {
      const parsed = JSON.parse(cleaned)
      return Array.isArray(parsed.nodes) && parsed.connections && typeof parsed.connections === 'object' ? JSON.stringify(parsed, null, 2) : ''
    } catch {
      return ''
    }
  }, [answer])

  function connectKey() {
    const value = draftKey.trim()
    if (!value) return
    sessionStorage.setItem('mental-hub-access-key', value)
    setAccessKey(value)
  }

  async function buildWorkflow(event: FormEvent) {
    event.preventDefault()
    if (!goal.trim() || !accessKey || busy) return
    setBusy(true)
    setError('')
    setAnswer('')
    const content = `Gere um workflow n8n importável em JSON. Nome: ${name}. Gatilho: ${trigger}. Aplicativos/serviços envolvidos: ${apps || 'a definir'}. Objetivo e comportamento: ${goal.trim()}. Restrições: ${constraints}. Requisitos: JSON válido sem Markdown, estrutura padrão do n8n com name, nodes, connections e settings; inclua nodes plausíveis e conexões coerentes; use placeholders para credenciais e URLs; não invente IDs ou tokens; inclua notas de configuração em campos de descrição quando possível. Se faltar informação, use placeholders e defaults seguros.`
    try {
      const response = await fetch('/api/automation-plan', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${accessKey}` },
        body: JSON.stringify({ messages: [{ role: 'user', content }] }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao criar o workflow.')
      setAnswer(data.response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao Automation Studio.')
    } finally {
      setBusy(false)
    }
  }

  async function copyAnswer() {
    if (!answer) return
    await navigator.clipboard.writeText(workflowJson || answer)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  function downloadWorkflow() {
    if (!workflowJson) return
    const blob = new Blob([workflowJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'mentalist-automation-workflow.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="automation-workspace">
      <div className="automation-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST WORKFLOW ENGINE</div><h1>Automations<span>.</span></h1><p>Desenhe fluxos e exporte workflows para importar no n8n.</p></div><div className="automation-model-pill"><Network size={14} /> n8n Workflow Builder</div></div>
      {!accessKey ? (
        <div className="studio-connect-card automation-connect"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
      ) : (
        <div className="automation-layout">
          <form className="automation-brief-panel" onSubmit={buildWorkflow}>
            <div className="automation-panel-kicker"><Workflow size={15} /> WORKFLOW DESIGNER</div>
            <h2>O que você quer automatizar?</h2>
            <label htmlFor="automation-name">Nome do fluxo</label>
            <input id="automation-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
            <label htmlFor="automation-trigger">Como começa?</label>
            <select id="automation-trigger" value={trigger} onChange={(event) => setTrigger(event.target.value)}>{['Webhook HTTP','Agendamento Cron','Execução manual','Novo registro em planilha','Novo e-mail recebido'].map((v) => <option key={v}>{v}</option>)}</select>
            <label htmlFor="automation-apps">Aplicativos e serviços</label>
            <input id="automation-apps" value={apps} onChange={(event) => setApps(event.target.value)} maxLength={300} placeholder="Ex.: Gmail, Google Sheets, Telegram…" />
            <label htmlFor="automation-goal">Descreva o fluxo</label>
            <textarea id="automation-goal" value={goal} onChange={(event) => setGoal(event.target.value)} maxLength={3000} rows={6} placeholder="Ex.: Quando chegar um pedido por formulário, validar os dados, registrar na planilha e enviar uma confirmação por e-mail." />
            <label htmlFor="automation-constraints">Regras e restrições</label>
            <textarea id="automation-constraints" value={constraints} onChange={(event) => setConstraints(event.target.value)} maxLength={1000} rows={3} />
            <button className="primary-button automation-submit" type="submit" disabled={!goal.trim() || busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Montando workflow…</> : <><Bot size={16} /> Gerar workflow n8n</>}</button>
            <p className="automation-limit-note">O hub exporta JSON com validação estrutural básica, não valida o schema completo do n8n. Revise nós e conexões antes de importar; a execução exige sua própria instância n8n.</p>
          </form>
          <div className="automation-output-panel">
            <div className="automation-output-header"><div><span className="automation-panel-kicker">N8N WORKFLOW JSON</span><h3>Seu workflow</h3></div><div><button onClick={copyAnswer} disabled={!answer}><Clipboard size={14} /> {copied ? 'Copiado' : 'Copiar'}</button><button onClick={downloadWorkflow} disabled={!workflowJson}><ArrowDownToLine size={14} /> Exportar</button></div></div>
            {busy ? <div className="automation-empty"><LoaderCircle className="spin" size={27} /><span>Desenhando nós e conexões…</span></div> : answer ? <><pre className="automation-answer">{workflowJson || answer}</pre>{!workflowJson && <div className="automation-json-warning">A resposta não passou na validação JSON automática. Copie o conteúdo e revise antes de importar.</div>}</> : <div className="automation-empty"><Workflow size={32} /><strong>Seu próximo fluxo começa aqui</strong><span>Descreva a tarefa para gerar um workflow importável.</span></div>}
          </div>
        </div>
      )}
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setAnswer('') }}>Desconectar chave desta sessão</button>}
    </section>
  )
}
