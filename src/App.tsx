import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BarChart3, Bell, Check, ChevronDown,
  CircleHelp, CreditCard, FileText, LayoutDashboard, LockKeyhole,
  Menu, Plus, Search, Settings, ShieldCheck, Upload, UserRound,
  X, Copy, Sparkles, TrendingUp, WalletCards, Trash2, Download
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'

type Page = 'dashboard' | 'subscriptions' | 'alerts' | 'savings' | 'settings'

const subscriptions = [
  { name: 'Northstar Cloud', short: 'NC', amount: 24, cadence: 'Monthly', annual: 288, last: 'Nov 28, 2026', confidence: 'High', category: 'Software', color: '#8b7cff' },
  { name: 'Lumio Health', short: 'LH', amount: 18.5, cadence: 'Monthly', annual: 222, last: 'Nov 26, 2026', confidence: 'High', category: 'Health', color: '#43d9ad' },
  { name: 'Streamline Plus', short: 'SP', amount: 16.99, cadence: 'Monthly', annual: 203.88, last: 'Nov 24, 2026', confidence: 'High', category: 'Entertainment', color: '#5ea1ff' },
  { name: 'Atlas Storage', short: 'AS', amount: 119, cadence: 'Yearly', annual: 119, last: 'Oct 12, 2026', confidence: 'Medium', category: 'Software', color: '#f5b84b' },
  { name: 'GreenPlate', short: 'GP', amount: 42.75, cadence: 'Monthly', annual: 513, last: 'Nov 21, 2026', confidence: 'Needs review', category: 'Lifestyle', color: '#f16b75' },
]

const trend = [
  { month: 'Jun', spend: 101 }, { month: 'Jul', spend: 108 },
  { month: 'Aug', spend: 104 }, { month: 'Sep', spend: 116 },
  { month: 'Oct', spend: 121 }, { month: 'Nov', spend: 121.24 },
]

function Money({ value }: { value: number }) {
  return <span>{value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
}

function Logo() {
  return (
    <button className="brand" aria-label="Go to dashboard">
      <span className="brand-mark"><span /></span>
      <span>GhostBill</span>
    </button>
  )
}

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selected, setSelected] = useState<typeof subscriptions[number] | null>(null)
  const [composer, setComposer] = useState(false)
  const [copied, setCopied] = useState(false)

  const nav = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subscriptions' as Page, label: 'Subscriptions', icon: CreditCard },
    { id: 'alerts' as Page, label: 'Price alerts', icon: Bell, badge: '2' },
    { id: 'savings' as Page, label: 'Savings', icon: BarChart3 },
  ]

  const title = { dashboard: 'Dashboard', subscriptions: 'Subscriptions', alerts: 'Price alerts', savings: 'Savings', settings: 'Settings & privacy' }[page]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="main-nav" aria-label="Main navigation">
          {nav.map(({ id, label, icon: Icon, badge }) => (
            <button key={id} className={page === id ? 'nav-item active' : 'nav-item'} onClick={() => { setPage(id); setMobileMenu(false) }}>
              <Icon size={18} />
              <span>{label}</span>
              {badge && <span className="nav-badge">{badge}</span>}
            </button>
          ))}
        </nav>
        <button className={page === 'settings' ? 'nav-item settings-link active' : 'nav-item settings-link'} onClick={() => { setPage('settings'); setMobileMenu(false) }}>
          <Settings size={18} /><span>Settings</span>
        </button>
        <div className="privacy-chip"><ShieldCheck size={16} /><span>Privacy mode on</span></div>
      </aside>

      {mobileMenu && <button className="menu-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20} /></button>
            <h1>{title}</h1>
          </div>
          <div className="topbar-actions">
            <button className="upload-button" onClick={() => setUploadOpen(true)}><Plus size={17} /><span>Upload statement</span></button>
            <button className="icon-button" aria-label="Help"><CircleHelp size={19} /></button>
            <button className="avatar" aria-label="Account menu">AM</button>
          </div>
        </header>

        <div className="content">
          {page === 'dashboard' && <Dashboard setPage={setPage} setUploadOpen={setUploadOpen} setSelected={setSelected} setComposer={setComposer} />}
          {page === 'subscriptions' && <Subscriptions setSelected={setSelected} setComposer={setComposer} />}
          {page === 'alerts' && <Alerts setSelected={setSelected} />}
          {page === 'savings' && <Savings />}
          {page === 'settings' && <SettingsPage />}
        </div>
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'bottom-item active' : 'bottom-item'} onClick={() => setPage(id)}>
            <Icon size={19} /><span>{label}</span>
          </button>
        ))}
        <button className={page === 'settings' ? 'bottom-item active' : 'bottom-item'} onClick={() => setPage('settings')}>
          <Settings size={19} /><span>Settings</span>
        </button>
      </nav>

      {uploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onComplete={() => { setUploadOpen(false); setPage('dashboard') }} />}
      {selected && <SubscriptionDetail subscription={selected} onClose={() => setSelected(null)} onCompose={() => { setComposer(true); setSelected(null) }} />}
      {composer && <Composer onClose={() => setComposer(false)} copied={copied} setCopied={setCopied} />}
    </div>
  )
}

