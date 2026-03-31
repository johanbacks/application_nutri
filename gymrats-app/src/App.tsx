import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LoginPage from './pages/LoginPage'
import CadastroPage from './pages/CadastroPage'
import NutricionistaDashboard from './pages/nutricionista/Dashboard'
import PacientesPage from './pages/nutricionista/PacientesPage'
import NovoPacientePage from './pages/nutricionista/NovoPacientePage'
import DetalhesPacientePage from './pages/nutricionista/DetalhesPacientePage'
import ProntuarioPage from './pages/nutricionista/ProntuarioPage'
import AlimentosPage from './pages/nutricionista/AlimentosPage'
import PlanoAlimentarPage from './pages/nutricionista/PlanoAlimentarPage'
import TimelinePage from './pages/nutricionista/TimelinePage'
import PacienteDashboard from './pages/paciente/Dashboard'
import ComunidadePage from './pages/paciente/ComunidadePage'
import NovoPostPage from './pages/paciente/NovoPostPage'

function ProtectedRoute({ children, allowedType }: { children: React.ReactNode; allowedType?: 'nutricionista' | 'paciente' }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace />
  }

  if (allowedType && profile.role !== allowedType) {
    return <Navigate to={profile.role === 'nutricionista' ? '/nutricionista' : '/paciente'} replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  const { profile } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={profile ? <Navigate to={profile.role === 'nutricionista' ? '/nutricionista' : '/paciente'} replace /> : <LoginPage />} />
      <Route path="/cadastro" element={profile ? <Navigate to={profile.role === 'nutricionista' ? '/nutricionista' : '/paciente'} replace /> : <CadastroPage />} />
      
      <Route path="/" element={profile ? <Navigate to={profile.role === 'nutricionista' ? '/nutricionista' : '/paciente'} replace /> : <Navigate to="/login" replace />} />
      
      <Route path="/nutricionista" element={<ProtectedRoute allowedType="nutricionista"><NutricionistaDashboard /></ProtectedRoute>} />
      <Route path="/nutricionista/pacientes" element={<ProtectedRoute allowedType="nutricionista"><PacientesPage /></ProtectedRoute>} />
      <Route path="/nutricionista/pacientes/novo" element={<ProtectedRoute allowedType="nutricionista"><NovoPacientePage /></ProtectedRoute>} />
      <Route path="/nutricionista/pacientes/:id" element={<ProtectedRoute allowedType="nutricionista"><DetalhesPacientePage /></ProtectedRoute>} />
      <Route path="/nutricionista/pacientes/:id/prontuario" element={<ProtectedRoute allowedType="nutricionista"><ProntuarioPage /></ProtectedRoute>} />
      <Route path="/nutricionista/pacientes/:id/plano" element={<ProtectedRoute allowedType="nutricionista"><PlanoAlimentarPage /></ProtectedRoute>} />
      <Route path="/nutricionista/alimentos" element={<ProtectedRoute allowedType="nutricionista"><AlimentosPage /></ProtectedRoute>} />
      <Route path="/nutricionista/timeline" element={<ProtectedRoute allowedType="nutricionista"><TimelinePage /></ProtectedRoute>} />
      
      <Route path="/paciente" element={<ProtectedRoute allowedType="paciente"><PacienteDashboard /></ProtectedRoute>} />
      <Route path="/paciente/comunidade" element={<ProtectedRoute allowedType="paciente"><ComunidadePage /></ProtectedRoute>} />
      <Route path="/paciente/post/novo" element={<ProtectedRoute allowedType="paciente"><NovoPostPage /></ProtectedRoute>} />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
