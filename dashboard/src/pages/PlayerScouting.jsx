import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts'

const API = 'http://127.0.0.1:8000'

const PLAYSTYLE_COLORS = {
  'Aggressive': '#ef4444', 'Anchor': '#3b82f6', 'Finisher': '#f59e0b',
  'Impact': '#8b5cf6', 'Utility': '#6b7280',
  'Death Specialist': '#dc2626', 'Restrictive Bowler': '#0ea5e9',
  'Wicket-taker': '#10b981', 'Support Bowler': '#94a3b8',
  'Batting Allrounder': '#f97316', 'Bowling Allrounder': '#14b8a6',
  'Defensive (Run Stopper)': '#0ea5e9', 'Wicket-taker (Strike Bowler)': '#10b981',
  'Powerplay Specialist': '#f97316', 'Middle Over Specialist': '#8b5cf6',
}

var LOADING_STEPS = [
  'Scanning 2300+ player profiles...',
  'Applying scouting filters...',
  'Computing performance scores...',
  'Running team fit analysis...',
  'Ranking candidates...',
]

var PRICE_TIERS = [
  { key: 'all', label: 'All Players', desc: 'No price filter', min: null, max: null },
  { key: 'gems', label: 'Hidden Gems', desc: 'Under ₹4Cr · Uncapped & undervalued', min: null, max: 4, color: '#34d399' },
  { key: 'proven', label: 'Proven Performers', desc: '₹4-10Cr · IPL/league veterans', min: 4, max: 10, color: '#f59e0b' },
  { key: 'stars', label: 'Star Buys', desc: '₹10Cr+ · Elite franchise players', min: 10, max: null, color: '#ef4444' },
]

function ScoreBar({ label, value, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
      <span style={{ color: 'var(--text-muted)', width: '28px', textAlign: 'right', fontFamily: 'DM Mono, monospace', letterSpacing: '0.5px' }}>{label}</span>
      <div style={{ flex: 1, height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: (value || 0) + '%', background: color, borderRadius: '2px' }} />
      </div>
      <span style={{ color: 'var(--text-secondary)', width: '28px', fontWeight: 600, fontFamily: 'Rajdhani, sans-serif', fontSize: '13px' }}>{value || 0}</span>
    </div>
  )
}

function FilterSelect({ label, value, onChange, options, disabled }) {
  return (
    <div style={{ opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <label style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>{label}</label>
      <select value={value} onChange={function(e) { onChange(e.target.value) }} style={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border)',
        borderRadius: '10px', padding: '10px 14px', color: 'var(--text-primary)',
        fontSize: '13px', fontFamily: 'DM Sans, sans-serif', outline: 'none',
        cursor: 'pointer', width: '100%', appearance: 'none',
        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238b8fa8\' stroke-width=\'2\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")',
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
      }}>
        {options.map(function(opt) {
          return <option key={opt.value} value={opt.value}>{opt.label}</option>
        })}
      </select>
    </div>
  )
}

/* ── Smart Loading Animation ──────────────── */
function SmartLoader() {
  var _s = useState(0); var step = _s[0]; var setStep = _s[1]
  useEffect(function() {
    var timer = setInterval(function() {
      setStep(function(prev) { return (prev + 1) % LOADING_STEPS.length })
    }, 500)
    return function() { clearInterval(timer) }
  }, [])
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div className="pp-spinner" style={{ margin: '0 auto 20px' }} />
      <div style={{ fontSize: '14px', color: 'var(--accent-gold)', fontWeight: 600, marginBottom: '8px', fontFamily: 'Rajdhani, sans-serif' }}>
        {LOADING_STEPS[step]}
      </div>
      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginTop: '12px' }}>
        {LOADING_STEPS.map(function(_, i) {
          return <div key={i} style={{
            width: '24px', height: '3px', borderRadius: '2px',
            background: i <= step ? 'var(--accent-gold)' : 'var(--border)',
            transition: 'background 0.3s',
          }} />
        })}
      </div>
    </div>
  )
}

