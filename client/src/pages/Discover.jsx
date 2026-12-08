import { Fragment as _Fragment } from 'react';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, Filter, Search, UserRoundPlus, X } from 'lucide-react';
import { request } from '../api';
import { PageHead } from '../components/ui';
export default function Discover() {
  const [query, setQuery] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');
  const [peers, setPeers] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  const [sent, setSent] = useState([]);
  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (subject) params.set('subject', subject);
      if (semester) params.set('semester', semester);
      request(`/peers?${params}`).then(d => {
        setPeers(d.peers);
        setSent(d.peers.filter(p => p.request_sent).map(p => p.id));
        setError('');
      }).catch(e => setError(e.message));
    }, 180);
    return () => clearTimeout(t);
  }, [query, semester, subject]);
  async function connect(id) {
    setBusy(id);
    setError('');
    try {
      await request(`/connections/${id}`, {
        method: 'POST'
      });
      setSent(v => [...v, id]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send request.');
    } finally {
      setBusy(null);
    }
  }
  return <div className="content"><PageHead eyebrow="YOUR CAMPUS · YOUR PEOPLE" title={<_Fragment>{"Find your "}<em>{"study people."}</em></_Fragment>} desc="Everyone has something to teach. Find someone who’s learning what you already know—or knows the thing you’re working on." /><div className="filter-bar"><label className="search-box"><Search size={18} /><input placeholder="Try a subject, name, or department…" value={query} onChange={e => setQuery(e.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={15} /></button>}</label><label className="filter-select"><Filter size={16} /><select value={semester} onChange={e => setSemester(e.target.value)}><option value="">{"Any semester"}</option>{Array.from({
            length: 8
          }, (_, i) => <option value={i + 1} key={i + 1}>{"Semester "}{i + 1}</option>)}</select></label><label className="filter-select"><select value={subject} onChange={e => setSubject(e.target.value)}><option value="">{"Any subject"}</option>{['Algorithms', 'Data Structures', 'Database Systems', 'Operating Systems', 'Computer Networks', 'Machine Learning', 'Web Development', 'Cloud Computing', 'Cybersecurity', 'Linear Algebra', 'Digital Electronics', 'Software Engineering'].map(s => <option key={s}>{s}</option>)}</select></label></div>{error && <div className="notice notice--error">{error}</div>}<div className="result-caption"><span>{peers.length}{" "}{peers.length === 1 ? 'student' : 'students'}{" in your community"}</span><span>{"Good things happen when we compare notes "}<span className="caption-star">{"\u2733"}</span></span></div>{peers.length ? <div className="peer-grid">{peers.map((p, i) => <article className="peer-card" key={p.id}><div className="peer-card__top"><span className={`avatar avatar--large avatar--tone${i % 4 + 1}`}>{p.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><span className="peer-sem">{"SEMESTER "}{p.semester}</span></div><h2>{p.name}</h2><p className="peer-dept">{p.department}</p><p className="peer-bio">{p.bio || 'Still figuring out the best way to explain what they know.'}</p><div className="peer-skills"><div><small>{"CAN HELP WITH"}</small><div className="tag-list">{p.teaches.slice(0, 3).map(s => <span className="tag tag--teach" key={s}>{s}</span>)}</div></div><div><small>{"ALSO LEARNING"}</small><div className="tag-list">{p.interests.slice(0, 3).map(s => <span className="tag" key={s}>{s}</span>)}</div></div></div><div className="peer-card__footer"><span>{p.study_mode}{" \u00B7 "}{p.learning_style}</span><button className={`button ${sent.includes(p.id) ? 'button--sent' : 'button--outline'}`} disabled={busy === p.id || sent.includes(p.id)} onClick={() => void connect(p.id)}>{sent.includes(p.id) ? <_Fragment><Check size={15} />{" Request sent"}</_Fragment> : <_Fragment><UserRoundPlus size={15} />{" "}{busy === p.id ? 'Sending…' : 'Ask to study'}</_Fragment>}</button></div></article>)}</div> : <div className="empty-filter"><div className="empty-state__mark">{"\u2315"}</div><h3>{"No study partners found yet"}</h3><p>{"Try a broader subject or clear one of the filters."}</p><button className="button button--outline" onClick={() => {
        setQuery('');
        setSemester('');
        setSubject('');
      }}>{"Clear filters "}<ArrowRight size={15} /></button></div>}</div>;
}
