import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Activity, ArrowUpRight, AudioLines, Blocks, Check,
  ChevronDown, CircleHelp, Cpu, ExternalLink, Film, Github, Image,
  LayoutDashboard, Menu, MessageSquare, MoreHorizontal, Search, Settings2,
  ShieldCheck, Sparkles, Workflow, X, Zap, Code2,
} from 'lucide-react'

import ChatView from './components/ChatView'
import CodingLab from './components/CodingLab'
import VideoStudio from './components/VideoStudio'
import AutomationStudio from './components/AutomationStudio'
import ImageStudio from './components/ImageStudio'
import VoiceStudio from './components/VoiceStudio'
import LibraryView from './components/LibraryView'

type ModuleStatus = 'Disponível em breve' | 'Em configuração' | 'Em planejamento' | 'Pesquisa'
type HubModule = {
  id: string
  name: string
  category: string
  description: string
  icon: LucideIcon
  status: ModuleStatus
  accent: string
  detail: string
}

const modules: HubModule[] = [
  { id: 'chat', name: 'AI Chat', category: 'Conversação', description: 'Converse com modelos de IA e compare respostas em um só lugar.', icon: MessageSquare, status: 'Em configuração', accent: 'violet', detail: 'Interface e endpoint protegidos implementados com Cloudflare Workers AI. A ativação depende da publicação do Worker.' },
  { id: 'coding', name: 'Coding Lab', category: 'Desenvolvimento', description: 'Gere, explique e revise código com um assistente de programação.', icon: Code2, status: 'Em configuração', accent: 'blue', detail: 'Assistente especializado integrado ao GLM-4.7-Flash. Não executa código nem altera repositórios.' },
  { id: 'voice', name: 'Voice Studio', category: 'Áudio', description: 'Gere narrações neurais em português e transcreva gravações.', icon: AudioLines, status: 'Em configuração', accent: 'orange', detail: 'Geração neural com Kokoro-82M em português brasileiro, com download WAV e processamento local; transcrição com Whisper via Workers AI.' },
  { id: 'image', name: 'Image Studio', category: 'Imagem', description: 'Gere imagens a partir de descrições com o modelo FLUX.1 Schnell.', icon: Image, status: 'Em configuração', accent: 'pink', detail: 'Geração de imagens implementada com FLUX.1 Schnell em 4 etapas via Workers AI. A ativação depende da publicação do Worker.' },
  { id: 'video', name: 'Video Studio', category: 'Vídeo', description: 'Crie roteiros, storyboards e prompts para geração de vídeo.', icon: Film, status: 'Pesquisa', accent: 'cyan', detail: 'Pré-produção e prompts implementados. O hub não renderiza vídeos: ainda não há uma opção de GPU hospedada, persistente e gratuita adequada.' },
  { id: 'automation', name: 'Automations', category: 'Produtividade', description: 'Desenhe fluxos e exporte workflows JSON para n8n.', icon: Workflow, status: 'Em configuração', accent: 'green', detail: 'Construtor de workflows n8n implementado com exportação JSON. A execução exige uma instância n8n e credenciais configuradas por você.' },
]

const navItems = [
  { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare },
  { id: 'library', label: 'Biblioteca', icon: Blocks },
  { id: 'all', label: 'Todas as ferramentas', icon: Blocks },
]

