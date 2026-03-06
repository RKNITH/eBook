import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ReaderProvider } from './context/ReaderContext'
import ProtectedRoute from './components/layout/ProtectedRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Books from './pages/Books'
import BookDetail from './pages/bookdetail'
import Dashboard from './pages/Dashboard'
import Reader from './pages/Reader'
import Profile from './pages/Profile'
import Upload from './pages/Upload'
import Admin from './pages/Admin'

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ReaderProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/books" element={<Books />} />
            <Route path="/books/:id" element={<BookDetail />} />

            {/* Protected */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/reader/:id" element={<ProtectedRoute><Reader /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              },
              success: { iconTheme: { primary: '#4a7a5a', secondary: '#fff' } },
              error: { iconTheme: { primary: '#e05555', secondary: '#fff' } },
            }}
          />
        </ReaderProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App