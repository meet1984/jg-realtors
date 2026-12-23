import { Suspense, lazy, useCallback, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AdminLayout } from './components/AdminLayout'
import { LoadingState } from './components/FeedbackStates'
import { Footer } from './components/Footer'
import { ModeBootLoader } from './components/ModeBootLoader'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ScrollToTop } from './components/ScrollToTop'
import { MagneticCursor } from './components/motion/MagneticCursor'
import { SmoothScrollProvider } from './components/motion/SmoothScroll'
import { AuthProvider } from './context/AuthContext'
import { SiteModeProvider } from './context/SiteModeContext'
import { useSiteMode } from './context/useSiteMode'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { Listings } from './pages/Listings'
import { PropertyDetail } from './pages/PropertyDetail'

const AdminLogin = lazy(() =>
  import('./pages/admin/AdminLogin').then((m) => ({ default: m.AdminLogin })),
)
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  })),
)
const AdminProperties = lazy(() =>
  import('./pages/admin/AdminProperties').then((m) => ({
    default: m.AdminProperties,
  })),
)
const AdminPropertyForm = lazy(() =>
  import('./pages/admin/AdminPropertyForm').then((m) => ({
    default: m.AdminPropertyForm,
  })),
)
const AdminEnquiries = lazy(() =>
  import('./pages/admin/AdminEnquiries').then((m) => ({
    default: m.AdminEnquiries,
  })),
)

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

function AdminFallback() {
  return (
    <div className="admin-auth-shell">
      <LoadingState message="Loading admin portal…" />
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
        {/* Admin Routes (available only when backend is reachable) */}
        <Route
          path="/admin/login"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminLogin />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={<LoadingState message="Loading dashboard…" />}>
                <AdminDashboard />
              </Suspense>
            }
          />
          <Route
            path="properties"
            element={
              <Suspense fallback={<LoadingState message="Loading properties…" />}>
                <AdminProperties />
              </Suspense>
            }
          />
          <Route
            path="properties/new"
            element={
              <Suspense fallback={<LoadingState message="Loading form…" />}>
                <AdminPropertyForm key="new" />
              </Suspense>
            }
          />
          <Route
            path="properties/:id/edit"
            element={
              <Suspense fallback={<LoadingState message="Loading property…" />}>
                <AdminPropertyForm key="edit" />
              </Suspense>
            }
          />
          <Route
            path="enquiries"
            element={
              <Suspense fallback={<LoadingState message="Loading enquiries…" />}>
                <AdminEnquiries />
              </Suspense>
            }
          />
        </Route>

        {/* Public Routes (shared URLs, mode-aware designs) */}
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

function ModeGate() {
  const { checking } = useSiteMode()

  if (checking) {
    return <ModeBootLoader />
  }

  return (
    <AuthProvider>
      <SmoothScrollProvider>
        <AppRoutes />
      </SmoothScrollProvider>
    </AuthProvider>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteModeProvider>
        <ModeGate />
      </SiteModeProvider>
    </MotionConfig>
  )
}

export default App
