import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

function ProtectedRoute() {
  const { user, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading && !user) {
    return (
      <div className="surface" style={{ margin: '3rem auto', maxWidth: 420, padding: '2rem', textAlign: 'center' }}>
        <p>Checking your SprintQ session…</p>
      </div>
    )
  }

  return user ? <Outlet /> : <Navigate replace state={{ from: location }} to="/login" />
}

export default ProtectedRoute
