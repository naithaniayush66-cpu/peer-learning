import { useEffect, useState } from 'react';
import { Check, Inbox, X } from 'lucide-react';
import { request } from '../api';
import { PageHead, Empty } from '../components/ui';

export default function Connections() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  async function load() {
    try { const data = await request('/connections'); setItems(data.connections); setError(''); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => { void load(); }, []);
  async function respond(id, action) {
    setBusy(id); setError('');
    try { await request(`/connections/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) }); await load(); }
    catch (e) { setError(e.message); }
    finally { setBusy(null); }
  }
  const received = items.filter(x => x.direction === 'received' && x.status === 'pending');
  const sent = items.filter(x => x.direction === 'sent');
  const accepted = items.filter(x => x.status === 'accepted');
  return <div className="content"><PageHead eyebrow="LEARN ALONGSIDE EACH OTHER" title={<>Study connections<span className="title-period">.</span></>} desc="Review requests from classmates and keep track of people you have reached out to." />{error && <div className="notice notice--error">{error}</div>}<section className="section-panel" style={{ minHeight: 0, marginBottom: 16 }}><div className="panel-heading"><div><p className="eyebrow">INCOMING</p><h2>Requests to study</h2></div><Inbox color="var(--brand)" /></div>{received.length ? <div className="session-list">{received.map(x => <article className="session-row" key={x.id}><span className="avatar">{x.from_name.split(' ').map(n => n[0]).slice(0,2).join('')}</span><div className="session-row__main"><h3>{x.from_name}</h3><p>Sent a study request</p></div><button className="button button--primary button--small" disabled={busy === x.id} onClick={() => void respond(x.id,'accept')}><Check size={14}/>Accept</button><button className="button button--outline button--small" disabled={busy === x.id} onClick={() => void respond(x.id,'reject')}><X size={14}/>Decline</button></article>)}</div> : <Empty title="No requests waiting" description="When a classmate asks to study, you can respond here." />}</section><section className="section-panel" style={{ minHeight: 0 }}><div className="panel-heading"><div><p className="eyebrow">YOUR NETWORK</p><h2>Sent requests and connections</h2></div></div>{accepted.length || sent.length ? <div className="session-list">{[...accepted,...sent.filter(x=>x.status!=='accepted')].map(x => <article className="session-row" key={x.id}><span className="avatar">{(x.direction==='sent'?x.to_name:x.from_name).split(' ').map(n => n[0]).slice(0,2).join('')}</span><div className="session-row__main"><h3>{x.direction==='sent'?x.to_name:x.from_name}</h3><p>{x.status==='accepted'?'You are connected':x.status==='pending'?'Waiting for a reply':'Request declined'}</p></div><span className={`status-pill status-pill--${x.status==='accepted'?'booked':'open'}`}>{x.status}</span></article>)}</div> : <Empty title="Your connections will show up here" description="Find classmates in peer discovery and send a study request." />}</section></div>;
}
