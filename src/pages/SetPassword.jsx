// src/pages/SetPassword.jsx
//
// First login with a temporary password (added 2026-12-17). Accounts made
// by an admin, and passwords an admin resets, start with a generated
// password that has to be replaced before anything else in the portal
// works: the backend answers every other request with
// `password_change_required` until it is (see server.js). Login.jsx sends
// people here when the login response says mustChangePassword, and
// api.js sends them here if they reach any other page first.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { changePassword, getCurrentUser, logout } from '../lib/api';
import { styles } from './authStyles';

export default function SetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const nextPath = (location.state && location.state.next) || '/portal';
  const [checking, setChecking] = useState(true);
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    getCurrentUser()
      .then((data) => {
        // Nothing to do here for an account with its own password.
        if (!data?.user?.must_change_password) navigate(nextPath, { replace: true });
        else setChecking(false);
      })
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate, nextPath]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    if (password.length < 8) {
      setStatus('error');
      setErrorMessage('Use at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setStatus('error');
      setErrorMessage("The two passwords don't match.");
      return;
    }
    setStatus('submitting');
    try {
      await changePassword(current, password);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  }

  if (checking) return <div style={styles.page} />;

  return (
    <div style={styles.page}>
      <button
        type="button"
        onClick={() => logout().finally(() => navigate('/login', { replace: true }))}
        style={{ ...styles.backLink, background: 'none', border: 0, cursor: 'pointer', padding: 0 }}
      >
        ← Log out
      </button>
      <div style={styles.card}>
        <h1 style={styles.heading}>Choose your password</h1>
        <p style={{ ...styles.subheading, margin: '-8px 0 24px' }}>
          You logged in with a temporary password. Pick your own to continue.
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Temporary password
            <input
              type={show ? 'text' : 'password'}
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              style={styles.input}
              autoComplete="current-password"
              autoFocus
            />
          </label>
          <label style={styles.label}>
            New password
            <input
              type={show ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
          </label>
          <label style={styles.label}>
            Type it again
            <input
              type={show ? 'text' : 'password'}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
          </label>
          <label style={{ ...styles.checkboxRow, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
              style={{ ...styles.checkbox, marginTop: 0 }}
            />
            <span>Show passwords</span>
          </label>
          <p style={{ ...styles.subheading, margin: 0, fontSize: '13px' }}>At least 8 characters.</p>
          {status === 'error' && <p style={styles.error} role="alert">{errorMessage}</p>}
          <button
            type="submit"
            disabled={status === 'submitting'}
            style={{ ...styles.pill, ...styles.pillButton }}
          >
            {status === 'submitting' ? 'Saving…' : 'Save and continue'}
          </button>
        </form>
        <p style={{ ...styles.subheading, margin: '20px 0 0', fontSize: '13px' }}>
          Lost the temporary password? <Link to="/forgot-password">Reset it by email</Link>.
        </p>
      </div>
    </div>
  );
}
