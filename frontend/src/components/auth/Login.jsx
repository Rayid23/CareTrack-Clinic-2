import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card card">
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <div className="sidebar-logo" style={{ width: 56, height: 56, margin: '0 auto 8px' }}>CT</div>
          <h2 style={{ marginBottom: 6 }}>CareTrack Clinic</h2>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Sign in to your account</div>
        </div>

        {error && <div className="form-error" style={{ marginBottom: 12 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" placeholder="admin" value={username} onChange={e => setUsername(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" placeholder="adminpass" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <div className="login-actions" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn btn-primary" type="submit" disabled={loading || !username || !password}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => { setUsername(''); setPassword(''); setError(null); }}>
              Reset
            </button>
          </div>

          <div className="login-footer" style={{ marginTop: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
            Demo accounts: admin / adminpass · dr_sarah / doctorpass · reception1 / receppass
          </div>
        </form>
      </div>
    </div>
  );
}
