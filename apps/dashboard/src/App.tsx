import { useEffect, useState } from 'react';
import {
  Activity, Bot, Boxes, Cpu, GitBranch, LayoutDashboard, Menu, Radio, Settings2,
  ShieldCheck, Sparkles, Workflow, X,
} from 'lucide-react';
import { api, apiBaseUrl, isDemoMode, type Device, type Plugin, type SystemStatus } from './lib/api';

type Page = 'Overview' | 'AI Agents' | 'Robotics' | 'Plugins' | 'Workflows' | 'System Monitoring' | 'Settings';
const nav: { label: Page; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'AI Agents', icon: Bot },
  { label: 'Robotics', icon: Cpu }, { label: 'Plugins', icon: Boxes }, { label: 'Workflows', icon: Workflow },
];

export default function App() {
  const [page, setPage] = useState<Page>('Overview');
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [error, setError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    Promise.all([api.status(), api.plugins(), api.devices()])
      .then(([service, loadedPlugins, hardware]) => { setStatus(service); setPlugins(loadedPlugins); setDevices(hardware); })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'API unavailable'));
  }, []);

  async function runAgent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setRunning(true); setResult(''); setError('');
    try { const response = await api.runAgent(prompt); setResult(response.output); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Agent run failed'); }
    finally { setRunning(false); }
  }

  const selectPage = (next: Page) => { setPage(next); setMobileOpen(false); };
  return <div className="shell">
    {mobileOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><GitBranch size={19} /></div><div><strong>OpenForge</strong><span>DEVELOPER CONSOLE</span></div><button className="icon-button close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
      <div className="workspace"><div className="workspace-avatar">OF</div><div><b>{isDemoMode ? 'Pages preview' : 'Local workspace'}</b><span>{isDemoMode ? 'Static mock environment' : 'Self-hosted instance'}</span></div><span className="chevron">⌄</span></div>
      <p className="nav-caption">PLATFORM</p>
      <nav>{nav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => selectPage(label)}><Icon size={17} /><span>{label}</span>{label === 'AI Agents' && <small>01</small>}</button>)}</nav>
      <p className="nav-caption lower-caption">OPERATIONS</p>
      <nav>{([{ label: 'System Monitoring' as Page, icon: Activity }, { label: 'Settings' as Page, icon: Settings2 }]).map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => selectPage(label)}><Icon size={17} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="online-dot" /><span>{isDemoMode ? 'static preview' : `API ${status?.status === 'operational' ? 'connected' : 'connection pending'}`}</span><span className="version">v{status?.version ?? '0.1.0'}</span></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="breadcrumbs">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><span className="env-badge"><span /> {isDemoMode ? 'MOCK PREVIEW' : 'DEVELOPMENT'}</span><div className="avatar">M</div></div></header>
      <div className="content">
        <div className="page-heading"><div><p className="eyebrow">OPENFORGE PLATFORM <span>•</span> OVERVIEW</p><h1>{page === 'Overview' ? 'Good morning, builder.' : page}</h1><p className="subtitle">{descriptions[page]}</p></div><div className="heading-actions"><button className="button secondary" onClick={() => window.location.reload()}><Activity size={15} /> Refresh</button><a className="button primary" href={isDemoMode ? 'https://github.com/madhamovv/OpenForge/blob/main/docs/api/README.md' : `${apiBaseUrl}/docs`} target="_blank" rel="noreferrer"><Sparkles size={15} /> API docs</a></div></div>
        {isDemoMode && <div className="notice"><Sparkles size={17} /><div><b>Static GitHub Pages preview</b><p>Demo data only. Run OpenForge with Docker Compose to connect a real API, AI provider, plugins, and hardware.</p></div></div>}
        {error && <div className="notice error"><Radio size={17} /><div><b>API connection issue</b><p>{error}. Start the API with <code>docker compose up --build</code>.</p></div></div>}
        {page === 'Overview' && <Overview status={status} plugins={plugins} devices={devices} onNavigate={selectPage} />}
        {page === 'AI Agents' && <Agents prompt={prompt} setPrompt={setPrompt} result={result} running={running} onSubmit={runAgent} status={status} />}
        {page === 'Robotics' && <Robotics devices={devices} />}
        {page === 'Plugins' && <Plugins plugins={plugins} />}
        {page === 'Workflows' && <Planned title="Workflow automation is on the roadmap" text="The automation package boundary is ready. Scheduling, execution history, and a visual workflow editor are planned after the MVP." />}
        {page === 'System Monitoring' && <Monitoring status={status} devices={devices} plugins={plugins} />}
        {page === 'Settings' && <Settings status={status} />}
        <footer><span>OpenForge <b>·</b> Open-source AI & robotics infrastructure</span><a href="https://github.com/madhamovv/OpenForge" target="_blank" rel="noreferrer">GitHub repository ↗</a></footer>
      </div>
    </main>
  </div>;
}

