import { Navigate, Route, Routes } from 'react-router-dom'
import AppNavbar from './components/AppNavbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Landing from './pages/Landing.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Profile from './pages/Profile.jsx'
import HigherStudies from './pages/HigherStudies.jsx'
import GovernmentJobs from './pages/GovernmentJobs.jsx'
import PrivateJobs from './pages/PrivateJobs.jsx'
import Comparison from './pages/Comparison.jsx'
import AiSuggestions from './pages/AiSuggestions.jsx'
import Roadmap from './pages/Roadmap.jsx'
import NotFound from './pages/NotFound.jsx'

// Public pages: /, /login, /register. Everything else is wrapped in <ProtectedRoute>.
function App() {
  return (
    <>
      <AppNavbar />
      <main className="gf-main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/higher-studies" element={<ProtectedRoute><HigherStudies /></ProtectedRoute>} />
          <Route path="/government-jobs" element={<ProtectedRoute><GovernmentJobs /></ProtectedRoute>} />
          <Route path="/private-jobs" element={<ProtectedRoute><PrivateJobs /></ProtectedRoute>} />
          <Route path="/comparison" element={<ProtectedRoute><Comparison /></ProtectedRoute>} />
          <Route path="/ai-suggestions" element={<ProtectedRoute><AiSuggestions /></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

export default App
