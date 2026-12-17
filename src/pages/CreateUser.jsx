// src/pages/CreateUser.jsx
//
// Replaces the old public Signup.jsx. Public self-signup is gone —
// accounts are now created by an admin, who enters a first and last
// name (no password to think up) and gets back a generated username +
// password to relay to the new member directly.
//
// Title and team became dropdowns (not free text) as of 2026-08-11, and
// both were REQUIRED at that point. Team went back to OPTIONAL on
// 2026-08-23 — title is still required. Existing accounts created before
// any of this may have a NULL title/team (never retroactively
// backfilled), which the rest of the app already tolerates.
//
// Required now: first name, last name, USC email, title.
// Optional now: Gmail, design team, LinkedIn, Instagram, personal
// website, and a profile picture (added 2026-08-23).
//
// Requires an admin session — the backend's POST /auth/admin/create-user
// checks req.session server-side and returns 401/403 if you're not
// logged in as an admin, so this page also checks getCurrentUser() on
// load and bounces non-admins to /login rather than showing a form
// that would just fail on submit.
//
// Styled to match Login.jsx (same design tokens/pill button), since
// this replaces Signup.jsx in the same visual slot.

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUser, getCurrentUser } from '../lib/api';
import { fileToSquareDataUrl } from '../lib/imageUpload';

// The design teams a member can be assigned to at creation — kept in
// sync with routes/auth.js's VALID_TEAMS and Members.jsx's TEAMS.
// Added 2026-08-10 to back the Members page's filter-by-team dropdown.
// Was REQUIRED at creation from 2026-08-11; optional again as of
// 2026-08-23, so the "No team" option is back. STEP and TREX added
// 2026-08-12 ("STEP and TREX PM should be real roles and also make them
// real design teams") — those titles already existed, they just had no
// matching team until now.
const TEAMS = ['CWC', 'MECC', 'HCC', 'CHARGED', 'STEP', 'TREX'];

// Preset org titles/roles — added 2026-08-11 per explicit feedback
// ("let's make it so that's mandatory... have a preset title... a
// dropdown instead of typing something in so it's more organized").
// Real org role list received from Kev 2026-08-11, replacing the
// earlier 5-item placeholder. Keep in sync with routes/auth.js's and
// AdminUsers.jsx's matching lists if a title is ever added/renamed.
const TITLES = [
  'Founder & Advisor',
  'Advisor',
  'President',
  'Vice President',
  'Executive Coordinator',
  'Executive Project Director',
  'Director of Outreach',
  'Director of Membership',
  'Director of Finance',
  'Policy Consortium Director',
  'Assistant Policy Consortium Director',
  'Director of Brand',
  'HCC PM',
  'CWC PM',
  'MECC PM',
  'STEP PM',
  'TREX PM',
  'Member',
];

