import { useState, useEffect, useCallback } from 'react'

const API = 'http://127.0.0.1:5000'

const TYPE_EMOJI = { Archaeological: '🏺', Cultural: '🏛️', Natural: '🌿', Mixed: '⚡' }
const TYPE_COLORS = {
  Archaeological: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.35)', text: '#fcd34d' },
  Cultural:       { bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.35)', text: '#c4b5fd' },
  Natural:        { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.35)', text: '#6ee7b7' },
  Mixed:          { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.35)', text: '#93c5fd' },
}

/* ── TOAST ── */
function Toast({ toast }) {
  return (
    <div className={`toast ${toast.visible ? 'show' : ''} ${toast.type}`}>
      {toast.message}
    </div>
  )
}

/* ── SITE CARD ── */
function SiteCard({ site, delay }) {
  const tc = TYPE_COLORS[site.type] || TYPE_COLORS.Cultural
  return (
    <article className="site-card" style={{ animationDelay: `${delay}s` }}>
      {site.image_url ? (
        <img
          className="card-image"
          src={site.image_url}
          alt={site.name}
          loading="lazy"
          onError={e => { e.target.outerHTML = `<div class="card-image-placeholder">${TYPE_EMOJI[site.type] || '🌍'}</div>` }}
        />
      ) : (
        <div className="card-image-placeholder">{TYPE_EMOJI[site.type] || '🌍'}</div>
      )}
      <div className="card-body">
        <div className="card-meta">
          <span
            className="badge"
            style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}
          >
            {TYPE_EMOJI[site.type]} {site.type}
          </span>
          {site.at_risk
            ? <span className="badge badge-risk">⚠️ At Risk</span>
            : <span className="badge badge-safe">✅ Protected</span>}
        </div>
        <h3 className="card-title">{site.name}</h3>
        <p className="card-location">📍 {site.location}</p>
        {site.description && <p className="card-description">{site.description}</p>}
        {site.year_listed && <p className="card-year">UNESCO listed: <strong>{site.year_listed}</strong></p>}
      </div>
    </article>
  )
}

