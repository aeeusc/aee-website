// src/components/TaskOverview.jsx
//
// Admin dashboard panel: what's in progress, what's coming up, and when
// it's due, across every member. Added 2026-12-01 with the backend's
// twice-weekly task digests (see aee-backend digests.js) — the same data
// the digests are built from, so what an admin sees here is what members
// and the president get emailed.
//
// Also lets an admin preview any member's digest (or the president's
// roll-up) and send one to their own inbox to check it.

import { useEffect, useState } from 'react';
import { getTaskOverview, previewDigest, sendTestDigest } from '../lib/api';
import './TaskOverview.css';

const MODE_LABEL = {
  live: 'Live: members and the president receive digests',
  test: 'Test mode: every digest goes to the test address only',
  'dry-run': 'Not sending yet: scheduled runs are logged only',
};

function fmtDue(value) {
  if (!value) return 'No due date';
  const d = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - today) / 86400000);
  const date = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  if (days === 0) return `Today · ${date}`;
  if (days === 1) return `Tomorrow · ${date}`;
  if (days < 0) return `${-days}d late · ${date}`;
  return date;
}

function TaskList({ title, tone, tasks, empty }) {
  return (
    <section className={`to-col to-${tone}`}>
      <h3 className="to-col-title">{title} <span className="to-count">{tasks.length}</span></h3>
      {tasks.length === 0 ? (
        <p className="to-empty">{empty}</p>
      ) : (
        <ul className="to-list">
          {tasks.map((t) => (
            <li key={t.id} className="to-item">
              <span className="to-item-title">{t.title}</span>
              <span className="to-item-meta">
                {t.assignee} · {tone === 'done' ? `done ${fmtDue(t.done_at).replace(/^.* · /, '')}` : fmtDue(t.due_date)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function TaskOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null); // { title, subject, html }
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    getTaskOverview().then(setData).catch((e) => setError(e.message));
  }, []);

  async function openPreview(userId, name) {
    setNotice('');
    try {
      const p = await previewDigest(userId);
      setPreview({ title: userId ? `${name}'s digest` : 'President roll-up', userId, ...p });
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function sendTest(userId) {
    setBusy(String(userId || 'rollup'));
    setNotice('');
    try {
      const r = await sendTestDigest(userId);
      setNotice(`Test sent to ${r.sentTo}.`);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy('');
    }
  }

  if (error) {
    return <div className="to-panel"><p className="to-error">Couldn't load the task overview: {error}</p></div>;
  }
  if (!data) {
    return <div className="to-panel"><p className="to-empty">Loading task overview…</p></div>;
  }

  const { totals, digests } = data;
  const people = data.people.filter((p) => p.counts.overdue + p.counts.thisWeek + p.counts.later
    + p.counts.noDate + p.counts.completed + p.counts.notes > 0);

  return (
    <div className="to-panel">
      <div className="to-head">
        <div>
          <h2 className="to-title">Task overview</h2>
          <p className="to-sub">Everything assigned across the team, by when it's due.</p>
        </div>
      </div>

      <div className="to-stats">
        <div className="to-stat to-overdue"><b>{totals.overdue}</b><span>Overdue</span></div>
        <div className="to-stat to-week"><b>{totals.thisWeek}</b><span>Due in 7 days</span></div>
        <div className="to-stat"><b>{totals.later}</b><span>Coming later</span></div>
        <div className="to-stat"><b>{totals.noDate}</b><span>No due date</span></div>
        <div className="to-stat to-done"><b>{totals.completed}</b><span>Finished this week</span></div>
      </div>

      <div className="to-cols">
        <TaskList title="Overdue" tone="overdue" tasks={data.overdue} empty="Nothing overdue." />
        <TaskList title="Due in the next 7 days" tone="week" tasks={data.thisWeek} empty="Nothing due this week." />
        <TaskList title="Coming up" tone="later" tasks={[...data.later, ...data.noDate]} empty="Nothing else scheduled." />
      </div>

      <h3 className="to-section-title">By person</h3>
      <div className="to-table-wrap">
        <table className="to-table">
          <thead>
            <tr>
              <th>Member</th><th>Overdue</th><th>This week</th><th>Later</th><th>Done</th><th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {people.length === 0 && (
              <tr><td colSpan={6} className="to-empty">No tasks assigned yet.</td></tr>
            )}
            {people.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.name}
                  {p.title && <span className="to-role">{p.title}</span>}
                  {!p.hasEmail && <span className="to-warn">No email on file</span>}
                </td>
                <td className={p.counts.overdue ? 'to-num-overdue' : ''}>{p.counts.overdue}</td>
                <td className={p.counts.thisWeek ? 'to-num-week' : ''}>{p.counts.thisWeek}</td>
                <td>{p.counts.later + p.counts.noDate}</td>
                <td>{p.counts.completed}</td>
                <td className="to-actions">
                  <button type="button" className="to-link" onClick={() => openPreview(p.id, p.name)}>Preview email</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="to-digest">
        <h3 className="to-section-title">Email digests</h3>
        <p className="to-sub">
          {digests.schedule}. Each member gets their own tasks; {digests.rollupTo.join(', ')} gets the team roll-up.
        </p>
        <p className={`to-mode to-mode-${digests.mode}`}>{MODE_LABEL[digests.mode]}</p>
        {!digests.configured && (
          <p className="to-warn-block">The schedule isn't connected yet (DIGEST_CRON_SECRET is not set on the server).</p>
        )}
        <div className="to-digest-actions">
          <button type="button" className="to-btn" onClick={() => openPreview(null)}>Preview president roll-up</button>
          <button type="button" className="to-btn to-btn-ghost" disabled={busy === 'rollup'} onClick={() => sendTest(null)}>
            {busy === 'rollup' ? 'Sending…' : 'Email me the roll-up'}
          </button>
        </div>
        {notice && <p className="to-notice">{notice}</p>}
        {digests.recentRuns.length > 0 && (
          <ul className="to-runs">
            {digests.recentRuns.map((r) => (
              <li key={r.slot}>
                {new Date(r.ran_at).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                {' · '}{r.mode}{' · '}{r.sent_count} sent{r.failed_count ? `, ${r.failed_count} failed` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>

      {preview && (
        <div className="to-modal" role="dialog" aria-modal="true" aria-label={preview.title} onClick={() => setPreview(null)}>
          <div className="to-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="to-modal-head">
              <div>
                <div className="to-modal-title">{preview.title}</div>
                <div className="to-modal-subject">Subject: {preview.subject}</div>
              </div>
              <button type="button" className="to-link" onClick={() => setPreview(null)}>Close</button>
            </div>
            <iframe title="Email preview" className="to-frame" sandbox="" srcDoc={preview.html} />
            <div className="to-modal-foot">
              <button
                type="button"
                className="to-btn"
                disabled={busy === String(preview.userId || 'rollup')}
                onClick={() => sendTest(preview.userId || null)}
              >
                {busy === String(preview.userId || 'rollup') ? 'Sending…' : 'Email this to me'}
              </button>
              {notice && <span className="to-notice">{notice}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
