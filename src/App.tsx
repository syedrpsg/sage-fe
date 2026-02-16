import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AppLayout from './components/layout/AppLayout'
import ErrorBoundary from './components/shared/ErrorBoundary'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Users from './pages/Users'
import Settings from './pages/Settings'
import Insights from './pages/Insights'
import InsightEditor from './pages/InsightEditor'
import InsightView from './pages/InsightView'

import ActionDetailPage from './pages/ActionDetail'

// Base path from environment (e.g., "/sageai" or "" for standalone)
export const BASE_PATH = import.meta.env.VITE_BASE_PATH || '/sageai'

// Helper to create full paths
export const getPath = (path: string) => `${BASE_PATH}${path}`

/**
 * Hook that waits for zustand persist to hydrate from localStorage.
 * Returns false on first render, true after useEffect fires (by which
 * point zustand has synchronously read localStorage).
 */
function useHydrated() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => { setHydrated(true) }, [])
  return hydrated
}

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, user } = useAuthStore()
  const hydrated = useHydrated()

  // Wait for auth store to hydrate from localStorage before redirecting
  if (!hydrated) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to={getPath('/login')} replace />
  }

  if (adminOnly && user?.role !== 'admin' && user?.role !== 'super_admin') {
    return <Navigate to={getPath('/chat')} replace />
  }

  return <>{children}</>
}

function AuthRedirect() {
  const { isAuthenticated } = useAuthStore()
  const hydrated = useHydrated()

  if (!hydrated) {
    return null
  }

  return <Navigate to={isAuthenticated ? getPath('/chat') : getPath('/login')} replace />
}

function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter>
      <Routes>
        {/* Root redirect */}
        <Route path={getPath('')} element={<AuthRedirect />} />
        <Route path={getPath('/')} element={<AuthRedirect />} />

        {/* Login — standalone, no sidebar */}
        <Route path={getPath('/login')} element={<Login />} />

        {/* Chat — nested so Chat doesn't remount when navigating /chat → /chat/:id */}
        <Route path={getPath('/chat')} element={
          <ProtectedRoute>
            <AppLayout>
              <Chat />
            </AppLayout>
          </ProtectedRoute>
        }>
          <Route path=":id" element={null} />
        </Route>

        {/* Users (admin only) */}
        <Route path={getPath('/users')} element={
          <ProtectedRoute adminOnly>
            <AppLayout>
              <Users />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Profile — redirects to Settings tab */}
        <Route path={getPath('/profile')} element={<Navigate to={getPath('/settings?tab=profile')} replace />} />

        {/* Settings */}
        <Route path={getPath('/settings')} element={
          <ProtectedRoute>
            <AppLayout>
              <Settings />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Insights */}
        <Route path={getPath('/insights')} element={
          <ProtectedRoute>
            <AppLayout>
              <Insights />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Action Detail */}
        <Route path={getPath('/insights/actions/:id')} element={
          <ProtectedRoute>
            <AppLayout>
              <ActionDetailPage />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Insight Editor (new + edit) */}
        <Route path={getPath('/insights/new')} element={
          <ProtectedRoute>
            <AppLayout>
              <InsightEditor />
            </AppLayout>
          </ProtectedRoute>
        } />
        <Route path={getPath('/insights/:id/edit')} element={
          <ProtectedRoute>
            <AppLayout>
              <InsightEditor />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Insight View (read-only published) */}
        <Route path={getPath('/insights/:id')} element={
          <ProtectedRoute>
            <AppLayout>
              <InsightView />
            </AppLayout>
          </ProtectedRoute>
        } />
        <Route path={getPath('/insights/:id/runs/:runId')} element={
          <ProtectedRoute>
            <AppLayout>
              <InsightView />
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Backward compat redirects */}
        <Route path={getPath('/admin')} element={<Navigate to={getPath('/users')} replace />} />
        <Route path={getPath('/admin/config')} element={<Navigate to={getPath('/settings')} replace />} />

        {/* Catch-all */}
        <Route path="*" element={<AuthRedirect />} />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
