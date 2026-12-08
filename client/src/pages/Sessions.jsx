import { Fragment as _Fragment } from 'react';
import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock3, Plus, Search, Video, X } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../auth';
import { Button, Empty, PageHead } from '../components/ui';
const localDate = () => {
  const d = new Date(Date.now() + 86400000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const niceDate = v => new Date(v).toLocaleString(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit'
});
export default function Sessions() {
  const {
    user
  } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    subject: '',
    title: '',
    description: '',
    startsAt: localDate(),
    duration: '60',
    mode: 'online'
  });
  async function load() {
    const p = new URLSearchParams();
    if (filter) p.set('status', filter);
    if (query) p.set('q', query);
    try {
      const d = await request(`/sessions?${p}`);
      setSessions(d.sessions);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load sessions.');
    }
  }
  useEffect(() => {
    void load();
  }, [filter, query]);
  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          startsAt: new Date(form.startsAt).toISOString(),
          duration: Number(form.duration)
        })
      });
      setShow(false);
      setSuccess('Your session is live. Classmates can find and join it.');
      setForm({
        ...form,
        title: '',
        description: ''
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create session.');
    } finally {
      setBusy(false);
    }
  }
  async function act(s) {
    setError('');
    setSuccess('');
    try {
      if (s.host_id === user?.id) {
        await request(`/sessions/${s.id}`, {
          method: 'DELETE'
        });
        setSuccess('Session cancelled.');
      } else {
        await request(`/sessions/${s.id}/join`, {
          method: 'POST'
        });
        setSuccess('You’re in. This session is now on your calendar.');
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the session.');
    }
  }
  return <div className="content"><PageHead eyebrow="MAKE TIME TO LEARN" title={<_Fragment>{"Study sessions"}<span className="title-period">{"."}</span></_Fragment>} desc="Find a session that fits your week, or host one and share what you know." action={<Button onClick={() => setShow(true)}><Plus size={16} />{" Host a session"}</Button>} /><div className="session-toolbar"><div className="tabs">{[['', 'Everything'], ['open', 'Open'], ['booked', 'Booked']].map(([key, label]) => <button className={filter === key ? 'tab tab--active' : 'tab'} onClick={() => setFilter(key)} key={key}>{label}</button>)}</div><label className="search-box search-box--compact"><Search size={16} /><input placeholder="Search sessions" value={query} onChange={e => setQuery(e.target.value)} /></label></div>{error && <div className="notice notice--error">{error}</div>}{success && <div className="notice notice--success"><Check size={16} />{success}<button onClick={() => setSuccess('')} aria-label="Dismiss"><X size={14} /></button></div>}{sessions.length ? <div className="session-cards">{sessions.map(s => <article className="session-card" key={s.id}><div className="session-card__stripe" /><div className="session-card__body"><div className="session-card__meta"><span className="subject-label">{s.subject}</span><span className={`status-pill status-pill--${s.status}`}>{s.status}</span></div><h2>{s.title}</h2><p className="session-card__desc">{s.description || 'A peer-led session to work through this topic together.'}</p><div className="session-card__info"><span><CalendarDays size={15} />{niceDate(s.starts_at)}</span><span><Clock3 size={15} />{s.duration}{" min"}</span><span><Video size={15} />{s.mode}</span></div><div className="session-card__bottom"><span>{"Hosted by "}<b>{s.host_name}{s.host_id === user?.id ? ' (you)' : ''}</b></span>{s.status === 'open' && <button className="button button--outline button--small" onClick={() => void act(s)}>{s.host_id === user?.id ? 'Cancel session' : 'Join session'}{" "}<ArrowRight size={14} /></button>}{s.status === 'booked' && <span className="booked-label"><Check size={14} />{" "}{s.learner_name === user?.name ? 'You’re attending' : `With ${s.learner_name || 'a classmate'}`}</span>}</div></div></article>)}</div> : <Empty title={filter === 'open' ? 'No open sessions right now' : 'No sessions match that search'} description={filter === 'open' ? 'Start a session and give someone a good explanation.' : 'Try a different search, or host a session of your own.'} action={<Button kind="outline" onClick={() => setShow(true)}><Plus size={15} />{" Host a session"}</Button>} />}{show && <div className="modal-backdrop" onMouseDown={e => {
      if (e.target === e.currentTarget) setShow(false);
    }}><section className="modal" aria-labelledby="modal-title"><header className="modal-head"><div><p className="eyebrow">{"PASS IT ON"}</p><h2 id="modal-title">{"Host a study session"}</h2><p>{"Make space for a good question and a clear explanation."}</p></div><button className="icon-btn" onClick={() => setShow(false)} aria-label="Close"><X /></button></header><form className="form" onSubmit={create}><label className="field">{"Session title"}<input required minLength={3} maxLength={120} placeholder="e.g. Let’s make graph traversal click" value={form.title} onChange={e => setForm({
              ...form,
              title: e.target.value
            })} /></label><label className="field">{"Subject"}<input required minLength={2} placeholder="e.g. Algorithms" value={form.subject} onChange={e => setForm({
              ...form,
              subject: e.target.value
            })} /></label><label className="field">{"What will you cover?"}<textarea rows={3} maxLength={600} placeholder="A sentence about what people can expect…" value={form.description} onChange={e => setForm({
              ...form,
              description: e.target.value
            })} /></label><div className="form-grid"><label className="field">{"Date and time"}<input required type="datetime-local" min={localDate()} value={form.startsAt} onChange={e => setForm({
                ...form,
                startsAt: e.target.value
              })} /></label><label className="field">{"Length"}<select value={form.duration} onChange={e => setForm({
                ...form,
                duration: e.target.value
              })}><option value="30">{"30 minutes"}</option><option value="45">{"45 minutes"}</option><option value="60">{"1 hour"}</option><option value="90">{"1.5 hours"}</option><option value="120">{"2 hours"}</option></select></label></div><label className="field">{"How will you meet?"}<select value={form.mode} onChange={e => setForm({
              ...form,
              mode: e.target.value
            })}><option value="online">{"Online"}</option><option value="in-person">{"In person"}</option><option value="hybrid">{"Either works"}</option></select></label>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><Button kind="text" type="button" onClick={() => setShow(false)}>{"Cancel"}</Button><Button type="submit" disabled={busy}>{busy ? 'Publishing…' : 'Publish session'}{" "}<ArrowRight size={15} /></Button></div></form></section></div>}</div>;
}