/* ── ADD SITE FORM ── */
function AddSiteForm({ onAdd, showToast }) {
  const [form, setForm] = useState({
    name: '', location: '', type: '', description: '', year_listed: '', image_url: '', at_risk: false
  })
  const [submitting, setSubmitting] = useState(false)

  const handleChange = e => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setSubmitting(true)
    const payload = {
      name:        form.name.trim(),
      location:    form.location.trim(),
      type:        form.type,
      description: form.description.trim(),
      at_risk:     form.at_risk,
      image_url:   form.image_url.trim(),
    }
    if (form.year_listed) payload.year_listed = parseInt(form.year_listed)

    try {
      const res = await fetch(`${API}/api/sites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || 'Failed to add site')
      }
      const newSite = await res.json()
      onAdd(newSite)
      showToast(`✅ "${newSite.name}" added to the registry!`, 'success')
      setForm({ name: '', location: '', type: '', description: '', year_listed: '', image_url: '', at_risk: false })
    } catch (err) {
      showToast(`❌ ${err.message}`, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="form-section">
      <h2 className="form-title">📋 Register a Heritage Site</h2>
      <p className="form-subtitle">Submit a new site to the global registry. Fields marked * are required.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="f-name">Site Name *</label>
            <input id="f-name" name="name" className="form-input" type="text"
              placeholder="e.g. Machu Picchu" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-location">Location *</label>
            <input id="f-location" name="location" className="form-input" type="text"
              placeholder="e.g. Cusco Region, Peru" value={form.location} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-type">Type *</label>
            <select id="f-type" name="type" className="form-select" value={form.type} onChange={handleChange} required>
              <option value="">Select type…</option>
              <option value="Archaeological">Archaeological</option>
              <option value="Cultural">Cultural</option>
              <option value="Natural">Natural</option>
              <option value="Mixed">Mixed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-year">Year Listed</label>
            <input id="f-year" name="year_listed" className="form-input" type="number"
              placeholder="e.g. 1978" min="1950" max="2030" value={form.year_listed} onChange={handleChange} />
          </div>
          <div className="form-group full-width">
            <label className="form-label" htmlFor="f-desc">Description</label>
            <textarea id="f-desc" name="description" className="form-textarea"
              placeholder="Brief description of the heritage site…" value={form.description} onChange={handleChange} />
          </div>
          <div className="form-group full-width">
            <label className="form-label" htmlFor="f-image">Image URL</label>
            <input id="f-image" name="image_url" className="form-input" type="url"
              placeholder="https://…" value={form.image_url} onChange={handleChange} />
          </div>
          <div className="form-group full-width">
            <label className="checkbox-wrapper" htmlFor="f-risk">
              <input id="f-risk" name="at_risk" type="checkbox" checked={form.at_risk} onChange={handleChange} />
              <span>⚠️ Mark this site as <strong>At Risk</strong> (endangered by climate, conflict, or neglect)</span>
            </label>
          </div>
        </div>
        <button className="btn-submit" type="submit" disabled={submitting}>
          {submitting ? 'Submitting…' : '🌍 Register Heritage Site'}
        </button>
      </form>
    </section>
  )
}

/* ── MAIN APP ── */
export default function App() {
  const [sites, setSites]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [filter, setFilter]         = useState('all')
  const [apiStatus, setApiStatus]   = useState('connecting')
  const [toast, setToast]           = useState({ visible: false, message: '', type: 'success' })

  const showToast = useCallback((message, type = 'success') => {
    setToast({ visible: true, message, type })
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3500)
  }, [])

  const loadSites = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch(`${API}/api/sites`)
      if (!res.ok) throw new Error('API returned an error')
      const data = await res.json()
      setSites(data.sites)
      setApiStatus('connected')
    } catch {
      setError('Cannot reach the Flask API. Make sure the backend is running.')
      setApiStatus('offline')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadSites() }, [loadSites])

  const handleAdd = useCallback(newSite => {
    setSites(prev => [...prev, newSite])
  }, [])

  const filteredSites = (() => {
    if (filter === 'at_risk') return sites.filter(s => s.at_risk)
    if (filter === 'all') return sites
    return sites.filter(s => s.type === filter)
  })()

  const atRiskCount   = sites.filter(s => s.at_risk).length
  const protectedCount = sites.filter(s => !s.at_risk).length

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'Archaeological', label: '🏺 Archaeological' },
    { key: 'Cultural', label: '🏛️ Cultural' },
    { key: 'Natural', label: '🌿 Natural' },
    { key: 'at_risk', label: '⚠️ At Risk' },
  ]

  return (
    <>
      {/* HEADER */}
      <header className="site-header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">🌍</div>
            <span className="logo-text">Preserve<em>My.World</em></span>
          </div>
          <div className={`api-badge api-${apiStatus}`}>
            {apiStatus === 'connecting' && '⏳ Connecting…'}
            {apiStatus === 'connected'  && '🟢 API Connected'}
            {apiStatus === 'offline'    && '🔴 API Offline'}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-tag">🏛️ World Heritage Registry</div>
        <h1>Protecting Our <em>Shared Legacy</em></h1>
        <p>A global registry of cultural, natural, and archaeological heritage sites — tracking what we must preserve for future generations.</p>
      </section>

      {/* STATS */}
      <div className="stats-bar">
        <div className="stat">
          <div className="stat-number">{sites.length || '—'}</div>
          <div className="stat-label">Total Sites</div>
        </div>
        <div className="stat">
          <div className="stat-number" style={{ color: 'var(--danger)' }}>{sites.length ? atRiskCount : '—'}</div>
          <div className="stat-label">At Risk</div>
        </div>
        <div className="stat">
          <div className="stat-number" style={{ color: 'var(--success)' }}>{sites.length ? protectedCount : '—'}</div>
          <div className="stat-label">Protected</div>
        </div>
      </div>

      <main>
        {/* FILTER TABS */}
        <div className="section-header">
          <h2 className="section-title">Heritage Sites</h2>
          <div className="filter-tabs">
            {tabs.map(tab => (
              <button
                key={tab.key}
                className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
                onClick={() => setFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* GRID */}
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
            <p>Loading heritage sites…</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⚠️</p>
            <p><strong>{error}</strong></p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
              Run: <code>python app.py</code> → <code>http://127.0.0.1:5000</code>
            </p>
            <button className="btn-submit" style={{ marginTop: '1rem', width: 'auto', padding: '0.6rem 1.5rem' }} onClick={loadSites}>
              Retry
            </button>
          </div>
        ) : filteredSites.length === 0 ? (
          <div className="error-state">No sites match this filter.</div>
        ) : (
          <div className="sites-grid">
            {filteredSites.map((site, i) => (
              <SiteCard key={site.id} site={site} delay={i * 0.07} />
            ))}
          </div>
        )}

        {/* ADD FORM */}
        <AddSiteForm onAdd={handleAdd} showToast={showToast} />
      </main>

      {/* FOOTER */}
      <footer>
        <p>PreserveMy.World © 2024 &nbsp;|&nbsp; React + Vite &nbsp;|&nbsp; Flask API at <code>http://127.0.0.1:5000</code></p>
      </footer>

      <Toast toast={toast} />
    </>
  )
}
