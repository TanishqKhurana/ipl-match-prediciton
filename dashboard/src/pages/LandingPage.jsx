import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

/* ── Animated counter ─────────────────────── */
function useCounter(end, duration) {
  var _s = useState(0); var count = _s[0]; var setCount = _s[1]
  useEffect(function() {
    var startTime = null
    function step(timestamp) {
      if (!startTime) startTime = timestamp
      var progress = Math.min((timestamp - startTime) / duration, 1)
      var eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * end))
      if (progress < 1) requestAnimationFrame(step)
    }
    var timer = setTimeout(function() { requestAnimationFrame(step) }, 600)
    return function() { clearTimeout(timer) }
  }, [end, duration])
  return count
}

function StatCounter({ value, suffix, label }) {
  var count = useCounter(value, 2200)
  return (
    <div className="lp-stat">
      <div className="lp-stat-value">{count.toLocaleString()}{suffix || ''}</div>
      <div className="lp-stat-label">{label}</div>
    </div>
  )
}
var MODULE_PREVIEWS = [
  {
    image: '/dilli.jpg',
    title: 'Kiran Gandhi (Owner of Delhi Capitals)',
    desc: 'Koach.ai is the platfrom i use to get the best players in the auction. Shame it does not analyse how to win the IPL :(',
  },
  {
    image: '/sanjiv.png',
    title: 'Dr. Sanjiv Goenka (Owner of Lucknow Super Giants)',
    desc: 'I did not use Koach.ai and bought Rishab Pant for 27 crores. Don\'t make the same mistake as me',
  },
  {
    image: '/images.jpg',
    title: 'Akash Chopra (Champion of Commentary only)',
    desc: 'Cricket ki knowledge chaiye beshumar, to Koach.ai hai iss field ka superstar',
  },
]
var MODULES = [
  {
    to: '/players',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
    title: 'Player Intelligence',
    desc: 'Deep player profiles with career stats, venue analysis, performance prediction, and a natural language query engine that turns questions into charts.',
    highlights: ['NLP Query System', 'GBM Prediction', 'Venue Analysis'],
  },
  {
    to: '/scouting',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    title: 'Scouting Engine',
    desc: 'AI-scored player pool of 2300+ cricketers across 20 global T20 leagues. Filter by role, bowling style, budget, and team strategy.',
    highlights: ['20 League Integration', 'Similarity Engine', 'Scout Scoring'],
  },
  {
    to: '/auction',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    title: 'Auction Intelligence',
    desc: 'Full squad analysis with AI-powered retention recommendations, deep gap analysis, and automated replacement scouting for mega auctions.',
    highlights: ['Retention AI', 'Gap Analysis', 'Replacement Scout'],
  },
]



function DashboardPreview() {
  return (
    <div className="lp-preview-frame">
      <div className="lp-preview-topbar">
        <div className="lp-preview-dots"><span /><span /><span /></div>
        <div className="lp-preview-url">ipl-intel.app/players/V Kohli</div>
      </div>
      <div className="lp-preview-body">
        <div className="lp-preview-profile">
          <div className="lp-preview-avatar" />
          <div className="lp-preview-info">
            <div className="lp-preview-name" />
            <div className="lp-preview-meta" />
          </div>
          <div className="lp-preview-price">
            <div className="lp-preview-price-label" />
            <div className="lp-preview-price-value" />
          </div>
        </div>
        <div className="lp-preview-stats">
          {[1, 2, 3, 4, 5, 6].map(function(i) {
            return (
              <div key={i} className="lp-preview-stat-card">
                <div className="lp-preview-stat-val" style={{ width: (40 + i * 8) + '%' }} />
                <div className="lp-preview-stat-lbl" />
              </div>
            )
          })}
        </div>
        <div className="lp-preview-chart">
          <div className="lp-preview-chart-bars">
            {[65, 40, 85, 55, 70, 90, 45, 75, 60, 80].map(function(h, i) {
              return <div key={i} className="lp-preview-bar" style={{ height: h + '%' }} />
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="lp-page">
      <section className="lp-hero">
        <div className="lp-bg-glow" />
        <div className="lp-hero-content">
          <h1 className="lp-title">
            <span className="lp-title-line">Data Analysis and ML Platform for</span>
            <span className="lp-title-line lp-title-accent">Player Analytics and Scouting</span>
          </h1>
          <p className="lp-subtitle">
            Data-driven decisions for the auction table — player profiling, 
            scouting across 20 global leagues, and AI-powered auction strategy.
          </p>
          <Link to="/players" className="lp-cta">
            Explore
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>

      <section className="lp-stats-section">
        <div className="lp-stats-row">
          <StatCounter value={278205} label="DELIVERIES ANALYZED" />
          <div className="lp-stats-divider" />
          <StatCounter value={2300} suffix="+" label="PLAYERS SCOUTED" />
          <div className="lp-stats-divider" />
          <StatCounter value={19} label="IPL SEASONS" />
          <div className="lp-stats-divider" />
          <StatCounter value={20} label="T20 LEAGUES" />
        </div>
      </section>

      <section className="lp-modules-section">
        <div className="lp-section-header">
          <h2 className="lp-section-title">Three Modules, One Platform</h2>
          <p className="lp-section-sub">Everything your franchise needs from pre-auction research to match-day decisions</p>
        </div>
        <div className="lp-modules-grid">
          {MODULES.map(function(m) {
            return (
              <Link to={m.to} key={m.to} className="lp-module-card">
                <div className="lp-module-icon">{m.icon}</div>
                <h3 className="lp-module-title">{m.title}</h3>
                <p className="lp-module-desc">{m.desc}</p>
                <div className="lp-module-highlights">
                  {m.highlights.map(function(h) {
                    return <span key={h} className="lp-module-tag">{h}</span>
                  })}
                </div>
                <div className="lp-module-link">
                  Explore
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="lp-preview-section">
        <div className="lp-section-header">
          <h2 className="lp-section-title">Turn the Script your way ;)</h2>
          <p className="lp-section-sub">Using our data analysis and Machine Learning capabilities, your franchise can make data-driven decisions and recruit the right players to build a champion team that wins trophies and saves humanity.</p>
        </div>
        <img 
  src="/absolute cinema.jpg" 
  alt="IPL Analytics" 
  style={{ 
    width: '100%', 
    maxWidth: '400px', 
    borderRadius: '12px', 
    marginTop: '-60px',
    marginLeft: '220px',
  }} 
/>
<div className="lp-section-header" style={{ marginTop: '60px' }}>
          <h2 className="lp-section-title">What the experts say?</h2>
          <p className="lp-section-sub">Our platfrom is trusted by owners of renowned IPL clubs and also experts in the cricketing world</p>
        </div>
<div className="lp-modules-grid" style={{ marginTop: '60px' }}>
  {MODULE_PREVIEWS.map(function(m,i) {
    return (
      <div to={m.to} key={m.to} className="lp-module-card">
        <div style={{ width: '100%', height: '180px', background: 'linear-gradient(135deg, #1a2236, #0c1120)', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <img src={m.image} alt={m.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ padding: '20px' }}>
          <h3 className="lp-module-title">{m.title}</h3>
          <p className="lp-module-desc">{m.desc}</p>
        </div>
      </div>
    )
  })}
</div>
      </section>

      <footer className="lp-footer">
        <div className="lp-footer-brand">IPL INTEL</div>
        <div className="lp-footer-text">IPL 2008–2025 · Ball-by-ball analytics · Built with Python, FastAPI & React</div>
      </footer>
    </div>
  )
}