/* ── Dossier Modal (same as before) ───────── */
function DossierModal({ playerName, team, onClose, onViewProfile }) {
  var _s1 = useState(null); var dossier = _s1[0]; var setDossier = _s1[1]
  var _s2 = useState(true); var loading = _s2[0]; var setLoading = _s2[1]

  useEffect(function() {
    setLoading(true)
    var url = API + '/scouting/dossier/' + encodeURIComponent(playerName)
    if (team) url += '?team=' + team
    fetch(url)
      .then(function(r) { return r.json() })
      .then(function(data) { setDossier(data); setLoading(false) })
      .catch(function() { setLoading(false) })
  }, [playerName, team])

  if (loading) {
    return (
      <div className="dossier-overlay" onClick={onClose}>
        <div className="dossier-modal" onClick={function(e) { e.stopPropagation() }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
          <div className="pp-loading" style={{ height: 'auto' }}>
            <div className="pp-spinner" />
            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Loading dossier...</div>
          </div>
        </div>
      </div>
    )
  }
  if (!dossier || dossier.error) {
    return (
      <div className="dossier-overlay" onClick={onClose}>
        <div className="dossier-modal" onClick={function(e) { e.stopPropagation() }}
          style={{ padding: '60px', textAlign: 'center' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '16px' }}>Dossier not available</div>
          <button onClick={onClose} style={{ marginTop: '16px', padding: '8px 20px', background: 'var(--accent-gold)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, color: '#000' }}>Close</button>
        </div>
      </div>
    )
  }

  var p = dossier.profile
  var s = dossier.stats
  var fitColor = !dossier.teamFit ? '#666' : dossier.teamFit.fitScore > 70 ? '#34d399' : dossier.teamFit.fitScore > 50 ? '#f59e0b' : '#f87171'

  return (
    <div className="dossier-overlay" onClick={onClose}>
      <div className="dossier-modal" onClick={function(e) { e.stopPropagation() }}>
        <div className="dossier-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '26px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: '#fff', margin: 0 }}>{p.name}</h2>
              {p.isHiddenGem && <span className="dossier-tag gem">HIDDEN GEM</span>}
              {dossier.phaseTags && dossier.phaseTags.map(function(t) { return <span key={t} className="dossier-tag phase">{t}</span> })}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {p.playerType} · {p.playstyle} · {p.nationality}
              {p.sourceLeague && p.sourceLeague !== 'IPL' ? ' · ' + p.sourceLeague : ''}
              {p.matchesPlayed ? ' · ' + p.matchesPlayed + ' matches' : ''}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {p.status}{p.franchise && p.franchise !== 'Unsold' && p.franchise !== 'International' ? ' · ' + p.franchise : ''}{p.price ? ' · ₹' + p.price + ' Cr' : ''}
            </div>
          </div>
          <button className="dossier-close" onClick={onClose}>✕</button>
        </div>
        <div className="dossier-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div className="dossier-section-label">KEY STATS</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {s.careerAvg > 0 && <div style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '12px', textAlign: 'center', borderTop: '2px solid var(--accent-gold)' }}><div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: 'var(--accent-gold)' }}>{s.careerAvg}</div><div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>AVG</div></div>}
                {s.careerSR > 0 && <div style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '12px', textAlign: 'center', borderTop: '2px solid var(--accent-blue)' }}><div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: 'var(--accent-blue)' }}>{s.careerSR}</div><div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>SR</div></div>}
                {s.bowlWickets > 0 && <div style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '12px', textAlign: 'center', borderTop: '2px solid var(--accent-red)' }}><div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: 'var(--accent-red)' }}>{s.bowlWickets}</div><div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>WKTS</div></div>}
                {s.bowlEconomy > 0 && <div style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '12px', textAlign: 'center', borderTop: '2px solid #f97316' }}><div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: '#f97316' }}>{s.bowlEconomy}</div><div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>ECO</div></div>}
                {s.peakScore > 0 && <div style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '12px', textAlign: 'center', borderTop: '2px solid var(--accent-purple)' }}><div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: 'var(--accent-purple)' }}>{s.peakScore}</div><div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>PEAK</div></div>}
              </div>
              {dossier.phases && dossier.phases.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '1px', fontFamily: 'DM Mono, monospace', marginBottom: '8px' }}>PHASE BREAKDOWN</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {dossier.phases.map(function(ph) {
                      var colors = { Powerplay: 'var(--accent-gold)', Middle: 'var(--accent-blue)', Death: 'var(--accent-red)' }
                      return (
                        <div key={ph.phase} style={{ flex: 1, background: 'var(--bg-card)', borderRadius: '8px', padding: '10px', textAlign: 'center', borderTop: '2px solid ' + (colors[ph.phase] || '#666') }}>
                          <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '4px' }}>{ph.phase.toUpperCase()}</div>
                          <div style={{ fontSize: '18px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: colors[ph.phase] || '#fff' }}>{ph.sr || ph.economy || 0}</div>
                          <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{ph.sr ? 'SR' : 'ECO'}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
            <div>
              <div className="dossier-section-label">PLAYER DNA</div>
              <div style={{ background: 'var(--bg-card)', borderRadius: '12px', padding: '8px' }}>
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={dossier.radar} cx="50%" cy="50%" outerRadius="70%">
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 8, fill: 'var(--text-muted)' }} />
                    <Radar dataKey="value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          {dossier.insights && dossier.insights.length > 0 && (
            <div>
              <div className="dossier-section-label">SCOUTING INSIGHTS</div>
              {dossier.insights.map(function(ins, i) { return <div key={i} className="dossier-insight">{ins}</div> })}
            </div>
          )}
          {dossier.teamFit && (
            <div>
              <div className="dossier-section-label">TEAM FIT — {dossier.teamFit.teamName}</div>
              <div style={{ background: 'var(--bg-card)', borderRadius: '10px', padding: '16px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Fit Score</span>
                  <span style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: fitColor }}>{dossier.teamFit.fitScore}</span>
                </div>
                <div className="dossier-fit-bar"><div className="dossier-fit-fill" style={{ width: dossier.teamFit.fitScore + '%', background: fitColor }} /></div>
                {dossier.teamFit.teamGaps && dossier.teamFit.teamGaps.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '1px', fontFamily: 'DM Mono, monospace', marginBottom: '6px' }}>TEAM GAPS</div>
                    {dossier.teamFit.teamGaps.map(function(gap, i) { return <div key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>· {gap}</div> })}
                  </div>
                )}
              </div>
            </div>
          )}
          {dossier.similarPlayers && dossier.similarPlayers.length > 0 && (
            <div>
              <div className="dossier-section-label">SIMILAR PLAYERS</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {dossier.similarPlayers.map(function(sp, i) {
                  return (
                    <div key={i} className="dossier-similar-card">
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-gold)', width: '40px', fontFamily: 'Rajdhani, sans-serif' }}>{sp.similarity}%</span>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', flex: 1 }}>{sp.name}</span>
                      <span style={{ fontSize: '11px', color: PLAYSTYLE_COLORS[sp.playstyle] || '#6b7280', fontWeight: 600 }}>{sp.playstyle}</span>
                      {sp.careerAvg > 0 && <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Avg: {sp.careerAvg}</span>}
                      <span style={{ fontSize: '10px', color: sp.status === 'Active' ? '#34d399' : '#fb923c', fontWeight: 600 }}>{sp.status}</span>
                      <button className="dossier-view-btn" onClick={function() { onViewProfile(sp.name) }}>VIEW</button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', paddingTop: '8px' }}>
            <button onClick={function() { onViewProfile(p.name) }} style={{ padding: '10px 28px', background: 'var(--accent-gold)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '13px', fontFamily: 'Rajdhani, sans-serif', color: '#000', letterSpacing: '1px' }}>VIEW FULL PROFILE</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════
   MAIN SCOUTING PAGE
   ════════════════════════════════════════════ */

export default function PlayerScouting() {
  var navigate = useNavigate()
  var [filters, setFilters] = useState(null)
  var [teams, setTeams] = useState([])
  var [results, setResults] = useState([])
  var [loading, setLoading] = useState(false)
  var [searched, setSearched] = useState(false)
  var [showAll, setShowAll] = useState(false)
  var [leagueFilter, setLeagueFilter] = useState('all')
  var [selectedTeam, setSelectedTeam] = useState('')
  var [teamProfile, setTeamProfile] = useState(null)
  var [nationality, setNationality] = useState('All')
  var [playerType, setPlayerType] = useState('All')
  var [battingRole, setBattingRole] = useState('All')
  var [battingHand, setBattingHand] = useState('All')
  var [bowlingCategory, setBowlingCategory] = useState('All')
  var [bowlingSpecialty, setBowlingSpecialty] = useState('All')
  var [priceTier, setPriceTier] = useState('all')
  var [dossierPlayer, setDossierPlayer] = useState(null)
  var [showWatchlistOnly, setShowWatchlistOnly] = useState(false)

  // Watchlist with localStorage
  var [watchlist, setWatchlist] = useState(function() {
    try { return JSON.parse(localStorage.getItem('scoutWatchlist')) || [] }
    catch(e) { return [] }
  })
  useEffect(function() {
    localStorage.setItem('scoutWatchlist', JSON.stringify(watchlist))
  }, [watchlist])

  function toggleWatch(name) {
    setWatchlist(function(prev) {
      return prev.indexOf(name) >= 0
        ? prev.filter(function(n) { return n !== name })
        : prev.concat([name])
    })
  }
  function isWatched(name) { return watchlist.indexOf(name) >= 0 }

  useEffect(function() {
    fetch(API + '/scouting/teams').then(function(r) { return r.json() }).then(setTeams).catch(function() {})
    fetch(API + '/scouting/filters').then(function(r) { return r.json() }).then(setFilters).catch(function() {})
  }, [])

  useEffect(function() {
    setBattingRole('All')
    setBowlingCategory('All')
    setBowlingSpecialty('All')
  }, [playerType])

  function handleSearch() {
    setLoading(true)
    setSearched(true)
    setShowAll(false)
    setShowWatchlistOnly(false)

    var tier = PRICE_TIERS.find(function(t) { return t.key === priceTier })
    var body = {
      team: selectedTeam || null,
      nationality: nationality === 'All' ? null : nationality,
      playerType: playerType === 'All' ? null : playerType,
      battingRole: battingRole === 'All' ? null : battingRole,
      battingHand: battingHand === 'All' ? null : battingHand,
      bowlingCategory: bowlingCategory === 'All' ? null : bowlingCategory,
      bowlingSpecialty: bowlingSpecialty === 'All' ? null : bowlingSpecialty,
      budgetMax: tier && tier.max ? tier.max : null,
      budgetMin: tier && tier.min ? tier.min : null,
      topN: 100,
    }

    // Artificial 2s minimum delay for "AI processing" feel
    var startTime = Date.now()
    fetch(API + '/scouting/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function(r) { return r.json() })
      .then(function(data) {
        var elapsed = Date.now() - startTime
        var remaining = Math.max(0, 2200 - elapsed)
        setTimeout(function() {
          setResults(data.players || [])
          setLoading(false)
        }, remaining)
      })
      .catch(function() {
        setTimeout(function() { setResults([]); setLoading(false) }, 1000)
      })
  }

  function handleTeamChange(e) {
    var val = e.target.value
    setSelectedTeam(val)
    if (val) {
      fetch(API + '/scouting/team-profile/' + val)
        .then(function(r) { return r.json() })
        .then(setTeamProfile)
        .catch(function() { setTeamProfile(null) })
    } else { setTeamProfile(null) }
  }

  var showBattingFilters = playerType === 'All' || playerType === 'Batsman' || playerType === 'Wicket Keeper' || playerType === 'All-Rounder'
  var showBowlingFilters = playerType === 'All' || playerType === 'Bowler' || playerType === 'All-Rounder'

  function makeOptions(list) {
    if (!list) return [{ value: 'All', label: 'All' }]
    return [{ value: 'All', label: 'All' }].concat(
      list.map(function(item) { return { value: item.name, label: item.name } })
    )
  }

  // Valid T20 franchise leagues (excludes bilateral series and junk data)
  var VALID_LEAGUES = {
    'IPL': 'IPL',
    'Syed Mushtaq Ali Trophy': 'SMAT',
    'Big Bash League': 'BBL',
    'SA20': 'SA20',
    'Caribbean Premier League': 'CPL',
    'The Hundred': 'The Hundred',
    'Pakistan Super League': 'PSL',
    'Bangladesh Premier League': 'BPL',
    'Lanka Premier League': 'LPL',
    'Major League Cricket': 'MLC',
    'International League T20': 'ILT20',
    'NatWest T20 Blast': 'T20 Blast',
    'Super Smash': 'Super Smash',
    'CSA T20 Challenge': 'CSA T20',
  }

  var INDIAN_LEAGUES = ['IPL', 'Syed Mushtaq Ali Trophy']
  var OVERSEAS_LEAGUES = ['Big Bash League', 'SA20', 'Caribbean Premier League', 'The Hundred',
    'Pakistan Super League', 'Bangladesh Premier League', 'Lanka Premier League',
    'Major League Cricket', 'International League T20', 'NatWest T20 Blast', 'Super Smash', 'CSA T20 Challenge']

  // Count players per valid league
  var leagueCounts = {}
  results.forEach(function(p) {
    var lg = p.sourceLeague || 'Unknown'
    if (VALID_LEAGUES[lg]) {
      leagueCounts[lg] = (leagueCounts[lg] || 0) + 1
    }
  })

  // Filter leagues based on nationality
  var allowedLeagues = nationality === 'Indian' ? INDIAN_LEAGUES :
                       nationality === 'Overseas' ? OVERSEAS_LEAGUES :
                       Object.keys(VALID_LEAGUES)

  var leagueKeys = Object.keys(leagueCounts).filter(function(lg) {
    return allowedLeagues.indexOf(lg) >= 0
  })

  // Sort: most players first
  leagueKeys.sort(function(a, b) {
    return (leagueCounts[b] || 0) - (leagueCounts[a] || 0)
  })

  var sortedResults = results.slice()
  if (leagueFilter !== 'all') {
    sortedResults = sortedResults.filter(function(p) {
      return (p.sourceLeague || 'Unknown') === leagueFilter
    })
  }
  // Always sort by fit score if team selected, otherwise by scouting score
  if (selectedTeam) {
    sortedResults.sort(function(a, b) { return (b.fitScore || 0) - (a.fitScore || 0) })
  }
  // Watchlist filter
  if (showWatchlistOnly) {
    sortedResults = sortedResults.filter(function(p) { return isWatched(p.name) })
  }
  var visibleResults = showAll ? sortedResults : sortedResults.slice(0, 15)

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <style>{`
        select option { background: var(--bg-secondary); color: var(--text-primary); }
      `}</style>

      {/* Header */}
      <div className="pi-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Player Scouting</h1>
            <p>Find the right player for your franchise. Filter by type, role, bowling style, and budget tier.</p>
          </div>
          {watchlist.length > 0 && (
            <button onClick={function() { setShowWatchlistOnly(!showWatchlistOnly) }} style={{
              padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
              background: showWatchlistOnly ? 'var(--accent-gold-dim)' : 'var(--bg-card)',
              color: showWatchlistOnly ? 'var(--accent-gold)' : 'var(--text-secondary)',
              border: '1px solid ' + (showWatchlistOnly ? 'var(--accent-gold)' : 'var(--border)'),
              fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s',
            }}>
              ★ Watchlist ({watchlist.length})
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px', marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '2px', fontFamily: 'DM Mono, monospace', marginBottom: '16px' }}>SCOUT FILTERS</div>

        {/* Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>YOUR TEAM</label>
            <select value={selectedTeam} onChange={handleTeamChange} style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 14px', color: 'var(--text-primary)',
              fontSize: '13px', fontFamily: 'DM Sans, sans-serif', outline: 'none', cursor: 'pointer', width: '100%', appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238b8fa8\' stroke-width=\'2\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")',
              backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
            }}>
              <option value="">Any Team</option>
              {teams.map(function(t) { return <option key={t.abbr} value={t.abbr}>{t.abbr} — {t.name}</option> })}
            </select>
          </div>
          <FilterSelect label="NATIONALITY" value={nationality} onChange={setNationality} options={makeOptions(filters ? filters.nationalities : null)} />
          <FilterSelect label="PLAYER TYPE" value={playerType} onChange={setPlayerType} options={makeOptions(filters ? filters.playerTypes : null)} />
        </div>

        {/* Team banner */}
        {teamProfile && (
          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', padding: '12px 16px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', color: 'var(--accent-gold)', fontWeight: 600 }}>{teamProfile.team} STRATEGY:</span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', flex: 1 }}>{teamProfile.description}</span>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {teamProfile.preferredPlaystyles && teamProfile.preferredPlaystyles.map(function(ps) {
                return <span key={ps} style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--accent-gold)', borderRadius: '4px', padding: '2px 6px', fontSize: '9px', fontWeight: 600 }}>{ps}</span>
              })}
            </div>
          </div>
        )}

        {/* Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <FilterSelect label="BATTING ROLE" value={battingRole} onChange={setBattingRole} options={makeOptions(filters ? filters.battingRoles : null)} disabled={!showBattingFilters} />
          <FilterSelect label="BATTING HAND" value={battingHand} onChange={setBattingHand} options={[{ value: 'All', label: 'All' }, { value: 'R', label: 'Right Hand' }, { value: 'L', label: 'Left Hand' }]} disabled={!showBattingFilters} />
          <FilterSelect label="BOWLING TYPE" value={bowlingCategory} onChange={setBowlingCategory} options={makeOptions(filters ? filters.bowlingCategories : null)} disabled={!showBowlingFilters} />
          <FilterSelect label="BOWLING SPECIALTY" value={bowlingSpecialty} onChange={setBowlingSpecialty} options={makeOptions(filters ? filters.bowlingSpecialties : null)} disabled={!showBowlingFilters} />
        </div>

        {/* Price Tier Buttons */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>PRICE TIER</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {PRICE_TIERS.map(function(tier) {
              var active = priceTier === tier.key
              return (
                <button key={tier.key} onClick={function() { setPriceTier(tier.key) }} style={{
                  padding: '10px 8px', borderRadius: '10px', cursor: 'pointer', textAlign: 'center',
                  background: active ? (tier.color ? tier.color + '18' : 'var(--accent-gold-dim)') : 'var(--bg-secondary)',
                  border: '1.5px solid ' + (active ? (tier.color || 'var(--accent-gold)') : 'var(--border)'),
                  transition: 'all 0.2s',
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: active ? (tier.color || 'var(--accent-gold)') : 'var(--text-primary)', fontFamily: 'Rajdhani, sans-serif' }}>
                    {tier.label}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{tier.desc}</div>
                </button>
              )
            })}
          </div>
        </div>

        <button onClick={handleSearch} style={{
          background: 'var(--accent-gold)', border: 'none', borderRadius: '10px',
          padding: '12px 32px', cursor: 'pointer', fontSize: '14px', fontWeight: 700,
          fontFamily: 'Rajdhani, sans-serif', color: '#000', letterSpacing: '1px', width: '100%',
        }}>
          {loading ? 'SCANNING...' : 'FIND PLAYERS'}
        </button>
      </div>

      {/* Smart loading */}
      {loading && <SmartLoader />}

      {/* Results */}
      {searched && !loading && (
        <div>
          <div style={{ fontSize: '10px', letterSpacing: '2px', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '1px', background: 'var(--border)' }} />
            {showWatchlistOnly ? watchlist.length + ' WATCHLISTED' : results.length + ' PLAYERS FOUND'}
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          </div>

          {/* League tabs */}
          <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <button
              className={'pp-tab' + (leagueFilter === 'all' ? ' active' : '')}
              onClick={function() { setLeagueFilter('all') }}
              style={{ borderBottom: leagueFilter === 'all' ? '2px solid var(--accent-gold)' : '2px solid transparent' }}>
              All Results
            </button>
            {leagueKeys.map(function(lg) {
              return (
                <button key={lg}
                  className={'pp-tab' + (leagueFilter === lg ? ' active' : '')}
                  onClick={function() { setLeagueFilter(lg) }}
                  style={{ borderBottom: leagueFilter === lg ? '2px solid var(--accent-gold)' : '2px solid transparent' }}>
                  {VALID_LEAGUES[lg] || lg} ({leagueCounts[lg]})
                </button>
              )
            })}
          </div>

          {sortedResults.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
              {visibleResults.map(function(player, i) {
                var psColor = PLAYSTYLE_COLORS[player.playstyle] || PLAYSTYLE_COLORS[player.bowlingSpecialty] || '#6b7280'
                var watched = isWatched(player.name)
                return (
                  <div key={player.name + i} style={{
                    background: 'var(--bg-card)', border: '1px solid ' + (watched ? 'rgba(245,158,11,0.3)' : 'var(--border)'),
                    borderRadius: '12px', padding: '20px', borderLeft: '3px solid ' + psColor,
                  }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Watchlist star */}
                        <button onClick={function() { toggleWatch(player.name) }} style={{
                          background: 'transparent', border: 'none', cursor: 'pointer',
                          fontSize: '18px', color: watched ? 'var(--accent-gold)' : 'var(--border-light)',
                          transition: 'color 0.2s', padding: '0', lineHeight: 1,
                        }} title={watched ? 'Remove from watchlist' : 'Add to watchlist'}>
                          {watched ? '★' : '☆'}
                        </button>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff', fontFamily: 'Rajdhani, sans-serif' }}>{player.name}</div>
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center', marginTop: '2px', flexWrap: 'wrap' }}>
                            {player.playerType && <span style={{ background: psColor + '22', color: psColor, border: '1px solid ' + psColor + '44', borderRadius: '4px', padding: '1px 8px', fontSize: '10px', fontWeight: 600 }}>{player.playerType}</span>}
                            {player.isHiddenGem && <span style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', borderRadius: '4px', padding: '1px 6px', fontSize: '10px', fontWeight: 600 }}>GEM</span>}
                            {player.phaseTags && player.phaseTags.slice(0, 1).map(function(t) { return <span key={t} style={{ background: 'rgba(96,165,250,0.1)', color: '#60a5fa', borderRadius: '4px', padding: '1px 6px', fontSize: '9px', fontWeight: 600 }}>{t}</span> })}
                            <span style={{ background: player.nationality === 'Indian' ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)', color: player.nationality === 'Indian' ? '#f59e0b' : '#818cf8', borderRadius: '4px', padding: '1px 6px', fontSize: '10px', fontWeight: 600 }}>{player.nationality || 'Overseas'}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {player.fitScore != null && (
                          <div>
                            <div style={{ fontSize: '24px', fontWeight: 700, color: player.fitScore > 70 ? '#34d399' : player.fitScore > 50 ? '#f59e0b' : '#f87171', fontFamily: 'Rajdhani, sans-serif', lineHeight: 1 }}>{player.fitScore}</div>
                            <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '1.5px', fontFamily: 'DM Mono, monospace' }}>TEAM FIT</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '14px', flexWrap: 'wrap' }}>
                      {player.careerAvg > 0 && <div style={{ textAlign: 'center', minWidth: '44px' }}><div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>AVG</div><div style={{ fontSize: '18px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif' }}>{(player.careerAvg || 0).toFixed(1)}</div></div>}
                      {player.careerSR > 0 && <div style={{ textAlign: 'center', minWidth: '44px' }}><div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SR</div><div style={{ fontSize: '18px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif' }}>{(player.careerSR || 0).toFixed(1)}</div></div>}
                      {player.bowlWickets > 0 && <div style={{ textAlign: 'center', minWidth: '44px' }}><div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>WKTS</div><div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-red)', fontFamily: 'Rajdhani, sans-serif' }}>{player.bowlWickets}</div></div>}
                      {player.bowlEconomy > 0 && <div style={{ textAlign: 'center', minWidth: '44px' }}><div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>ECO</div><div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-gold)', fontFamily: 'Rajdhani, sans-serif' }}>{(player.bowlEconomy || 0).toFixed(1)}</div></div>}
                      <div style={{ textAlign: 'center', minWidth: '44px' }}><div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>PRICE</div><div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'Rajdhani, sans-serif' }}>{player.price ? '₹' + player.price + 'Cr' : '—'}</div></div>
                    </div>

                    {/* Score bars */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                      <ScoreBar label="PERF" value={player.performanceRating} color="var(--accent-gold)" />
                      <ScoreBar label="FORM" value={player.formRating} color="var(--accent-green)" />
                      <ScoreBar label="IMPT" value={player.impactRating} color="var(--accent-blue)" />
                      <ScoreBar label="PRES" value={player.pressureRating} color="var(--accent-purple)" />
                    </div>

                    {/* Footer */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {player.matchesPlayed ? player.matchesPlayed + ' matches' : ''}
                        {player.sourceLeague && player.sourceLeague !== 'IPL' ? ' · ' + player.sourceLeague : ''}
                      </span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="dossier-view-btn" onClick={function() { setDossierPlayer(player.name) }}>DOSSIER</button>
                        <button onClick={function() { navigate('/players?player=' + encodeURIComponent(player.name)) }} style={{
                          background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer',
                          fontSize: '10px', color: 'var(--text-secondary)', fontFamily: 'DM Mono, monospace',
                        }}>PROFILE</button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {!showAll && sortedResults.length > 15 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '16px' }}>
                  <button onClick={function() { setShowAll(true) }} style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 32px', cursor: 'pointer',
                    fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif',
                  }}>SHOW MORE ({sortedResults.length - 15} remaining)</button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '18px', marginBottom: '8px' }}>{showWatchlistOnly ? 'No watchlisted players in results' : 'No exact matches found'}</div>
              <div style={{ fontSize: '13px', marginBottom: '20px' }}>Try widening your filters</div>
              {!showWatchlistOnly && (
                <button onClick={function() {
                  setLoading(true)
                  var startTime = Date.now()
                  fetch(API + '/scouting/recommend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topN: 15 }) })
                    .then(function(r) { return r.json() })
                    .then(function(data) {
                      var remaining = Math.max(0, 2200 - (Date.now() - startTime))
                      setTimeout(function() { setResults(data.players || []); setLoading(false) }, remaining)
                    })
                    .catch(function() { setLoading(false) })
                }} style={{
                  background: 'var(--accent-gold)', border: 'none', borderRadius: '8px', padding: '8px 24px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, fontFamily: 'Rajdhani, sans-serif', color: '#000',
                }}>SHOW TOP PICKS</button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!searched && !loading && (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ opacity: 0.3, marginBottom: '16px' }}>
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <div style={{ fontSize: '16px', marginBottom: '8px', color: 'var(--text-secondary)' }}>Configure your scouting requirements above</div>
          <div style={{ fontSize: '13px' }}>Select a player type, role, and bowling specialty to find the perfect addition to your squad</div>
        </div>
      )}

      {/* Dossier Modal */}
      {dossierPlayer && (
        <DossierModal
          playerName={dossierPlayer}
          team={selectedTeam}
          onClose={function() { setDossierPlayer(null) }}
          onViewProfile={function(name) { setDossierPlayer(null); navigate('/players?player=' + encodeURIComponent(name)) }}
        />
      )}
    </div>
  )
}