function App() {
  const [activeNav, setActiveNav] = useState('overview')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<HubModule | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const filtered = useMemo(() => modules.filter((item) =>
    [item.name, item.category, item.description].join(' ').toLowerCase().includes(query.toLowerCase()),
  ), [query])


  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={19} /></div>
          <div className="brand-copy"><strong>MENTALIST</strong><span>AI ECOSYSTEM</span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={18} /></button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-avatar">M</div>
          <div className="workspace-copy"><strong>Personal workspace</strong><span>Private environment</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${activeNav === item.id ? 'active' : ''}`} onClick={() => { setActiveNav(item.id); setMobileOpen(false) }}>
              <Icon size={17} /><span>{item.label}</span>{item.id === 'all' && <span className="nav-count">06</span>}
            </button>
          })}
        </nav>

        <div className="nav-label tools-label">YOUR TOOLKIT</div>
        <nav className="main-nav module-nav">
          {modules.map((item) => {
            const Icon = item.icon
            return <button key={item.id} className="nav-item" onClick={() => { if (['chat', 'voice', 'image', 'coding', 'video', 'automation'].includes(item.id)) setActiveNav(item.id); else setSelected(item); setMobileOpen(false) }}>
              <Icon size={17} /><span>{item.name}</span><span className="nav-dot" />
            </button>
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Private by design</strong><span>Your personal AI space</span></div></div>
          <button className="nav-item settings-link" onClick={() => setShowSettings(true)}><Settings2 size={17} /><span>Configurações</span></button>
          <div className="profile-row"><div className="profile-avatar">M</div><div className="profile-copy"><strong>Mentalist Studios</strong><span>Personal edition</span></div><MoreHorizontal size={18} className="muted-icon" /></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Fechar navegação" />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav === 'overview' ? 'Visão geral' : activeNav === 'chat' ? 'AI Chat' : activeNav === 'library' ? 'Biblioteca' : activeNav === 'voice' ? 'Voice Studio' : activeNav === 'image' ? 'Image Studio' : activeNav === 'coding' ? 'Coding Lab' : activeNav === 'video' ? 'Video Studio' : activeNav === 'automation' ? 'Automations' : 'Todas as ferramentas'}</strong></div>
          <div className="topbar-actions">
            <div className="system-status"><span className="status-pulse" /> Integrações pendentes</div>
            <button className="icon-button help-button" aria-label="Ajuda"><CircleHelp size={18} /></button>
            <button className="avatar-small" aria-label="Perfil">M</button>
          </div>
        </header>

        <div className="content-wrap">
          {activeNav === 'library' ? <LibraryView /> : activeNav === 'chat' ? <ChatView /> : activeNav === 'voice' ? <VoiceStudio /> : activeNav === 'image' ? <ImageStudio /> : activeNav === 'coding' ? <CodingLab /> : activeNav === 'video' ? <VideoStudio /> : activeNav === 'automation' ? <AutomationStudio /> : <>
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> PERSONAL AI ECOSYSTEM</div>
              <h1>Your intelligence,<br /><span>without boundaries.</span></h1>
              <p className="welcome-description">Um espaço único para explorar, acessar e organizar ferramentas de inteligência artificial.</p>
            </div>
            <div className="welcome-orb" aria-hidden="true"><div className="orb-ring ring-one" /><div className="orb-ring ring-two" /><div className="orb-core"><Sparkles size={34} /></div><span className="orb-particle particle-one" /><span className="orb-particle particle-two" /><span className="orb-particle particle-three" /></div>
          </section>

          <section className="metrics-grid">
            <div className="metric-card"><div className="metric-top"><span>Ferramentas no hub</span><Blocks size={17} /></div><div className="metric-value">06</div><div className="metric-foot"><span className="metric-neutral"><ArrowUpRight size={13} /> Catálogo inicial</span><span>módulos</span></div></div>
            <div className="metric-card"><div className="metric-top"><span>Integrações ativas</span><Zap size={17} /></div><div className="metric-value">00</div><div className="metric-foot"><span className="metric-neutral">Preparando conexões</span><span>provedores</span></div></div>
            <div className="metric-card"><div className="metric-top"><span>Ambiente</span><ShieldCheck size={17} /></div><div className="metric-value metric-text">Private</div><div className="metric-foot"><span className="metric-good"><Check size={13} /> Privado por padrão</span><span>workspace</span></div></div>
          </section>

          <section className="section-heading">
            <div><div className="section-kicker">EXPLORE YOUR TOOLKIT</div><h2>{activeNav === 'overview' ? 'Your AI workspace' : 'Todas as ferramentas'}</h2><p>Seu arsenal de IA, organizado em um só lugar.</p></div>
            <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar ferramentas..." /><kbd>⌘ K</kbd></label>
          </section>

          <section className="module-grid">
            {filtered.map((item) => {
              const Icon = item.icon
              return <button className="module-card" key={item.id} onClick={() => { if (['chat', 'voice', 'image', 'coding', 'video', 'automation'].includes(item.id)) setActiveNav(item.id); else setSelected(item) }}>
                <div className="module-card-top"><div className={`module-icon ${item.accent}`}><Icon size={20} /></div><span className={`module-status ${item.status === 'Disponível em breve' ? 'soon' : ''}`}>{item.status}</span></div>
                <div className="module-title-row"><h3>{item.name}</h3><ArrowUpRight size={17} className="card-arrow" /></div>
                <p>{item.description}</p>
                <div className="module-card-footer"><span>{item.category}</span><span className="card-open">Explorar <ArrowUpRight size={13} /></span></div>
              </button>
            })}
            {filtered.length === 0 && <div className="empty-state"><Search size={22} /><strong>Nenhuma ferramenta encontrada</strong><span>Tente buscar por outro termo.</span></div>}
          </section>

          <section className="bottom-grid">
            <div className="feature-panel"><div className="feature-icon"><Cpu size={19} /></div><div className="feature-copy"><span className="section-kicker">BUILT FOR YOUR WORKFLOW</span><h3>One hub. Endless possibilities.</h3><p>Uma base modular para reunir as melhores ferramentas abertas, sem depender de um ecossistema fechado.</p></div><div className="feature-decoration"><div /><div /><div /></div></div>
            <div className="status-panel"><div className="status-panel-title"><Activity size={16} /> Project status <span className="live-pill">LIVE</span></div><div className="status-line"><span>Plataforma base</span><strong className="status-complete">Iniciada</strong></div><div className="status-line"><span>Integrações IA</span><strong>Em preparação</strong></div><div className="status-line"><span>Próximo marco</span><strong>AI Chat</strong></div></div>
          </section>

          </>}
          <footer className="footer"><span>© 2026 MENTALIST STUDIOS</span><span>CRAFTED FOR INTELLIGENCE <Sparkles size={12} /></span><a href="https://github.com/mentaliststudios/mentalist-ai-hub" target="_blank" rel="noreferrer"><Github size={13} /> Repository <ExternalLink size={11} /></a></footer>
        </div>
      </main>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="module-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setSelected(null)} aria-label="Fechar"><X size={18} /></button><div className={`module-icon modal-module-icon ${selected.accent}`}><selected.icon size={23} /></div><span className="section-kicker">{selected.category}</span><h2>{selected.name}</h2><p>{selected.description}</p><div className="modal-detail">{selected.detail}</div><div className="modal-status"><span>Status</span><strong>{selected.status}</strong></div><button className="primary-button" onClick={() => setSelected(null)}>Entendi <Check size={15} /></button></section></div>}

      {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><section className="module-modal settings-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setShowSettings(false)} aria-label="Fechar"><X size={18} /></button><div className="module-icon blue"><Settings2 size={22} /></div><span className="section-kicker">WORKSPACE</span><h2>Configurações</h2><p>Preferências e informações do ambiente pessoal.</p><div className="settings-row"><span>Modo de uso</span><strong>Personal / Private</strong></div><div className="settings-row"><span>Prioridade</span><strong>Gratuito e open-source</strong></div><div className="settings-row"><span>Credenciais</span><strong>Nenhuma configurada</strong></div><button className="primary-button" onClick={() => setShowSettings(false)}>Fechar <Check size={15} /></button></section></div>}
    </div>
  )
}

export default App