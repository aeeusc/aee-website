// src/pages/ResetPassword.jsx
//
// Where the "Reset your password" email lands (added 2026-12-13). The
// token arrives in the URL fragment (#token=...), which browsers never
// send to a server, so it stays out of logs and Referer headers. The page
// checks the link as soon as it opens, so an expired one says so before
// anyone types a new password.
//
// After a successful reset every session and trusted device on the
// account is gone, and the member logs in normally with the new password.

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkResetToken, resetPassword } from '../lib/api';
import { styles } from './authStyles';

function readToken() {
  const hash = window.location.hash.replace(/^#/, '');
  const fromHash = new URLSearchParams(hash).get('token');
  const fromQuery = new URLSearchParams(window.location.search).get('token');
  return (fromHash || fromQuery || '').trim();
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const [token] = useState(readToken);
  const [linkState, setLinkState] = useState(token ? 'checking' : 'invalid'); // checking | valid | invalid
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    // Take the token out of the address bar, so it isn't left in history
    // or shared by someone copying the URL.
    window.history.replaceState(null, '', window.location.pathname);
    checkResetToken(token)
      .then((ok) => { if (!cancelled) setLinkState(ok ? 'valid' : 'invalid'); })
      // Network trouble: let them try anyway; the real submit re-checks.
      .catch(() => { if (!cancelled) setLinkState('valid'); });
    return () => { cancelled = true; };
  }, [token]);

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
      const result = await resetPassword(token, password);
      navigate('/login', { replace: true, state: { notice: result.message } });
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  }

  return (
    <div style={styles.page}>
      <Link to="/login" style={styles.backLink}>← Back to log in</Link>
      <div style={styles.card}>
        <h1 style={styles.heading}>Choose a new password</h1>

        {linkState === 'checking' && (
          <p style={{ ...styles.subheading, margin: 0 }}>Checking your link…</p>
        )}

        {linkState === 'invalid' && (
          <>
            <p style={{ ...styles.subheading, margin: '-8px 0 24px' }} role="alert">
              This reset link has expired or was already used. Links work once, for 30 minutes,
              and only the newest one you asked for works.
            </p>
            <Link to="/forgot-password" style={{ ...styles.pill, ...styles.pillButton, boxSizing: 'border-box' }}>
              Send me a new link
            </Link>
          </>
        )}

        {linkState === 'valid' && (
          <form onSubmit={handleSubmit} style={styles.form}>
            <label style={styles.label}>
              New password
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                autoComplete="new-password"
                autoFocus
              />
            </label>
            <label style={styles.label}>
              Type it again
              <input
                type={showPassword ? 'text' : 'password'}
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
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                style={{ ...styles.checkbox, marginTop: 0 }}
              />
              <span>Show passwords</span>
            </label>
            <p style={{ ...styles.subheading, margin: 0, fontSize: '13px' }}>
              At least 8 characters. Saving signs you out on every other device.
            </p>
            {status === 'error' && <p style={styles.error} role="alert">{errorMessage}</p>}
            <button
              type="submit"
              disabled={status === 'submitting'}
              style={{ ...styles.pill, ...styles.pillButton }}
            >
              {status === 'submitting' ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
