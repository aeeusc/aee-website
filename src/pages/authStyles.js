// src/pages/authStyles.js
//
// The login page's styles, moved out of Login.jsx on 2026-12-13 so the
// forgot-password and reset-password pages can share them (a component
// file that also exports constants breaks Vite's fast refresh).

// Design tokens copied directly from aee_homepage_mock_3.html's :root
// block — kept identical to Signup.jsx so the two pages feel like one
// consistent flow.
export const colors = {
  navy950: '#182032',
  navy900: '#1F3160',
  navy800: '#1C3F94',
  slate: 'rgba(198,228,255,.70)',
  slateLight: 'rgba(198,228,255,.92)',
  ink: '#182032',
  white: '#FFFFFF',
  line: 'rgba(255,255,255,.16)',
};

export const styles = {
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
    marginBottom: '24px',
  },
  subheading: {
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slate,
    fontSize: '14px',
    lineHeight: 1.6,
    margin: '-16px 0 24px',
  },
  strong: {
    color: colors.slateLight,
    fontWeight: 600,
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
  // Wide letter spacing and a monospaced face so six digits read as six
  // discrete characters rather than a number — much easier to check
  // against an email at a glance. paddingLeft matches the letter-spacing
  // so the text stays optically centered (letter-spacing adds a trailing
  // gap after the last character, which otherwise pulls it left).
  codeInput: {
    fontFamily: "ui-monospace, 'SFMono-Regular', 'Courier New', monospace",
    fontSize: '26px',
    letterSpacing: '12px',
    textAlign: 'center',
    paddingLeft: '12px',
    fontWeight: 600,
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slateLight,
    fontSize: '14px',
    lineHeight: 1.5,
    cursor: 'pointer',
  },
  checkbox: {
    marginTop: '2px',
    width: '16px',
    height: '16px',
    accentColor: colors.white,
    cursor: 'pointer',
    flexShrink: 0,
  },
  optionsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
    marginTop: '-4px',
  },
  smallLink: {
    color: colors.slateLight,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '14px',
    textDecoration: 'underline',
  },
  hint: {
    display: 'block',
    color: colors.slate,
    fontSize: '12.5px',
    marginTop: '2px',
  },
  passwordWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  passwordInput: {
    width: '100%',
    paddingRight: '44px',
    boxSizing: 'border-box',
  },
  eyeButton: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.slate,
    cursor: 'pointer',
    lineHeight: 0,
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
  pillDisabled: {
    opacity: 0.5,
    cursor: 'default',
  },
  codeFooter: {
    marginTop: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  linkButton: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: colors.slateLight,
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '13.5px',
    textDecoration: 'underline',
    cursor: 'pointer',
  },
  linkButtonDisabled: {
    color: colors.slate,
    textDecoration: 'none',
    cursor: 'default',
  },
  dot: {
    color: colors.slate,
    fontSize: '13.5px',
  },
  error: {
    color: '#F87171',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '14px',
    margin: 0,
  },
  notice: {
    color: '#5E8DFF',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    fontSize: '14px',
    margin: 0,
  },
  footerText: {
    marginTop: '24px',
    fontFamily: "'Libre Franklin', -apple-system, sans-serif",
    color: colors.slate,
    fontSize: '14px',
    textAlign: 'center',
  },
  inlineLink: {
    color: colors.white,
    textDecoration: 'underline',
  },
};
