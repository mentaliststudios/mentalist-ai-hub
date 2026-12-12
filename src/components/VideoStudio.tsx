import { useState } from 'react'
import type { FormEvent } from 'react'
import { Clapperboard, Clipboard, Film, KeyRound, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react'
import './VideoStudio.css'
import { saveLibraryItem } from '../lib/library'

export default function VideoStudio() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [idea, setIdea] = useState('')
  const [duration, setDuration] = useState('15 segundos')
  const [format, setFormat] = useState('16:9 · Horizontal')
  const [style, setStyle] = useState('Cinematográfico realista')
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

  async function planVideo(event: FormEvent) {
    event.preventDefault()
    if (!idea.trim() || !accessKey || busy) return
    setBusy(true)
    setError('')
    setAnswer('')
    const content = `Crie um pacote de pré-produção de vídeo com estes parâmetros:\nIdeia: ${idea.trim()}\nDuração final desejada: ${duration}\nFormato: ${format}\nDireção visual: ${style}\n\nEntregue: conceito, prompt mestre, negative prompt, storyboard em cenas com duração, enquadramento, movimento de câmera, iluminação e instruções de continuidade. Deixe explícito que os tempos das cenas somam a duração solicitada.`
    try {
      const response = await fetch('/api/video-plan', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${accessKey}` },
        body: JSON.stringify({ messages: [{ role: 'user', content }] }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao preparar o vídeo.')
      setAnswer(data.response)
      await saveLibraryItem({ id: crypto.randomUUID(), kind: 'video', title: idea.trim().slice(0, 64) || 'Projeto de vídeo', createdAt: Date.now(), updatedAt: Date.now(), payload: { text: data.response, idea: idea.trim(), duration, format, style } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao Video Studio.')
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
    <section className="video-workspace">
      <div className="video-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST MOTION LAB</div><h1>Video <span>Studio.</span></h1><p>Transforme ideias em roteiros, storyboards e prompts prontos para modelos de vídeo.</p></div><div className="video-model-pill"><Film size={14} /> AI Pre-production</div></div>
      {!accessKey ? (
        <div className="studio-connect-card video-connect"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
      ) : (
        <div className="video-layout">
          <form className="video-brief-panel" onSubmit={planVideo}>
            <div className="video-panel-kicker"><Clapperboard size={15} /> VIDEO BRIEF</div>
            <h2>Qual história vamos contar?</h2>
            <label htmlFor="video-idea">Ideia ou descrição</label>
            <textarea id="video-idea" value={idea} onChange={(event) => setIdea(event.target.value)} maxLength={3000} rows={6} placeholder="Ex.: Um carro esportivo atravessa uma estrada costeira ao pôr do sol, com tomadas dinâmicas e estética publicitária premium…" />
            <div className="video-field-grid">
              <div><label htmlFor="video-duration">Duração</label><select id="video-duration" value={duration} onChange={(event) => setDuration(event.target.value)}>{['5 segundos','10 segundos','15 segundos','30 segundos','60 segundos'].map((v) => <option key={v}>{v}</option>)}</select></div>
              <div><label htmlFor="video-format">Formato</label><select id="video-format" value={format} onChange={(event) => setFormat(event.target.value)}>{['16:9 · Horizontal','9:16 · Vertical','1:1 · Quadrado'].map((v) => <option key={v}>{v}</option>)}</select></div>
            </div>
            <label htmlFor="video-style">Direção visual</label>
            <select id="video-style" value={style} onChange={(event) => setStyle(event.target.value)}>{['Cinematográfico realista','Animação 3D','Anime','Documental','Comercial premium','Fantasia épica','Minimalista / Produto'].map((v) => <option key={v}>{v}</option>)}</select>
            <button className="primary-button video-submit" type="submit" disabled={!idea.trim() || busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Criando storyboard…</> : <><Sparkles size={16} /> Criar pacote de vídeo</>}</button>
            <p className="video-limit-note">Este módulo prepara a pré-produção. A renderização de vídeo não está ativada porque não foi encontrada uma opção de GPU hospedada, persistente e gratuita que atenda às restrições do projeto.</p>
          </form>
          <div className="video-output-panel">
            <div className="video-output-header"><div><span className="video-panel-kicker">PRODUCTION BLUEPRINT</span><h3>Storyboard & prompts</h3></div><button onClick={copyAnswer} disabled={!answer}><Clipboard size={14} /> {copied ? 'Copiado' : 'Copiar'}</button></div>
            {busy ? <div className="video-empty"><LoaderCircle className="spin" size={28} /><span>Estruturando cenas e movimentos…</span></div> : answer ? <pre className="video-answer">{answer}</pre> : <div className="video-empty"><Clapperboard size={32} /><strong>Seu projeto visual começa aqui</strong><span>O storyboard e os prompts aparecerão neste painel.</span></div>}
          </div>
        </div>
      )}
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setAnswer('') }}>Desconectar chave desta sessão</button>}
    </section>
  )
}
