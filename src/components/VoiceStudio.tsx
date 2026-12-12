import { useState } from 'react'
import { AudioLines, Clipboard, FileAudio, KeyRound, LoaderCircle, ShieldCheck, UploadCloud } from 'lucide-react'
import './VoiceStudio.css'

export default function VoiceStudio() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [file, setFile] = useState<File | null>(null)
  const [transcript, setTranscript] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function connectKey() {
    const value = draftKey.trim()
    if (!value) return
    sessionStorage.setItem('mental-hub-access-key', value)
    setAccessKey(value)
    setError('')
  }

  async function transcribe() {
    if (!file || !accessKey || busy) return
    setBusy(true)
    setError('')
    setTranscript('')
    const form = new FormData()
    form.append('audio', file)
    try {
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: form,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Falha ao transcrever o áudio.')
      setTranscript(data.text)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar ao serviço de transcrição.')
    } finally {
      setBusy(false)
    }
  }

  async function copyTranscript() {
    if (!transcript) return
    await navigator.clipboard.writeText(transcript)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className="studio-workspace voice-workspace">
      <div className="studio-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST AUDIO LAB</div><h1>Voice <span>Studio.</span></h1><p>Transforme gravações em texto com reconhecimento de fala Whisper.</p></div>
        <div className="studio-model-pill voice-pill"><AudioLines size={14} /> Whisper Large v3 Turbo</div>
      </div>
      {!accessKey ? (
        <div className="studio-connect-card"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
      ) : (
        <div className="voice-studio-grid">
          <div className="voice-upload-panel">
            <div className="studio-panel-kicker"><FileAudio size={15} /> SPEECH TO TEXT</div>
            <h2>Transcreva seu áudio.</h2>
            <p>Envie uma gravação em português. O arquivo é processado e não é salvo pelo hub.</p>
            <label className="voice-dropzone">
              <UploadCloud size={28} />
              <strong>{file ? file.name : 'Escolha um arquivo de áudio'}</strong>
              <span>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB · ${file.type || 'áudio'}` : 'MP3, WAV, M4A, OGG ou WEBM · até 2 MB'}</span>
              <input type="file" accept="audio/*" onChange={(event) => { setFile(event.target.files?.[0] || null); setTranscript(''); setError('') }} />
            </label>
            <button className="primary-button voice-transcribe-button" onClick={transcribe} disabled={!file || busy || file.size > 2 * 1024 * 1024}>{busy ? <><LoaderCircle className="spin" size={16} /> Transcrevendo…</> : <><AudioLines size={16} /> Transcrever áudio</>}</button>
            <div className="voice-limit-note">Whisper Large v3 Turbo · Português · Limite de 2 MB por arquivo. A cota diária é compartilhada com os outros módulos de IA.</div>
          </div>
          <div className="voice-transcript-panel">
            <div className="voice-transcript-header"><div><span className="studio-panel-kicker">TRANSCRIPTION</span><h3>Resultado</h3></div><button onClick={copyTranscript} disabled={!transcript}><Clipboard size={14} /> {copied ? 'Copiado' : 'Copiar texto'}</button></div>
            {busy ? <div className="voice-empty"><LoaderCircle className="spin" size={25} /><span>Ouvindo e convertendo em texto…</span></div> : transcript ? <p className="voice-transcript-text">{transcript}</p> : <div className="voice-empty"><AudioLines size={29} /><strong>Sua transcrição aparecerá aqui</strong><span>Selecione um áudio e inicie o processamento.</span></div>}
          </div>
        </div>
      )}
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setTranscript('') }}>Desconectar chave desta sessão</button>}
      <div className="voice-feature-note">Neste primeiro lançamento, o Voice Studio oferece transcrição de áudio. Síntese de voz em português ficará desativada até existir uma opção gratuita e tecnicamente adequada.</div>
    </section>
  )
}
