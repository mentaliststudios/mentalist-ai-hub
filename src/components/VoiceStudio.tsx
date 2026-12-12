import { useEffect, useRef, useState } from 'react'
import { AudioLines, Clipboard, Download, FileAudio, KeyRound, LoaderCircle, ShieldCheck, UploadCloud, Volume2 } from 'lucide-react'
import './VoiceStudio.css'
import { saveLibraryItem } from '../lib/library'

const KOKORO_MODEL_BASE = 'https://huggingface.co/litert-community/Kokoro-82M/resolve/main/'

const MODEL_DB = 'mentalist-kokoro-cache'
const MODEL_STORE = 'models'

function openModelCache(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(MODEL_DB, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(MODEL_STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Não foi possível abrir o cache local.'))
  })
}

async function readCachedModel(name: string): Promise<ArrayBuffer | null> {
  const db = await openModelCache()
  return new Promise((resolve, reject) => {
    const request = db.transaction(MODEL_STORE, 'readonly').objectStore(MODEL_STORE).get(name)
    request.onsuccess = () => { db.close(); resolve(request.result instanceof ArrayBuffer ? request.result : null) }
    request.onerror = () => { db.close(); reject(request.error) }
  })
}

async function cacheModel(name: string, bytes: ArrayBuffer): Promise<void> {
  const db = await openModelCache()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(MODEL_STORE, 'readwrite')
    transaction.objectStore(MODEL_STORE).put(bytes, name)
    transaction.oncomplete = () => { db.close(); resolve() }
    transaction.onerror = () => { db.close(); reject(transaction.error) }
    transaction.onabort = () => { db.close(); reject(transaction.error || new Error('O armazenamento local recusou o modelo.')) }
  })
}

async function downloadModel(name: string, onProgress: (value: number) => void): Promise<Uint8Array> {
  const cached = await readCachedModel(name).catch(() => null)
  if (cached) { onProgress(100); return new Uint8Array(cached) }
  let lastError: unknown
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(KOKORO_MODEL_BASE + name, { mode: 'cors', cache: 'no-cache' })
      if (!response.ok) throw new Error(`O servidor do modelo respondeu HTTP ${response.status}.`)
      if (!response.body) throw new Error('Este navegador não permite acompanhar o download do modelo.')
      const total = Number(response.headers.get('content-length')) || 0
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let received = 0
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          chunks.push(value)
          received += value.length
          onProgress(total > 0 ? Math.min(99, Math.round(received / total * 100)) : 0)
        }
      }
      if (received < 100_000_000) throw new Error('O download terminou antes de receber o modelo completo. Tente novamente em uma conexão estável.')
      const bytes = new Uint8Array(received)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length }
      try { await cacheModel(name, bytes.buffer.slice(0)) } catch { /* O modelo ainda pode ser usado nesta sessão. */ }
      onProgress(100)
      return bytes
    } catch (error) {
      lastError = error
      if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 900))
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Não foi possível baixar o modelo Kokoro.')
}

