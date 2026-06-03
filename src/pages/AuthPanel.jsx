import React, { useState } from 'react';
import Card from '../components/Card';

const initialState = {
  name: '',
  email: '',
  password: '',
  role: 'devotee',
};

const AuthPanel = ({ onLogin, onSignup }) => {
  const [form, setForm] = useState(initialState);
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (mode === 'login') {
        await onLogin({ email: form.email, password: form.password });
      } else {
        await onSignup(form);
      }
      setForm(initialState);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const toggleMode = () => {
    setError('');
    setMode(mode === 'login' ? 'signup' : 'login');
  };

  return (
    <Card
      title={mode === 'login' ? 'Sign in' : 'Create account'}
      subtitle="Secure access for devotees and temple administrators"
      actions={
        <button className="ghost-button" type="button" onClick={toggleMode}>
          {mode === 'login' ? 'Need an account?' : 'Already have an account?'}
        </button>
      }
    >
      <form className="form-grid" onSubmit={submit}>
        {mode === 'signup' ? (
          <label>
            <span>Name</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
        ) : null}
        <label>
          <span>Email</span>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>
        <label>
          <span>Password</span>
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </label>
        {mode === 'signup' ? (
          <label>
            <span>Role</span>
            <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option value="devotee">Devotee</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        ) : null}
        {error ? <p className="error-text">{error}</p> : null}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Working...' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <div className="auth-footer">
        <span>{mode === 'login' ? 'Use your email and password to continue.' : 'Admins can create elevated accounts from this screen.'}</span>
      </div>
    </Card>
  );
};

export default AuthPanel;