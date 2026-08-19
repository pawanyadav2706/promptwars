import { useState } from 'react'
import { loginUser } from '../services/workspaceApi'

export default function LoginPage({ onBack, onLogin, onNotify }) {
  const [email, setEmail] = useState('sarah.jenkins@acme.ai')
  const [password, setPassword] = useState('safety-console')
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)

  const submit = (event) => {
    event.preventDefault()

    if (!email || !password) {
      onNotify('Enter your email and password')
      return
    }

    setLoading(true)
    loginUser(email)
      .then(onLogin)
      .catch((error) => onNotify(error.message))
      .finally(() => setLoading(false))
  }

  return (
    <div className="login-page">
      <button className="login-back" onClick={onBack}>← Back to home</button>
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-mark">A</span>
          <span>AI SAFETY ROUTE</span>
        </div>
        <div className="eyebrow">SECURE ACCESS / V2.4</div>
        <h1>Welcome back.</h1>
        <p>Sign in to your safety operations console.</p>
        <form onSubmit={submit}>
          <label>
            Work email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <label className="remember">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            Remember this device
            <button type="button" onClick={() => onNotify('Password reset link requested')}>Forgot password?</button>
          </label>
          <button className="button dark full" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in to console →'}</button>
        </form>
        <small className="login-note">Protected by enterprise-grade encryption · Audit logging enabled</small>
      </div>
    </div>
  )
}
