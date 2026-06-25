import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { SocketProvider } from '@/context/SocketContext'
import AppLayout from '@/components/layout/AppLayout'
import SOSButton from '@/components/dashboard/SOSButton'

// Pages
import LandingPage from '@/pages/LandingPage'
import { LoginPage, RegisterPage } from '@/pages/AuthPages'
import DashboardPage from '@/pages/DashboardPage'
import SOSPage from '@/pages/SOSPage'
import AdminPage from '@/pages/AdminPage'
import { MapPage } from '@/pages/MapPage'
import DonorsPage from '@/pages/DonorsPage'
import AmbulancePage from '@/pages/AmbulancePage'
import HospitalsPage from '@/pages/HospitalsPage'
import { OxygenPage, HistoryPage, ProfilePage, VolunteersPage } from '@/pages/OtherPages'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-bg-primary">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center animate-pulse">
          <span className="text-white text-xl">⚡</span>
        </div>
        <p className="text-gray-500 text-sm">Loading ERESQ…</p>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />

      {/* Protected — inside AppLayout */}
      <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
      <Route path="/map" element={<ProtectedRoute><AppLayout><MapPage /></AppLayout></ProtectedRoute>} />
      <Route path="/sos" element={<ProtectedRoute><AppLayout><SOSPage /></AppLayout></ProtectedRoute>} />
      <Route path="/donors" element={<ProtectedRoute><AppLayout><DonorsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/ambulances" element={<ProtectedRoute><AppLayout><AmbulancePage /></AppLayout></ProtectedRoute>} />
      <Route path="/hospitals" element={<ProtectedRoute><AppLayout><HospitalsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/oxygen" element={<ProtectedRoute><AppLayout><OxygenPage /></AppLayout></ProtectedRoute>} />
      <Route path="/volunteers" element={<ProtectedRoute><AppLayout><VolunteersPage /></AppLayout></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><AppLayout><HistoryPage /></AppLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AppLayout><AdminPage /></AppLayout></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(17,19,24,0.95)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#e8eaf0',
                fontSize: '13px',
                fontWeight: '500',
                backdropFilter: 'blur(20px)',
                borderRadius: '12px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              },
              success: { iconTheme: { primary: '#30d158', secondary: '#0a0b0f' } },
              error: { iconTheme: { primary: '#ff2d55', secondary: '#0a0b0f' } },
              duration: 3500,
            }}
          />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