function encodeWav(samples: Float32Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const writeText = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i))
  }
  writeText(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  writeText(8, 'WAVE')
  writeText(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeText(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  let offset = 44
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
    offset += 2
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

export default function VoiceStudio() {
  const [accessKey, setAccessKey] = useState(() => sessionStorage.getItem('mental-hub-access-key') || '')
  const [draftKey, setDraftKey] = useState(accessKey)
  const [file, setFile] = useState<File | null>(null)
  const [transcript, setTranscript] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [ttsText, setTtsText] = useState('')
  const [neuralVoice, setNeuralVoice] = useState('pf_dora')
  const [neuralStatus, setNeuralStatus] = useState<'idle' | 'loading' | 'ready' | 'generating'>('idle')
  const [neuralAudioUrl, setNeuralAudioUrl] = useState('')
  const [neuralAudioName, setNeuralAudioName] = useState('')
  const [runtimeMode, setRuntimeMode] = useState<'GPU' | 'CPU' | ''>('')
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [downloadStage, setDownloadStage] = useState('')
  const neuralEngine = useRef<any>(null)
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

  useEffect(() => () => {
    neuralEngine.current?.close?.()
  }, [])

  useEffect(() => {
    if (!neuralAudioUrl) return
    return () => URL.revokeObjectURL(neuralAudioUrl)
  }, [neuralAudioUrl])

  async function loadNeuralModel() {
    if (neuralEngine.current || neuralStatus === 'loading') return
    setNeuralStatus('loading')
    setError('')
    setDownloadProgress(0)
    setDownloadStage('Verificando armazenamento local…')
    let engine: any = null
    try {
      const { FilesetResolver, TextToSpeech } = await import('@mediapipe/tasks-audio')
      setDownloadStage('Preparando o mecanismo de áudio…')
      const wasm = await FilesetResolver.forAudioTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@1.4.0/wasm')
      const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
      const adapter = gpu ? await gpu.requestAdapter().catch(() => null) : null
      let useGpu = Boolean(adapter)
      let modelFile = useGpu ? 'kokoro_int8_gpu_fp16.litertlm' : 'kokoro_int8_fp16.litertlm'
      setDownloadStage('Baixando modelo Kokoro (aprox. 295 MB)…')
      let modelBytes = await downloadModel(modelFile, setDownloadProgress)
      setDownloadStage('Inicializando Kokoro…')
      try {
        engine = await TextToSpeech.createFromOptions(wasm, {
          baseOptions: { modelAssetBuffer: modelBytes, delegate: useGpu ? 'GPU' : 'CPU' },
          defaultVoiceId: 'pf_dora',
          speakingRate: 1,
        })
      } catch (gpuOrInitError) {
        if (!useGpu) throw gpuOrInitError
        engine?.close?.()
        engine = null
        useGpu = false
        modelFile = 'kokoro_int8_fp16.litertlm'
        setDownloadProgress(0)
        setDownloadStage('A aceleração gráfica não iniciou. Preparando alternativa CPU…')
        modelBytes = await downloadModel(modelFile, setDownloadProgress)
        setDownloadStage('Inicializando Kokoro em CPU…')
        engine = await TextToSpeech.createFromOptions(wasm, {
          baseOptions: { modelAssetBuffer: modelBytes, delegate: 'CPU' },
          defaultVoiceId: 'pf_dora',
          speakingRate: 1,
        })
      }
      neuralEngine.current = engine
      setRuntimeMode(useGpu ? 'GPU' : 'CPU')
      setNeuralStatus('ready')
      setDownloadStage('')
    } catch (err) {
      engine?.close?.()
      neuralEngine.current?.close?.()
      neuralEngine.current = null
      setNeuralStatus('idle')
      const message = err instanceof Error ? err.message : ''
      setError(message.includes('Failed to fetch') || message.includes('NetworkError')
        ? 'A conexão foi interrompida durante o download. Verifique a internet e tente novamente; o modelo baixado anteriormente ficará salvo quando o navegador permitir.'
        : message || 'Não foi possível carregar o Kokoro. Verifique a conexão, o espaço livre e tente novamente.')
      setDownloadStage('')
    }
  }

  async function generateNeuralAudio() {
    if (!ttsText.trim() || !neuralEngine.current || neuralStatus === 'generating') return
    setNeuralStatus('generating')
    setError('')
    try {
      const result = await neuralEngine.current.synthesize(ttsText.trim(), { voiceId: neuralVoice })
      const wav = encodeWav(result.samples, result.sampleRateHz || 24000)
      const nextUrl = URL.createObjectURL(wav)
      setNeuralAudioUrl(nextUrl)
      setNeuralAudioName('mentalist-kokoro-ptbr.wav')
      const reader = new FileReader()
      reader.onload = () => { void saveLibraryItem({ id: crypto.randomUUID(), kind: 'audio', title: ttsText.trim().slice(0, 64) || 'Narração Kokoro', createdAt: Date.now(), updatedAt: Date.now(), payload: { dataUrl: reader.result, text: ttsText.trim(), voice: neuralVoice } }) }
      reader.readAsDataURL(wav)
      setNeuralStatus('ready')
    } catch (err) {
      setNeuralStatus('ready')
      setError(err instanceof Error ? err.message : 'Falha ao gerar a narração. Tente dividir o texto em partes menores.')
    }
  }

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
      await saveLibraryItem({ id: crypto.randomUUID(), kind: 'transcript', title: file.name || 'Transcrição de áudio', createdAt: Date.now(), updatedAt: Date.now(), payload: { text: data.text } })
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
        <div><div className="eyebrow"><span className="eyebrow-line" /> MENTALIST AUDIO LAB</div><h1>Voice <span>Studio.</span></h1><p>Crie narrações neurais em português brasileiro e transcreva gravações.</p></div>
        <div className="studio-model-pill voice-pill"><AudioLines size={14} /> Kokoro-82M · Neural TTS</div>
      </div>

      <div className="voice-neural-panel">
        <div className="studio-panel-kicker"><Volume2 size={15} /> NEURAL TEXT TO SPEECH · ON-DEVICE</div>
        <h2>Gere uma narração natural.</h2>
        <p>O Kokoro-82M gera áudio neural em português brasileiro diretamente no seu dispositivo. O texto não é enviado para um servidor de IA.</p>
        <textarea value={ttsText} onChange={(event) => setTtsText(event.target.value)} rows={5} maxLength={5000} placeholder="Digite ou cole o roteiro que deseja transformar em narração…" />
        <div className="voice-neural-controls">
          <label><span>Voz</span><select value={neuralVoice} onChange={(event) => setNeuralVoice(event.target.value)}><option value="pf_dora">Dora · feminina</option><option value="pm_alex">Alex · masculina</option><option value="pm_santa">Santa · masculina</option></select></label>
          {neuralStatus === 'idle' ? <button className="primary-button" onClick={loadNeuralModel}><AudioLines size={16} /> Carregar modelo</button> : neuralStatus === 'loading' ? <button className="primary-button" disabled><LoaderCircle className="spin" size={16} /> Carregando Kokoro…</button> : <button className="primary-button" onClick={generateNeuralAudio} disabled={!ttsText.trim() || neuralStatus === 'generating'}>{neuralStatus === 'generating' ? <><LoaderCircle className="spin" size={16} /> Gerando áudio…</> : <><Volume2 size={16} /> Gerar narração</>}</button>}
        </div>
        <div className="voice-neural-status">
          {neuralStatus === 'idle' && 'Primeiro uso: baixa o modelo de aproximadamente 295 MB. Depois, a síntese acontece localmente.'}
          {neuralStatus === 'loading' && <>{downloadStage || 'Preparando o modelo…'} {downloadProgress > 0 && <strong>{downloadProgress}%</strong>}<div className="voice-model-progress"><span style={{ width: `${downloadProgress}%` }} /></div><small>O download pode levar alguns minutos. Depois, o modelo fica salvo neste navegador.</small></>}
          {neuralStatus === 'ready' && `Modelo pronto · execução ${runtimeMode === 'GPU' ? 'acelerada por GPU' : 'em CPU (pode ser mais lenta)'} · áudio em WAV 24 kHz.`}
          {neuralStatus === 'generating' && 'Sintetizando sua narração. Textos longos podem levar mais tempo.'}
        </div>
        {neuralAudioUrl && <div className="voice-audio-result"><audio controls src={neuralAudioUrl} /><a className="voice-download-link" href={neuralAudioUrl} download={neuralAudioName}><Download size={15} /> Baixar WAV</a></div>}
        <div className="voice-feature-note">Modelo Kokoro-82M · licença Apache 2.0 · 3 vozes pt-BR. A primeira carga exige internet e cerca de 295 MB; a geração é feita no aparelho e não consome a cota do Workers AI. A velocidade depende do hardware e do suporte a WebGPU.</div>
      </div>

      {!accessKey ? (
        <div className="studio-connect-card"><KeyRound size={22} /><h2>Conecte seu espaço privado</h2><p>Use a mesma chave privada configurada no segredo HUB_ACCESS_KEY do Worker para ativar a transcrição.</p><input type="password" value={draftKey} onChange={(event) => setDraftKey(event.target.value)} placeholder="Chave de acesso do hub" /><button className="primary-button" onClick={connectKey}>Conectar <ShieldCheck size={15} /></button></div>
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
        <div className="studio-panel-kicker"><AudioLines size={15} /> FALLBACK · BROWSER SPEECH</div>
        <h2>Vozes instaladas no dispositivo.</h2>
        <p>Alternativa rápida quando você não quiser carregar o modelo neural.</p>
        <div className="voice-tts-controls">
          <select value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)} disabled={!voices.length}>
            <option value="">Voz automática (português)</option>
            {voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
          </select>
          <button className="primary-button" onClick={speakText} disabled={!speechSupported || !ttsText.trim() || speaking}>Ouvir texto</button>
          <button className="voice-stop-button" onClick={stopSpeaking} disabled={!speaking}>Parar</button>
        </div>
        {!speechSupported && <div className="voice-feature-note">Este navegador não oferece síntese de voz local.</div>}
        {speechSupported && voices.length === 0 && <div className="voice-feature-note">Nenhuma voz foi encontrada neste dispositivo.</div>}
      </div>

      {error && <div className="studio-error" role="alert">{error}</div>}
      {accessKey && <button className="studio-disconnect" onClick={() => { sessionStorage.removeItem('mental-hub-access-key'); setAccessKey(''); setDraftKey(''); setTranscript('') }}>Desconectar chave desta sessão</button>}
      <div className="voice-feature-note">A síntese Kokoro é local. A transcrição Whisper usa processamento em nuvem por meio do Cloudflare Workers AI.</div>
    </section>
  )
}
