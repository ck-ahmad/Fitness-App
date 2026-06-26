import React, { useState } from 'react';
import { api } from '../lib/api.js';

export default function Auth({ onAuthed }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const fn = mode === 'login' ? api.login : api.register;
      const { token, user } = await fn(email, password);
      api.setToken(token);
      onAuthed(user);
    } catch (e2) {
      setErr(e2.message);
    } finally { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="brandbar" style={{ justifyContent: 'center', marginBottom: 18 }}>
        <div className="brand">
          <div className="brand-mark">F</div>
          <span className="brand-name">Forge · Endomorph PPL</span>
        </div>
      </div>
      <div className="auth-card">
        <h1 style={{ fontSize: 20, fontWeight: 600 }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <form onSubmit={submit}>
          <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></label>
          {err && <p className="auth-error">{err}</p>}
          <button className="btn-primary" style={{ marginTop: 18 }} disabled={busy}>
            {busy ? <span className="spinner" /> : (mode === 'login' ? 'Log in' : 'Sign up')}
          </button>
        </form>
        <div className="auth-switch">
          {mode === 'login' ? (
            <>No account yet? <button onClick={() => setMode('register')}>Sign up</button></>
          ) : (
            <>Already have one? <button onClick={() => setMode('login')}>Log in</button></>
          )}
        </div>
      </div>
    </div>
  );
}