function Dashboard({ setPage, setUploadOpen, setSelected, setComposer }: {
  setPage: (p: Page) => void
  setUploadOpen: (v: boolean) => void
  setSelected: (s: typeof subscriptions[number]) => void
  setComposer: (v: boolean) => void
}) {
  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Good afternoon, Alex</p>
          <h2>Here’s where your money is going.</h2>
        </div>
        <button className="secondary-button" onClick={() => setUploadOpen(true)}><Upload size={16} /> Upload statement</button>
      </section>

      <section className="metrics" aria-label="Subscription summary">
        <Metric label="Monthly recurring" value={<Money value={121.24} />} note="Estimated across 5 patterns" accent />
        <Metric label="Annualized spend" value={<Money value={1454.88} />} note="Estimated total" />
        <Metric label="Patterns found" value="5" note="View recurring charges" action={() => setPage('subscriptions')} />
        <Metric label="Possible savings" value={<Money value={513} />} note="Per year · potential" positive />
      </section>

      <section className="dashboard-grid">
        <div className="panel priority-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Needs attention</p><h3>Priority alerts</h3></div>
            <button className="text-button" onClick={() => setPage('alerts')}>View all <ArrowRight size={15} /></button>
          </div>
          <div className="alert-list">
            <button className="alert-row" onClick={() => setPage('alerts')}>
              <span className="alert-icon warning"><TrendingUp size={18} /></span>
              <span className="alert-copy"><strong>Streamline Plus increased</strong><small>$14.99 → $16.99 · +13.3%</small></span>
              <ChevronDown className="chevron" size={17} />
            </button>
            <button className="alert-row" onClick={() => setSelected(subscriptions[4])}>
              <span className="alert-icon danger"><AlertTriangle size={18} /></span>
              <span className="alert-copy"><strong>GreenPlate needs review</strong><small>Irregular charges found</small></span>
              <ChevronDown className="chevron" size={17} />
            </button>
          </div>
        </div>

        <div className="panel chart-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Last 6 months</p><h3>Recurring spend</h3></div>
            <span className="trend-pill"><TrendingUp size={14} /> 19.8%</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <defs><linearGradient id="spend" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b7cff" stopOpacity={0.28}/><stop offset="100%" stopColor="#8b7cff" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid stroke="#293449" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill:'#94a3b8', fontSize:12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill:'#94a3b8', fontSize:12 }} />
                <Tooltip contentStyle={{ background:'#151e30', border:'1px solid #293449', borderRadius:8, color:'#f8fafc' }} formatter={(v) => [`$${v}`, 'Monthly spend']} />
                <Area type="monotone" dataKey="spend" stroke="#8b7cff" strokeWidth={2.5} fill="url(#spend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel subscription-panel">
        <div className="panel-heading">
          <div><p className="eyebrow">Detected patterns</p><h3>Recurring subscriptions</h3></div>
          <button className="text-button" onClick={() => setPage('subscriptions')}>View all <ArrowRight size={15} /></button>
        </div>
        <div className="subscription-table">
          <div className="table-head"><span>Merchant</span><span>Amount</span><span>Cadence</span><span>Last charge</span><span>Confidence</span><span /></div>
          {subscriptions.slice(0, 4).map((item) => (
            <button className="table-row" key={item.name} onClick={() => setSelected(item)}>
              <span className="merchant"><span className="merchant-logo" style={{ background: item.color }}>{item.short}</span><strong>{item.name}</strong></span>
              <span><strong><Money value={item.amount} /></strong><small>/ mo</small></span>
              <span>{item.cadence}</span><span>{item.last}</span>
              <span><Confidence value={item.confidence} /></span>
              <span className="row-arrow"><ArrowRight size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="next-action">
        <span className="next-icon"><Sparkles size={18} /></span>
        <div><strong>One possible saving found</strong><p>A $42.75 charge to GreenPlate has irregular patterns. Review it before taking action.</p></div>
        <button className="secondary-button" onClick={() => setComposer(true)}>Generate draft</button>
      </section>
    </>
  )
}

function Metric({ label, value, note, accent, positive, action }: { label: string; value: React.ReactNode; note: string; accent?: boolean; positive?: boolean; action?: () => void }) {
  return (
    <button className={`metric-card ${accent ? 'accent-card' : ''}`} onClick={action} type="button">
      <span className="metric-label">{label}</span>
      <strong className={positive ? 'positive' : ''}>{value}</strong>
      <small>{note}</small>
    </button>
  )
}

function Confidence({ value }: { value: string }) {
  return <span className={`confidence ${value === 'Needs review' ? 'review' : value === 'Medium' ? 'medium' : ''}`}><span />{value}</span>
}

function Subscriptions({ setSelected, setComposer }: { setSelected: (s: typeof subscriptions[number]) => void; setComposer: (v: boolean) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const filtered = useMemo(() => subscriptions.filter(s => s.name.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || (filter === 'Needs review' ? s.confidence === 'Needs review' : s.confidence === 'High'))), [query, filter])
  return (
    <>
      <section className="page-heading">
        <div><p className="eyebrow">Detected recurring patterns</p><h2>Your subscriptions</h2></div>
        <button className="primary-button" onClick={() => setComposer(true)}><Sparkles size={16} /> Create cancellation draft</button>
      </section>
      <section className="panel list-panel">
        <div className="list-toolbar">
          <label className="search-field"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search merchants" /></label>
          <div className="filter-tabs" aria-label="Filter subscriptions">
            {['All', 'High confidence', 'Needs review'].map(v => <button key={v} className={filter === v ? 'active' : ''} onClick={() => setFilter(v)}>{v}</button>)}
          </div>
        </div>
        <div className="subscription-cards">
          {filtered.map(item => (
            <button className="subscription-card" key={item.name} onClick={() => setSelected(item)}>
              <span className="merchant"><span className="merchant-logo" style={{ background: item.color }}>{item.short}</span><span><strong>{item.name}</strong><small>{item.category}</small></span></span>
              <span className="card-amount"><strong><Money value={item.amount} /></strong><small>{item.cadence}</small></span>
              <span className="card-annual"><small>Est. annual</small><strong><Money value={item.annual} /></strong></span>
              <span className="card-confidence"><Confidence value={item.confidence} /></span>
              <ChevronDown className="card-chevron" size={18} />
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

function Alerts({ setSelected }: { setSelected: (s: typeof subscriptions[number]) => void }) {
  return (
    <>
      <section className="page-heading"><div><p className="eyebrow">Charge changes</p><h2>Possible price increases</h2></div></section>
      <section className="alert-detail-card">
        <div className="alert-detail-head">
          <span className="merchant-logo" style={{ background:'#5ea1ff' }}>SP</span>
          <div><p>Possible price increase</p><h3>Streamline Plus</h3></div>
          <span className="confidence review"><span />Needs review</span>
        </div>
        <div className="price-comparison">
          <div><small>Previous charge</small><strong>$14.99</strong><span>Sep 24, 2026</span></div>
          <ArrowRight size={20} />
          <div><small>Latest charge</small><strong>$16.99</strong><span>Nov 24, 2026</span></div>
          <div className="price-difference"><small>Difference</small><strong>+$2.00</strong><span>+13.3%</span></div>
        </div>
        <div className="alert-explanation"><AlertTriangle size={18} /><p>This may reflect a plan price change, tax, currency conversion, usage, or transaction noise. It is not confirmed as a merchant increase.</p></div>
        <button className="secondary-button" onClick={() => setSelected(subscriptions[2])}>View subscription details <ArrowRight size={16} /></button>
      </section>
      <section className="panel sparse-alert">
        <span className="alert-icon warning"><AlertTriangle size={18} /></span>
        <div><strong>Recurring charge changed in a single period</strong><p>Northstar Cloud · $24.00 → $27.00 · Aug 2026</p></div>
        <button className="text-button">Mark reviewed</button>
      </section>
    </>
  )
}

function Savings() {
  return (
    <>
      <section className="page-heading"><div><p className="eyebrow">Outcome tracking</p><h2>Savings</h2></div></section>
      <section className="metrics savings-metrics">
        <Metric label="Potential annual savings" value={<Money value={513} />} note="Based on selected patterns" positive />
        <Metric label="Confirmed savings" value={<Money value={0} />} note="No outcomes confirmed" />
        <Metric label="Recurring spend" value={<Money value={121.24} />} note="Per month · estimated" accent />
      </section>
      <section className="panel savings-chart">
        <div className="panel-heading"><div><p className="eyebrow">Recurring spend</p><h3>Monthly trend</h3></div></div>
        <div className="chart-wrap large">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#293449" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill:'#94a3b8', fontSize:12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill:'#94a3b8', fontSize:12 }} />
              <Tooltip contentStyle={{ background:'#151e30', border:'1px solid #293449', borderRadius:8 }} />
              <Area type="monotone" dataKey="spend" stroke="#43d9ad" strokeWidth={2.5} fill="#43d9ad" fillOpacity={0.08} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  )
}

function SettingsPage() {
  return (
    <>
      <section className="page-heading"><div><p className="eyebrow">Account controls</p><h2>Settings & privacy</h2></div></section>
      <div className="settings-grid">
        <section className="panel settings-panel">
          <h3>Preferences</h3>
          <SettingRow label="Currency" value="USD — US Dollar" />
          <SettingRow label="Date format" value="MM/DD/YYYY" />
          <SettingRow label="Email alerts" value="Enabled" />
        </section>
        <section className="panel settings-panel privacy-settings">
          <div className="privacy-title"><span><LockKeyhole size={18} /></span><div><h3>Privacy & data</h3><p>Control the statement data held for your account.</p></div></div>
          <SettingRow label="Uploaded statements" value="3 files" />
          <SettingRow label="Data retention" value="Review in 30 days" />
          <button className="danger-button"><Trash2 size={16} /> Delete uploaded statement</button>
        </section>
      </div>
    </>
  )
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return <button className="setting-row"><span>{label}</span><strong>{value} <ChevronDown size={15} /></strong></button>
}

function UploadModal({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }) {
  const [stage, setStage] = useState<'upload' | 'preview' | 'done'>('upload')
  const [drag, setDrag] = useState(false)
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="modal upload-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="modal-head"><div><p className="eyebrow">Statement upload</p><h2 id="upload-title">{stage === 'upload' ? 'Add a bank statement' : stage === 'preview' ? 'Preview detected columns' : 'Analysis ready'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {stage === 'upload' && (
          <>
            <button className={`dropzone ${drag ? 'dragging' : ''}`} onClick={() => setStage('preview')} onDragEnter={() => setDrag(true)} onDragLeave={() => setDrag(false)}>
              <span className="drop-icon"><Upload size={23} /></span>
              <strong>Drop your CSV here</strong>
              <span>or <b>browse files</b></span>
              <small>CSV only · Up to 10 MB · 25,000 rows</small>
            </button>
            <div className="upload-help">
              <div><FileText size={18} /><span><strong>Need an example?</strong><small>Download a fictional sample CSV</small></span></div>
              <button className="text-button"><Download size={15} /> Sample CSV</button>
            </div>
            <p className="privacy-note"><ShieldCheck size={16} /> Remove sensitive account details when possible. GhostBill uses uploaded transaction data only to identify recurring patterns.</p>
          </>
        )}
        {stage === 'preview' && (
          <>
            <div className="file-ready"><span><FileText size={18} /></span><div><strong>sample_statement.csv</strong><small>12 KB · 36 rows · Ready to preview</small></div><button className="icon-button" onClick={() => setStage('upload')} aria-label="Remove file"><X size={16} /></button></div>
            <div className="preview-table">
              <div className="preview-row preview-head"><span>Date</span><span>Description</span><span>Amount</span></div>
              <div className="preview-row"><span>2026-11-28</span><span>Northstar Cloud</span><span>-$24.00</span></div>
              <div className="preview-row"><span>2026-11-26</span><span>Lumio Health</span><span>-$18.50</span></div>
              <div className="preview-row"><span>2026-11-24</span><span>Streamline Plus</span><span>-$16.99</span></div>
            </div>
            <div className="column-mapping"><label>Date <select defaultValue="Date"><option>Date</option></select></label><label>Merchant <select defaultValue="Description"><option>Description</option></select></label><label>Amount <select defaultValue="Amount"><option>Amount</option></select></label></div>
            <div className="modal-actions"><button className="secondary-button" onClick={() => setStage('upload')}>Back</button><button className="primary-button" onClick={() => setStage('done')}>Analyze statement</button></div>
          </>
        )}
        {stage === 'done' && (
          <div className="upload-success"><span><Check size={24} /></span><h3>Statement analyzed</h3><p>We found 5 recurring patterns in this demo statement.</p><button className="primary-button" onClick={onComplete}>View dashboard <ArrowRight size={16} /></button></div>
        )}
      </section>
    </div>
  )
}

function SubscriptionDetail({ subscription, onClose, onCompose }: { subscription: typeof subscriptions[number]; onClose: () => void; onCompose: () => void }) {
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="modal detail-modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div className="detail-title"><span className="merchant-logo" style={{ background: subscription.color }}>{subscription.short}</span><div><p className="eyebrow">Detected recurring pattern</p><h2>{subscription.name}</h2></div></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="detail-metrics"><div><small>Recurring amount</small><strong><Money value={subscription.amount} /></strong><span>{subscription.cadence}</span></div><div><small>Est. annual cost</small><strong><Money value={subscription.annual} /></strong><span>Estimate</span></div><div><small>Confidence</small><strong>{subscription.confidence}</strong><span>Pattern evidence</span></div></div>
        <div className="pattern-evidence"><Sparkles size={17} /><p><strong>Why we found it</strong><br />Similar amounts charged approximately every month across 4 observed transactions.</p></div>
        <h3 className="detail-section-title">Charge history</h3>
        <div className="history-list"><div><span>Nov 28, 2026</span><strong><Money value={subscription.amount} /></strong></div><div><span>Oct 28, 2026</span><strong><Money value={subscription.amount} /></strong></div><div><span>Sep 28, 2026</span><strong><Money value={subscription.amount} /></strong></div></div>
        <div className="detail-actions"><button className="primary-button" onClick={onCompose}><FileText size={16} /> Generate cancellation email</button><button className="secondary-button">Request refund</button><button className="secondary-button">View steps</button></div>
      </section>
    </div>
  )
}

function Composer({ onClose, copied, setCopied }: { onClose: () => void; copied: boolean; setCopied: (v: boolean) => void }) {
  const [status, setStatus] = useState('Draft Ready')
  const [subject, setSubject] = useState('Cancellation request — Streamline Plus')
  const [body, setBody] = useState('Hello Streamline Plus team,\n\nI am writing to request cancellation of my account, effective as soon as possible. Please confirm the cancellation and let me know whether any final charge or refund eligibility applies.\n\nThank you,\nAlex Morgan')
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="modal composer-modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div><p className="eyebrow">Cancellation workspace</p><h2>Streamline Plus</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="composer-tabs"><button className="active">Cancellation email</button><button>Refund request</button><button>Cancellation steps</button></div>
        <label className="field-label">Subject<input value={subject} onChange={e => setSubject(e.target.value)} /></label>
        <label className="field-label">Message<textarea value={body} onChange={e => setBody(e.target.value)} /></label>
        <div className="draft-status"><span>Status</span><select value={status} onChange={e => setStatus(e.target.value)}><option>Not Started</option><option>Draft Ready</option><option>Sent by User</option><option>Cancellation Confirmed</option></select></div>
        <p className="send-disclaimer"><ShieldCheck size={16} /> This draft has not been sent. Review it, then send it yourself using your email provider.</p>
        <div className="modal-actions"><button className="secondary-button">Regenerate</button><button className="primary-button" onClick={() => { navigator.clipboard?.writeText(`${subject}\n\n${body}`); setCopied(true); setTimeout(() => setCopied(false), 1800) }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy draft'}</button></div>
      </section>
    </div>
  )
}

export default App
