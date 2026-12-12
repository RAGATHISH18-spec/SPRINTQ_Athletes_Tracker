import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Icon from '../components/Icon.jsx'

function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate replace to="/" />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  const fillDemoCredentials = (role) => {
    setEmail(role === 'Captain' ? 'captain@sprintq.app' : 'athlete@sprintq.app')
    setPassword(role === 'Captain' ? 'StrongPass123' : 'sprintq123')
    setError('')
  }

  return (
    <main className="auth-page min-h-screen">
      <section className="auth-visual">
        <a aria-label="SprintQ home" className="auth-brand" href="/login"><span className="brand-mark"><span /></span><span className="brand-word">sprint<span>q</span></span></a>
        <div className="auth-message"><span className="auth-kicker"><span /> BUILT FOR THE NEXT PERSONAL BEST</span><h1>Every rep.<br />Every athlete.<br /><em>One team.</em></h1><p>Train with purpose. Track what matters. Make every season count.</p></div>
        <div className="auth-visual-footer"><span>SPRINTQ PERFORMANCE PLATFORM</span><span>01 — 04</span></div>
        <div className="auth-track-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark"><span /></span><span className="brand-word">sprint<span>q</span></span></div>
        <div className="auth-form-wrap">
          <span className="eyebrow">WELCOME BACK</span><h2>Sign in to SprintQ</h2><p className="auth-subtitle">Your team’s next breakthrough starts here.</p>
          <form className="auth-form" onSubmit={submit}>
            {error && <div className="form-error" role="alert">{error}</div>}
            <label>Email address<span className="auth-input-wrap"><Icon name="mail" size={17} /><input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@team.com" required type="email" value={email} /></span></label>
            <label>Password<span className="auth-input-wrap"><Icon name="lock" size={17} /><input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required type="password" value={password} /></span></label>
            <button className="auth-submit" disabled={loading} type="submit">{loading ? 'Signing in…' : 'Sign in'}<Icon name="arrowRight" size={17} /></button>
          </form>
          <div className="auth-divider"><span /> DEMO ACCESS <span /></div>
          <div className="demo-buttons"><button onClick={() => fillDemoCredentials('Captain')} type="button"><Icon name="user" size={16} /><span><strong>Try as Captain</strong><small>Manage your squad</small></span><Icon className="demo-arrow" name="arrowRight" size={15} /></button><button onClick={() => fillDemoCredentials('Athlete')} type="button"><Icon name="activity" size={16} /><span><strong>Try as Athlete</strong><small>View personal progress</small></span><Icon className="demo-arrow" name="arrowRight" size={15} /></button></div>
          <p className="auth-switch">New to the team? <Link to="/register">Create an account <Icon name="arrowRight" size={14} /></Link></p>
          <p className="demo-credential">Seeded Captain password: <code>StrongPass123</code></p>
        </div>
        <div className="auth-legal">© 2026 SprintQ <span>·</span> Performance, together.</div>
      </section>
    </main>
  )
}

export default Login
