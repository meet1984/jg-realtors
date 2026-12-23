import { useCallback, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AdminLayout } from './components/AdminLayout'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ScrollToTop } from './components/ScrollToTop'
import { MagneticCursor } from './components/motion/MagneticCursor'
import { SmoothScrollProvider } from './components/motion/SmoothScroll'
import { AuthProvider } from './context/AuthContext'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { Listings } from './pages/Listings'
import { PropertyDetail } from './pages/PropertyDetail'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminEnquiries } from './pages/admin/AdminEnquiries'
import { AdminLogin } from './pages/admin/AdminLogin'
import { AdminProperties } from './pages/admin/AdminProperties'
import { AdminPropertyForm } from './pages/admin/AdminPropertyForm'

function PublicShell({ children, cursorActive }) {
  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="page-main">
        {children}
      </main>
      <Footer />
      <MagneticCursor active={cursorActive} label="View Residence" />
    </div>
  )
}

function AppRoutes() {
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
    <>
      <ScrollToTop />
      <Routes>
        {/* Admin Routes (isolated from public Navbar/Footer/Cursor) */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="properties/new" element={<AdminPropertyForm />} />
          <Route path="properties/:id/edit" element={<AdminPropertyForm />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
        </Route>

        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PublicShell cursorActive={cursorActive}>
              <Home onCursorChange={handleCursorChange} />
            </PublicShell>
          }
        />
        <Route
          path="/about"
          element={
            <PublicShell cursorActive={false}>
              <About />
            </PublicShell>
          }
        />
        <Route
          path="/listings"
          element={
            <PublicShell cursorActive={cursorActive}>
              <Listings onCursorChange={handleCursorChange} />
            </PublicShell>
          }
        />
        <Route
          path="/listings/:id"
          element={
            <PublicShell cursorActive={false}>
              <PropertyDetail />
            </PublicShell>
          }
        />
        <Route
          path="/contact"
          element={
            <PublicShell cursorActive={false}>
              <Contact />
            </PublicShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <SmoothScrollProvider>
          <AppRoutes />
        </SmoothScrollProvider>
      </AuthProvider>
    </MotionConfig>
  )
}

export default App