const descriptions: Record<Page, string> = {
  Overview: 'Your AI, robotics, and automation workspace at a glance.',
  'AI Agents': 'Run a single-turn agent against the configured provider.', Robotics: 'Inspect connected hardware adapters and local mock devices.',
  Plugins: 'Review plugins installed in this Python environment.', Workflows: 'Compose and monitor automation workflows.',
  'System Monitoring': 'Check the health of the OpenForge API and adapters.', Settings: 'Runtime configuration is supplied through environment variables.',
};

function Overview({ status, plugins, devices, onNavigate }: { status: SystemStatus | null; plugins: Plugin[]; devices: Device[]; onNavigate: (page: Page) => void }) {
  return <>
    <div className="stats-grid">
      <Stat label="API STATUS" value={isDemoMode ? 'Preview ready' : status?.status === 'operational' ? 'Operational' : 'Waiting'} detail={isDemoMode ? 'Static mock mode' : 'Versioned REST API'} icon={Activity} good={isDemoMode || status?.status === 'operational'} />
      <Stat label="AI PROVIDER" value={status?.ai_provider ?? '—'} detail="Model-independent adapter" icon={Sparkles} />
      <Stat label="ROBOTICS DEVICES" value={String(devices.length).padStart(2, '0')} detail="Mock hardware adapter" icon={Cpu} />
      <Stat label="PLUGINS LOADED" value={String(plugins.length).padStart(2, '0')} detail="Python entry points" icon={Boxes} />
    </div>
    <div className="section-title"><div><h2>Workspace</h2><p>Explore the active services in this environment.</p></div><span className="live-pill"><i /> LIVE STATUS</span></div>
    <div className="service-grid">
      <ServiceCard icon={Bot} tone="purple" title="AI Agents" description="Run an agent using the configured AI provider." metric={status?.ai_provider === 'mock' ? 'MOCK PROVIDER' : `${status?.ai_provider ?? 'PROVIDER'} ADAPTER`} onClick={() => onNavigate('AI Agents')} />
      <ServiceCard icon={Cpu} tone="blue" title="Robotics" description="Hardware abstraction with safe local mock devices." metric={`${devices.length} DEVICE AVAILABLE`} onClick={() => onNavigate('Robotics')} />
      <ServiceCard icon={Boxes} tone="orange" title="Plugin registry" description="Discover installed OpenForge Python plugins." metric={`${plugins.length} PLUGINS DISCOVERED`} onClick={() => onNavigate('Plugins')} />
    </div>
    <div className="bottom-grid"><div className="panel"><div className="panel-head"><div><h3>Quick start</h3><p>Get a local OpenForge instance running.</p></div><span className="terminal-icon">⌘</span></div><div className="command"><span>$</span> docker compose up --build <button onClick={() => navigator.clipboard?.writeText('docker compose up --build')} aria-label="Copy command">Copy</button></div><div className="quick-links"><button onClick={() => onNavigate('AI Agents')}><Bot size={15} /> Run your first agent <span>→</span></button><button onClick={() => onNavigate('Plugins')}><Boxes size={15} /> Build a plugin <span>→</span></button></div></div>
      <div className="panel health-panel"><div className="panel-head"><div><h3>System health</h3><p>Runtime adapter status</p></div><ShieldCheck size={19} className="health-icon" /></div><HealthRow label="REST API" value={status?.status ?? 'pending'} active={status?.status === 'operational'} /><HealthRow label="AI adapter" value={status?.ai_provider ?? 'pending'} active={!!status} /><HealthRow label="Hardware layer" value="mock ready" active /><div className="health-foot">Database and queue adapters are planned; they are not used by the MVP.</div></div></div>
  </>;
}

