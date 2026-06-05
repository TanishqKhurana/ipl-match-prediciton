import { BrowserRouter as Router, Routes, Route, NavLink, Link } from 'react-router-dom'
import PlayerIntelligence from './pages/PlayerIntelligence'
import PlayerScouting from './pages/PlayerScouting'
import AuctionIntelligence from './pages/AuctionIntelligence'
import LandingPage from './pages/LandingPage'
import './App.css'

const NAV_LINKS = [
  { path: '/players', label: 'IPL.GGPT' },
  { path: '/scouting', label: 'Scout.GGPT' },
  { path: '/auction', label: 'Auction.GGPT' },
]

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">Koach.AI</Link>
      <div className="navbar-links">
        {NAV_LINKS.map(function(item) {
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={function({ isActive }) {
                return 'navbar-link' + (isActive ? ' active' : '')
              }}
            >
              {item.label}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

function ComingSoon({ title }) {
  return (
    <div className="coming-soon page-enter">
      <div className="title">{title}</div>
      <div className="subtitle">This module is under development</div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/players" element={<PlayerIntelligence />} />
          <Route path="/scouting" element={<PlayerScouting />} />
          <Route path="/auction" element={<AuctionIntelligence />} />
          <Route path="/team" element={<ComingSoon title="Team Builder" />} />
          <Route path="/match" element={<ComingSoon title="Match Advisor" />} />
          <Route path="/opponent" element={<ComingSoon title="Opponent Analysis" />} />
        </Routes>
      </main>
    </Router>
  )
}
