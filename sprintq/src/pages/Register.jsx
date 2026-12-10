import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Icon from '../components/Icon.jsx'

const events = ['100m', '200m', '400m', '800m', '1500m', 'Long Jump', 'High Jump', 'Hurdles', 'Other']

function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate replace to="/" />

  const submit = (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const formData = new FormData(event.currentTarget)
    try {
      register({
        name: formData.get('name').toString().trim(),
        email: formData.get('email').toString().trim(),
        password: formData.get('password').toString(),
        event: formData.get('event').toString(),
        year: formData.get('year').toString(),
        role: formData.get('role').toString(),
        group: 'Senior',
      })
      navigate('/', { replace: true })
    } catch (registerError) {
      setError(registerError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page auth-register min-h-screen">
      <section className="auth-visual">
        <a aria-label="SprintQ home" className="auth-brand" href="/register"><span className="brand-mark"><span /></span><span className="brand-word">sprint<span>q</span></span></a>
        <div className="auth-message"><span className="auth-kicker"><span /> YOUR NEXT CHAPTER STARTS HERE</span><h1>Find your pace.<br /><em>Push your limits.</em></h1><p>Join your team on SprintQ and bring your training, people, and progress into focus.</p></div>
        <div className="auth-visual-footer"><span>SPRINTQ PERFORMANCE PLATFORM</span><span>02 — 04</span></div><div className="auth-track-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark"><span /></span><span className="brand-word">sprint<span>q</span></span></div>
        <div className="auth-form-wrap register-form-wrap">
          <span className="eyebrow">JOIN YOUR TEAM</span><h2>Create your account</h2><p className="auth-subtitle">A few details, then you’re ready to go.</p>
          <form className="auth-form" onSubmit={submit}>
            {error && <div className="form-error" role="alert">{error}</div>}
            <label>Full name<span className="auth-input-wrap"><Icon name="user" size={17} /><input autoComplete="name" name="name" placeholder="Your full name" required /></span></label>
            <label>Email address<span className="auth-input-wrap"><Icon name="mail" size={17} /><input autoComplete="email" name="email" placeholder="you@team.com" required type="email" /></span></label>
            <label>Password<span className="auth-input-wrap"><Icon name="lock" size={17} /><input autoComplete="new-password" minLength={8} name="password" placeholder="At least 8 characters" required type="password" /></span></label>
            <div className="auth-form-row">
              <label>Athletic event<select defaultValue="" name="event" required><option disabled value="">Choose event</option>{events.map((eventName) => <option key={eventName}>{eventName}</option>)}</select></label>
              <label>Year of study<select defaultValue="" name="year" required><option disabled value="">Choose year</option>{['1st year', '2nd year', '3rd year', '4th year'].map((year) => <option key={year}>{year}</option>)}</select></label>
            </div>
            <label>Role<select defaultValue="Athlete" name="role"><option>Athlete</option><option>Captain</option></select></label>
            <button className="auth-submit" disabled={loading} type="submit">{loading ? 'Creating account…' : 'Create account'}<Icon name="arrowRight" size={17} /></button>
          </form>
          <p className="auth-switch register-switch">Already on the team? <Link to="/login">Sign in <Icon name="arrowRight" size={14} /></Link></p>
        </div>
        <div className="auth-legal">© 2026 SprintQ <span>·</span> Performance, together.</div>
      </section>
    </main>
  )
}

export default Register