function Stat({ label, value, detail, icon: Icon, good }: { label: string; value: string; detail: string; icon: typeof Activity; good?: boolean }) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={17} /></div><div className={`stat-value ${good ? 'value-good' : ''}`}>{value}</div><div className="stat-detail">{detail}</div></div>; }
function ServiceCard({ icon: Icon, tone, title, description, metric, onClick }: { icon: typeof Bot; tone: string; title: string; description: string; metric: string; onClick: () => void }) { return <button className="service-card" onClick={onClick}><div className={`service-icon ${tone}`}><Icon size={19} /></div><span className="service-arrow">↗</span><h3>{title}</h3><p>{description}</p><span className="service-metric">{metric}</span></button>; }
function HealthRow({ label, value, active }: { label: string; value: string; active: boolean }) { return <div className="health-row"><span><i className={active ? 'health-dot' : ''} />{label}</span><b className={active ? 'health-good' : ''}>{value}</b></div>; }
function Agents({ prompt, setPrompt, result, running, onSubmit, status }: { prompt: string; setPrompt: (value: string) => void; result: string; running: boolean; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; status: SystemStatus | null }) { return <div className="two-col"><section className="panel form-panel"><div className="panel-head"><div><h3>Run an agent</h3><p>One prompt, one model response. No tools execute automatically.</p></div><span className="live-pill">{status?.ai_provider ?? '—'}</span></div><form onSubmit={onSubmit}><label htmlFor="agent-id">Agent ID</label><input id="agent-id" value="default" disabled /><label htmlFor="prompt">Prompt</label><textarea id="prompt" value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask your agent to summarize, plan, or explain…" required maxLength={16000} rows={6} /><button className="button primary submit-button" disabled={running || !prompt.trim()}><Sparkles size={15} />{running ? 'Running…' : 'Run agent'}</button></form></section><section className="panel output-panel"><div className="panel-head"><div><h3>Latest output</h3><p>Responses appear here after a run.</p></div><span className="output-mark">↳</span></div>{result ? <pre>{result}</pre> : <div className="empty-output"><Bot size={22} /><span>Waiting for an agent run</span></div>}<p className="panel-note">The default provider is deterministic mock mode. Configure a provider in your environment to use a real model.</p></section></div>; }
function Robotics({ devices }: { devices: Device[] }) { return <section className="panel table-panel"><div className="panel-head"><div><h3>Hardware devices</h3><p>Devices registered by the active hardware adapter.</p></div><span className="live-pill"><i /> {devices.length} DEVICE{devices.length === 1 ? '' : 'S'}</span></div>{devices.length ? <div className="table-wrap"><table><thead><tr><th>DEVICE ID</th><th>ADAPTER</th><th>CONNECTION</th><th>CAPABILITIES</th></tr></thead><tbody>{devices.map(device => <tr key={device.device_id}><td><span className="device-symbol"><Cpu size={15} /></span>{device.device_id}</td><td><span className="tag">{device.kind}</span></td><td><span className={`connection ${device.connected === 'true' ? 'connected' : ''}`}><i />{device.connected === 'true' ? 'Connected' : 'Disconnected'}</span></td><td>Read / write channels</td></tr>)}</tbody></table></div> : <Empty title="No devices found" text="Connect a compatible hardware adapter to discover devices." /> }<p className="panel-note">ROS 2 and serial device drivers are not included in the MVP. Hardware actions are not exposed through the REST API yet.</p></section>; }
function Plugins({ plugins }: { plugins: Plugin[] }) { return <section className="panel table-panel"><div className="panel-head"><div><h3>Installed plugins</h3><p>Loaded from Python entry point group <code>openforge.plugins</code>.</p></div><span className="live-pill">{plugins.length} DISCOVERED</span></div>{plugins.length ? <div className="table-wrap"><table><thead><tr><th>NAME</th><th>IMPLEMENTATION</th><th>STATUS</th></tr></thead><tbody>{plugins.map(plugin => <tr key={plugin.name}><td><span className="plugin-glyph"><Boxes size={15} /></span>{plugin.name}</td><td><code>{plugin.type}</code></td><td><span className="connection connected"><i />Loaded</span></td></tr>)}</tbody></table></div> : <Empty title="No plugins installed" text="Add a Python distribution that declares an openforge.plugins entry point." />}<div className="code-example"><b>pyproject.toml</b><pre>{`[project.entry-points."openforge.plugins"]\nmy-plugin = "my_package.plugin:Plugin"`}</pre></div><p className="panel-note">Loading an entry point executes trusted Python code inside the API process. Plugins are not sandboxed.</p></section>; }
function Empty({ title, text }: { title: string; text: string }) { return <div className="empty-state"><Boxes size={20} /><b>{title}</b><span>{text}</span></div>; }
function Planned({ title, text }: { title: string; text: string }) { return <section className="panel planned"><div className="planned-icon"><Workflow size={21} /></div><span className="tag">PLANNED</span><h3>{title}</h3><p>{text}</p></section>; }
function Monitoring({ status, devices, plugins }: { status: SystemStatus | null; devices: Device[]; plugins: Plugin[] }) { return <><div className="notice"><Activity size={17} /><div><b>Monitoring scope</b><p>The MVP reports API liveness and adapter configuration. CPU, memory, database, and queue metrics are not wired yet.</p></div></div><div className="stats-grid"><Stat label="API" value={status?.status ?? 'Unavailable'} detail="GET /health" icon={Activity} good={status?.status === 'operational'} /><Stat label="AI ADAPTER" value={status?.ai_provider ?? '—'} detail="Configured provider" icon={Sparkles} /><Stat label="MOCK DEVICES" value={String(devices.length)} detail="Hardware abstraction" icon={Cpu} /><Stat label="PLUGINS" value={String(plugins.length)} detail="Entry point discovery" icon={Boxes} /></div></>; }
function Settings({ status }: { status: SystemStatus | null }) { return <div className="two-col"><section className="panel"><div className="panel-head"><div><h3>Runtime configuration</h3><p>{isDemoMode ? 'Static preview configuration' : 'Settings are read by the API from its environment.'}</p></div><Settings2 size={18} /></div><div className="settings-list"><HealthRow label="AI provider" value={status?.ai_provider ?? 'mock'} active /><HealthRow label="API base URL" value={isDemoMode ? 'Not connected in static preview' : apiBaseUrl} active={!isDemoMode} /><HealthRow label="CORS origin" value={window.location.origin} active /></div><div className="code-example"><b>Optional provider setup</b><pre>{`OPENFORGE_AI_PROVIDER=openai\nOPENFORGE_AI_API_KEY=your-key\nOPENFORGE_AI_MODEL=gpt-4o-mini`}</pre></div></section><section className="panel"><div className="panel-head"><div><h3>Security</h3><p>Current development deployment posture.</p></div><ShieldCheck size={18} /></div><p className="security-copy">{isDemoMode ? 'This static preview does not contact an API or store credentials.' : 'The API has no user authentication in this MVP. Keep it on a trusted local network. Provider credentials should be supplied through environment variables or a local untracked .env file.'}</p><span className="tag warning-tag">DEVELOPMENT ONLY</span></section></div>; }
