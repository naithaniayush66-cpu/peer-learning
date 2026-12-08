import { Fragment as _Fragment } from 'react';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Clock3, Compass, Plus, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { request } from '../api';
import { useAuth } from '../auth';
import { Empty, PageHead } from '../components/ui';
export default function Dashboard() {
  const {
    user
  } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    request('/dashboard').then(setData).catch(e => setError(e.message));
  }, []);
  if (error) return <div className="content"><PageHead eyebrow="YOUR SPACE" title="Welcome back" desc="We couldn’t load your workspace." /><div className="notice notice--error">{error}</div></div>;
  if (!data) return <div className="content"><div className="skeleton skeleton--title" /><div className="skeleton-grid">{[1, 2, 3].map(i => <div className="skeleton" key={i} />)}</div></div>;
  const first = user?.name.split(' ')[0] || 'there';
  return <div className="content"><PageHead eyebrow="YOUR SPACE · OVERVIEW" title={<_Fragment>{"Good to see you, "}{first}<span className="title-period">{"."}</span></_Fragment>} desc="A little progress adds up. Here’s what’s happening with your learning community." action={<Link to="/sessions" className="button button--primary"><Plus size={16} />{" Plan a session"}</Link>} /><div className="stats-row"><article className="stat stat--blue"><div className="stat__top"><span>{"UPCOMING SESSIONS"}</span><CalendarDays size={17} /></div><strong>{data.stats.upcoming}</strong><p>{data.stats.upcoming === 1 ? 'session on your calendar' : 'sessions on your calendar'}</p></article><article className="stat stat--yellow"><div className="stat__top"><span>{"STUDY CONNECTIONS"}</span><UsersRound size={17} /></div><strong>{data.stats.connections}</strong><p>{"people learning alongside you"}</p></article><article className="stat stat--paper"><div className="stat__top"><span>{"SUBJECTS IN YOUR PROFILE"}</span><BookOpen size={17} /></div><strong>{data.stats.subjects}</strong><p>{"topics you want to learn"}</p></article></div><section className="dashboard-grid"><div className="section-panel sessions-panel"><div className="panel-heading"><div><p className="eyebrow">{"ON THE CALENDAR"}</p><h2>{"Your next sessions"}</h2></div><Link to="/sessions" className="text-link">{"All sessions "}<ArrowRight size={15} /></Link></div>{data.upcomingSessions.length ? <div className="session-list">{data.upcomingSessions.map(s => <article className="session-row" key={s.id}><div className="date-block"><b>{new Date(s.starts_at).toLocaleDateString(undefined, {
                  day: '2-digit'
                })}</b><span>{new Date(s.starts_at).toLocaleDateString(undefined, {
                  month: 'short'
                }).toUpperCase()}</span></div><div className="session-row__main"><span className="subject-label">{s.subject}</span><h3>{s.title}</h3><p>{"with "}{s.host_name}{" "}<span>{"\u00B7"}</span>{" "}{s.mode}</p></div><span className="session-status session-status--booked">{s.status}</span></article>)}</div> : <Empty title="Nothing on your calendar yet" description="Join a session or plan one around a topic you’re working on." action={<Link to="/sessions" className="button button--outline">{"Browse sessions "}<ArrowRight size={15} /></Link>} />}</div><aside className="community-panel"><div className="panel-heading"><div><p className="eyebrow">{"A GOOD MATCH STARTS HERE"}</p><h2>{"People to meet"}</h2></div><Link to="/discover" className="round-arrow" aria-label="Find more peers"><ArrowUpRight size={17} /></Link></div><p className="community-panel__desc">{"Students who might know the thing you\u2019re learning."}</p><div className="mini-people">{data.suggestedPeers.map((p, i) => <Link to="/discover" className="mini-person" key={p.id}><span className={`avatar avatar--tone${i + 1}`}>{p.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><span className="mini-person__text"><b>{p.name}</b><small>{p.department}{" \u00B7 Sem "}{p.semester}</small></span><ArrowRight size={15} /></Link>)}</div><Link to="/discover" className="community-link"><Compass size={15} />{" Find the right study partner"}</Link></aside></section><section className="activity-strip"><div><Clock3 size={18} /><b>{"Open study sessions"}</b><span>{"Join an upcoming session hosted by a classmate."}</span></div><Link to="/sessions" className="text-link">{"See what\u2019s open "}<ArrowRight size={15} /></Link></section></div>;
}
