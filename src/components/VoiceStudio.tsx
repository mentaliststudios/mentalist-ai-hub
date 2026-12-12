import { useEffect, useState } from 'react'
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
  const [ttsText, setTtsText] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceURI, setVoiceURI] = useState('')
  const [speaking, setSpeaking] = useState(false)
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!speechSupported) return
    const synth = window.speechSynthesis
    const loadVoices = () => {
      const available = synth.getVoices()
      setVoices(available)
      const preferred = available.find((voice) => voice.lang.toLowerCase() === 'pt-br') || available.find((voice) => voice.lang.toLowerCase().startsWith('pt'))
      if (preferred && !voiceURI) setVoiceURI(preferred.voiceURI)
    }
    loadVoices()
    synth.addEventListener('voiceschanged', loadVoices)
    return () => { synth.removeEventListener('voiceschanged', loadVoices); synth.cancel() }
  }, [speechSupported, voiceURI])

  function speakText() {
    if (!speechSupported || !ttsText.trim()) return
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(ttsText.trim())
    utterance.lang = 'pt-BR'
    utterance.rate = 1
    utterance.pitch = 1
    utterance.voice = voices.find((voice) => voice.voiceURI === voiceURI) || voices.find((voice) => voice.lang.toLowerCase().startsWith('pt')) || null
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    synth.speak(utterance)
  }

  function stopSpeaking() {
    if (speechSupported) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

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
      <div className="voice-tts-panel">
        <div className="studio-panel-kicker"><AudioLines size={15} /> TEXT TO SPEECH · LOCAL BROWSER</div>
        <h2>Leia seu texto em voz alta.</h2>
        <p>Usa as vozes instaladas no seu dispositivo ou navegador. O texto não é enviado para um serviço externo.</p>
        <textarea value={ttsText} onChange={(event) => setTtsText(event.target.value)} rows={4} maxLength={5000} placeholder="Digite ou cole um texto em português para ouvir…" />
        <div className="voice-tts-controls">
          <select value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)} disabled={!voices.length}>
            <option value="">Voz automática (português)</option>
            {voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
          </select>
          <button className="primary-button" onClick={speakText} disabled={!speechSupported || !ttsText.trim() || speaking}>Ouvir texto</button>
          <button className="voice-stop-button" onClick={stopSpeaking} disabled={!speaking}>Parar</button>
        </div>
        {!speechSupported && <div className="voice-feature-note">Este navegador não oferece síntese de voz local. Experimente abrir o hub no Chrome ou em outro navegador compatível.</div>}
        {speechSupported && voices.length === 0 && <div className="voice-feature-note">Nenhuma voz foi encontrada neste dispositivo. Instale uma voz em português nas configurações de fala do sistema.</div>}
      </div>
      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setTranscript('') }}>Desconectar chave desta sessão</button>}
      <div className="voice-feature-note">A transcrição usa processamento em nuvem; a leitura em voz alta usa as vozes locais do dispositivo, quando disponíveis.</div>
    </section>
  )
}
