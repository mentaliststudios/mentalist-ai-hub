import { useState } from 'react'
import type { FormEvent } from 'react'
import { Download, ImagePlus, KeyRound, LoaderCircle, Palette, ShieldCheck } from 'lucide-react'
import './ImageStudio.css'
import { saveLibraryItem } from '../lib/library'

export default function ImageStudio() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [prompt, setPrompt] = useState('')
  const [image, setImage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function connectKey() {
    const value = draftKey.trim()
    if (!value) return
    sessionStorage.setItem('mental-hub-access-key', value)
    setAccessKey(value)
    setError('')
  }

  async function generate(event: FormEvent) {
    event.preventDefault()
    if (!prompt.trim() || !accessKey || busy) return
    setBusy(true)
    setError('')
    setImage('')
    try {
      const response = await fetch('/api/image', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${accessKey}` },
        body: JSON.stringify({ prompt: prompt.trim() }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao gerar imagem.')
      setImage(data.image)
      await saveLibraryItem({ id: crypto.randomUUID(), kind: 'image', title: prompt.trim().slice(0, 64) || 'Imagem gerada', createdAt: Date.now(), updatedAt: Date.now(), payload: { dataUrl: data.image, prompt: prompt.trim() } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao gerador.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="studio-workspace image-workspace">
      <div className="studio-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST CREATIVE LAB</div><h1>Image <span>Studio.</span></h1><p>Transforme descrições em imagens com FLUX.1 Schnell.</p></div>
        <div className="studio-model-pill"><Palette size={14} /> FLUX.1 Schnell</div>
      </div>
      {!accessKey ? (
        <div className="studio-connect-card"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
      ) : (
        <div className="image-studio-grid">
          <form className="image-prompt-panel" onSubmit={generate}>
            <div className="studio-panel-kicker"><ImagePlus size={15} /> IMAGE GENERATOR</div>
            <h2>Imagine. Generate.</h2>
            <p>Descreva a imagem com detalhes: assunto, ambiente, iluminação, composição e estilo visual.</p>
            <label htmlFor="image-prompt">Seu prompt</label>
            <textarea id="image-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={1200} rows={8} placeholder="Uma cidade futurista à noite, arquitetura brutalista, luzes neon refletidas na chuva, fotografia cinematográfica..." />
            <div className="image-prompt-meta"><span>Até 1.200 caracteres</span><span>{prompt.length}/1200</span></div>
            <button className="primary-button image-generate-button" type="submit" disabled={!prompt.trim() || busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Gerando imagem…</> : <><Palette size={16} /> Gerar imagem</>}</button>
            <div className="image-limit-note">Geração usa a cota compartilhada de 10.000 Neurons/dia do Workers AI. Modelo configurado para 4 etapas.</div>
          </form>
          <div className="image-result-panel">
            {busy ? <div className="image-result-empty"><LoaderCircle size={30} className="spin" /><strong>Criando sua imagem</strong><span>O modelo está processando seu prompt.</span></div> : image ? <><img src={image} alt={prompt || 'Imagem gerada por IA'} /><div className="image-result-actions"><span>Imagem gerada · FLUX.1 Schnell</span><a href={image} download="mentalist-ai-image.jpg"><Download size={15} /> Baixar imagem</a></div></> : <div className="image-result-empty"><div className="image-empty-icon"><ImagePlus size={30} /></div><strong>Sua próxima criação começa aqui</strong><span>O resultado aparecerá neste espaço.</span></div>}
          </div>
        </div>
      )}
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setImage('') }}>Desconectar chave desta sessão</button>}
    </section>
  )
}
