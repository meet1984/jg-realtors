import { useCallback, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ScrollToTop } from './components/ScrollToTop'
import { MagneticCursor } from './components/motion/MagneticCursor'
import { SmoothScrollProvider } from './components/motion/SmoothScroll'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { Listings } from './pages/Listings'

function AppShell() {
  const { pathname } = useLocation()
  const [cursorState, setCursorState] = useState({
    active: false,
    pathname: '/',
  })

  const handleCursorChange = useCallback(
    (active) => {
      setCursorState({ active, pathname })
    },
    [pathname],
  )

  const cursorActive = cursorState.active && cursorState.pathname === pathname

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" className="page-main">
        <Routes>
          <Route
            path="/"
            element={<Home onCursorChange={handleCursorChange} />}
          />
          <Route path="/about" element={<About />} />
          <Route
            path="/listings"
            element={<Listings onCursorChange={handleCursorChange} />}
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <MagneticCursor active={cursorActive} label="View Residence" />
    </div>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <AppShell />
      </SmoothScrollProvider>
    </MotionConfig>
  )
}

export default App
