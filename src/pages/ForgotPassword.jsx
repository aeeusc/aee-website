// src/pages/ForgotPassword.jsx
//
// "Forgot password?" from the login page (added 2026-12-13). Takes a
// username or email and asks the backend to email a reset link. The
// answer is the same whether or not the account exists, so this page
// says the same thing either way; see POST /auth/forgot-password.

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestPasswordReset } from '../lib/api';
import { styles } from './authStyles';

export default function ForgotPassword() {
  const location = useLocation();
  // Carried over from the login form, so nobody types it twice.
  const [identifier, setIdentifier] = useState((location.state && location.state.identifier) || '');
  const [status, setStatus] = useState('idle'); // idle | submitting | sent | error
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');
    try {
      const result = await requestPasswordReset(identifier);
      setStatus('sent');
      setMessage(result.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  }

  return (
    <div style={styles.page}>
      <Link to="/login" style={styles.backLink}>← Back to log in</Link>
      <div style={styles.card}>
        <h1 style={styles.heading}>Reset your password</h1>
        {status === 'sent' ? (
          <>
            <p style={{ ...styles.subheading, margin: '-8px 0 24px' }} role="status">{message}</p>
            <p style={{ ...styles.subheading, margin: '0 0 24px' }}>
              The link expires in 30 minutes. It goes to the USC address and the personal email on
              your account. If nothing arrives, check the spelling and try again, or ask an admin.
            </p>
            <Link to="/login" style={{ ...styles.pill, ...styles.pillButton, boxSizing: 'border-box' }}>
              Back to log in
            </Link>
          </>
        ) : (
          <>
            <p style={{ ...styles.subheading, margin: '-8px 0 24px' }}>
              Enter your username or either email on your account and we&apos;ll send you a link to choose a new password.
            </p>
            <form onSubmit={handleSubmit} style={styles.form}>
              <label style={styles.label}>
                Username or email
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  style={styles.input}
                  placeholder="your.username"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              {status === 'error' && <p style={styles.error} role="alert">{message}</p>}
              <button
                type="submit"
                disabled={status === 'submitting'}
                style={{ ...styles.pill, ...styles.pillButton }}
              >
                {status === 'submitting' ? 'Sending…' : 'Email me a reset link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