export default function CreateUser() {
  const navigate = useNavigate();
  const [authCheck, setAuthCheck] = useState('checking'); // checking | ok | denied

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [uscEmail, setUscEmail] = useState('');
  const [title, setTitle] = useState('');
  const [team, setTeam] = useState('');
  // Optional — added 2026-08-16 so an admin can pre-fill a new member's
  // social links at creation time instead of leaving them for the
  // member to add themselves later in Profile.jsx. Same fields, same
  // strict-URL validation on the backend (isValidLinkedInUrl/
  // isValidInstagramUrl in routes/auth.js) as the self-edit flow.
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  // Personal website + profile picture — added 2026-08-23, both optional.
  // The photo is center-cropped and compressed in the browser before it
  // is ever sent (see lib/imageUpload.js) — a raw phone photo would blow
  // past the backend's size cap otherwise.
  const [websiteUrl, setWebsiteUrl] = useState('');
  // When the person joined AEE, which is not when this account gets made.
  // Optional: left blank the member card falls back to the account's
  // creation date, which is right for somebody added the week they join
  // and wrong for everyone entered later.
  const [memberSince, setMemberSince] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState(null); // { username, generatedPassword, welcomeEmailSent, days }
  // Email the new member their login details (2026-12-17). On by default:
  // the password is temporary and must be changed at first login.
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((data) => {
        if (data?.user?.is_admin) {
          setAuthCheck('ok');
        } else {
          setAuthCheck('denied');
        }
      })
      .catch(() => setAuthCheck('denied'));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const data = await createUser({
        firstName, lastName, email, uscEmail, title, team,
        linkedinUrl, instagramUrl, websiteUrl, photoDataUrl, memberSince,
        sendWelcomeEmail,
      });
      setStatus('success');
      setResult({
        username: data.username,
        generatedPassword: data.generatedPassword,
        welcomeEmailSent: data.welcomeEmailSent,
        emailRequested: sendWelcomeEmail,
        days: data.tempPasswordDays || 14,
      });
      setFirstName('');
      setLastName('');
      setEmail('');
      setUscEmail('');
      setTitle('');
      setTeam('');
      setLinkedinUrl('');
      setInstagramUrl('');
      setWebsiteUrl('');
      setMemberSince('');
      setPhotoDataUrl('');
      setPhotoError('');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  }

  async function handlePhotoPick(file) {
    setPhotoError('');
    if (!file) return;
    try {
      setPhotoDataUrl(await fileToSquareDataUrl(file));
    } catch (err) {
      setPhotoError(err.message || 'Could not use that image.');
    }
  }

  if (authCheck === 'checking') {
    return <div style={styles.page} />;
  }

  if (authCheck === 'denied') {
    return (
      <div style={styles.page}>
        <Link to="/" style={styles.backLink}>← Back to home</Link>
        <div style={styles.card}>
          <h1 style={styles.heading}>Admin access required</h1>
          <p style={styles.body}>
            You need to be logged in as an admin to create accounts.
          </p>
          <Link to="/login" style={styles.pill}>Go to Log In</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Link to="/" style={styles.backLink}>← Back to home</Link>

      <div style={styles.card}>
        {status === 'success' && result ? (
          <>
            <h1 style={styles.heading}>Account created</h1>
            <p style={styles.body}>
              {result.welcomeEmailSent
                ? 'We emailed these to the new member. '
                : result.emailRequested
                  ? "The email didn't send, so pass these on yourself. "
                  : 'Give these to the new member. '}
              The password is temporary: it works for {result.days} days and
              they choose their own the first time they log in. It is shown
              only once.
            </p>

            <div style={styles.credBox}>
              <div style={styles.credRow}>
                <span style={styles.credLabel}>Username</span>
                <span style={styles.credValue}>{result.username}</span>
              </div>
              <div style={styles.credRow}>
                <span style={styles.credLabel}>Temporary password</span>
                <span style={styles.credValue}>{result.generatedPassword}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => { setStatus('idle'); setResult(null); }}
              style={{ ...styles.pill, ...styles.pillButton }}
            >
              Create another account
            </button>
          </>
        ) : (
          <>
            <h1 style={styles.heading}>Create an account</h1>
            <p style={styles.body}>
              Enter the new member's name, USC email, and title. A username
              and password will be generated automatically.
            </p>

            <form onSubmit={handleSubmit} style={styles.form}>
              {/* Profile picture — optional, added 2026-08-23 ("input
                  field for uploading a pfp for user when creating an
                  account for admins on dashboard"). Shows a live preview
                  so the admin can see the square crop before saving. */}
              <div style={styles.photoRow}>
                <div style={styles.photoPreview}>
                  {photoDataUrl
                    ? <img src={photoDataUrl} alt="Profile preview" style={styles.photoImg} />
                    : <span style={styles.photoEmpty}>No photo</span>}
                </div>
                <div style={styles.photoActions}>
                  <span style={styles.photoLabel}>Profile picture (optional)</span>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => { handlePhotoPick(e.target.files?.[0]); e.target.value = ''; }}
                  />
                  <div style={styles.photoBtnRow}>
                    <button type="button" style={styles.smallBtn} onClick={() => photoInputRef.current?.click()}>
                      {photoDataUrl ? 'Change' : 'Choose image'}
                    </button>
                    {photoDataUrl && (
                      <button type="button" style={styles.smallBtn} onClick={() => setPhotoDataUrl('')}>
                        Remove
                      </button>
                    )}
                  </div>
                  {photoError && <p style={styles.error}>{photoError}</p>}
                </div>
              </div>

              <label style={styles.label}>
                First name
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  style={styles.input}
                  placeholder="Jane"
                />
              </label>

              <label style={styles.label}>
                Last name
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  style={styles.input}
                  placeholder="Doe"
                />
              </label>

              {/* Gmail went back to OPTIONAL 2026-08-23 ("make it so
                  putting a gmail is optional") — the USC address below
                  stays required, so every account still has an email. */}
              <label style={styles.label}>
                Gmail (optional)
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  placeholder="jane@gmail.com"
                />
              </label>

              <label style={styles.label}>
                USC email (@usc.edu)
                <input
                  type="email"
                  required
                  value={uscEmail}
                  onChange={(e) => setUscEmail(e.target.value)}
                  style={styles.input}
                  placeholder="jane@usc.edu"
                />
              </label>

              <label style={styles.label}>
                Title / role
                <select
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ ...styles.input, cursor: 'pointer' }}
                >
                  <option value="" disabled>Select a title…</option>
                  {TITLES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>

              {/* Design team went OPTIONAL 2026-08-23 ("make assigning a
                  design team optional when creating accounts"). The
                  placeholder option is no longer `disabled` — it's now a
                  real, selectable "No team" choice rather than a prompt
                  you're forced to move off of. Title stays required. */}
              <label style={styles.label}>
                Design team (optional)
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  style={{ ...styles.input, cursor: 'pointer' }}
                >
                  <option value="">No team</option>
                  {TEAMS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>

              {/* LinkedIn/Instagram — optional, added 2026-08-16 so an
                  admin can pre-fill a new member's social links (e.g.
                  from what's already on the homepage E-board) instead of
                  leaving them for the member to add themselves later.
                  Same strict format the backend already enforces for a
                  member's own self-edited links in Profile.jsx. */}
              <label style={styles.label}>
                LinkedIn (optional)
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  style={styles.input}
                  placeholder="https://linkedin.com/in/theirname"
                />
              </label>

              <label style={styles.label}>
                Instagram (optional)
                <input
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  style={styles.input}
                  placeholder="https://instagram.com/theirhandle"
                />
              </label>

              <label style={styles.label}>
                Personal website (optional)
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  style={styles.input}
                  placeholder="https://theirsite.com"
                />
              </label>

              <label style={styles.label}>
                Member since (optional)
                <input
                  type="date"
                  value={memberSince}
                  onChange={(e) => setMemberSince(e.target.value)}
                  style={styles.input}
                />
                <span style={styles.hint}>
                  When they joined AEE. Leave blank and their card will show
                  today's date instead, which is usually not what you want for
                  somebody who has been around a while.
                </span>
              </label>

              <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={sendWelcomeEmail}
                  onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                  style={{ marginTop: '3px', width: '16px', height: '16px', flexShrink: 0 }}
                />
                <span>
                  Email them their login details
                  <span style={{ ...styles.hint, display: 'block' }}>
                    Sent to their USC address (and Gmail, if given) with the
                    username and temporary password.
                  </span>
                </span>
              </label>

              {status === 'error' && (
                <p style={styles.error}>{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                style={{ ...styles.pill, ...styles.pillButton }}
              >
                {status === 'submitting' ? 'Creating…' : 'Create Account'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// Design tokens copied directly from Login.jsx / aee_homepage_mock_3.html's
// :root block, so this page matches the rest of the site.
const colors = {
  navy950: '#182032',
  navy900: '#1F3160',
  navy800: '#1C3F94',
  slate: 'rgba(198,228,255,.70)',
  slateLight: 'rgba(198,228,255,.92)',
  ink: '#182032',
  white: '#FFFFFF',
  line: 'rgba(255,255,255,.16)',
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: colors.navy950,
    padding: '24px',
    position: 'relative',
  },
  backLink: {
    position: 'absolute',
    top: '32px',
    left: '40px',
    color: 'rgba(255,255,255,.85)',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: 500,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    border: `1px solid ${colors.line}`,
    background: 'transparent',
    borderRadius: '16px',
    padding: '40px 32px',
  },
  heading: {
    fontFamily: "'League Spartan', 'Libre Franklin', system-ui, sans-serif",
    fontWeight: 700,
    color: colors.white,
    fontSize: '28px',
    letterSpacing: '-.02em',
    marginBottom: '16px',
  },
  body: {
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slateLight,
    fontSize: '15px',
    lineHeight: 1.6,
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slate,
    fontSize: '14px',
  },
  // Sits under a field to say something the label cannot. Smaller and
  // dimmer than the label so it reads as a note rather than a second
  // question.
  hint: {
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '12px',
    lineHeight: 1.5,
    color: colors.slate,
    opacity: .78,
    marginTop: '-2px',
  },
  input: {
    background: 'rgba(255,255,255,.05)',
    border: `1px solid ${colors.line}`,
    borderRadius: '10px',
    padding: '12px 16px',
    color: colors.white,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '15px',
    outline: 'none',
  },
  pill: {
    background: colors.white,
    color: colors.navy950,
    borderRadius: '999px',
    padding: '13px 22px',
    fontSize: '15px',
    fontWeight: 600,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    textDecoration: 'none',
    display: 'inline-block',
    textAlign: 'center',
    border: 'none',
    cursor: 'pointer',
  },
  pillButton: {
    marginTop: '8px',
    width: '100%',
  },
  photoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  photoPreview: {
    width: '72px',
    height: '72px',
    borderRadius: '14px',
    border: `1px solid ${colors.line}`,
    background: 'rgba(255,255,255,.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  photoImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  photoEmpty: {
    fontSize: '11px',
    color: colors.slate,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
  },
  photoActions: { display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 },
  photoLabel: {
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slate,
    fontSize: '14px',
  },
  photoBtnRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  smallBtn: {
    background: 'transparent',
    border: `1px solid ${colors.line}`,
    borderRadius: '9px',
    padding: '7px 14px',
    color: colors.white,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  error: {
    color: '#F87171',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '14px',
    margin: 0,
  },
  credBox: {
    background: 'rgba(255,255,255,.05)',
    border: `1px solid ${colors.line}`,
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  credRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: '12px',
  },
  credLabel: {
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slate,
    fontSize: '13px',
  },
  credValue: {
    fontFamily: "ui-monospace, 'SFMono-Regular', 'Menlo', monospace",
    color: colors.white,
    fontSize: '16px',
    fontWeight: 600,
    wordBreak: 'break-all',
  },
};
