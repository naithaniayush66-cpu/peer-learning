import { Fragment as _Fragment } from 'react';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, Pencil, Save, Settings as SettingsIcon, X } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../auth';
import { Button, PageHead } from '../components/ui';
const subjects = ['Data Structures', 'Algorithms', 'Database Systems', 'Operating Systems', 'Computer Networks', 'Machine Learning', 'Web Development', 'Mobile Apps', 'Cloud Computing', 'Cybersecurity', 'Linear Algebra', 'Digital Electronics', 'Software Engineering'];
const times = ['Weekday mornings', 'Weekday evenings', 'Weekend mornings', 'Weekend evenings'];
export default function Profile({
  settings = false
}) {
  const {
    user,
    refresh
  } = useAuth();
  const [edit, setEdit] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [f, setF] = useState({
    name: '',
    university: '',
    department: '',
    semester: 1,
    bio: '',
    role: 'both',
    interests: [],
    teaches: [],
    learningStyle: 'hands-on',
    studyMode: 'hybrid',
    availability: []
  });
  useEffect(() => {
    if (user) setF({
      name: user.name,
      university: user.university,
      department: user.department,
      semester: user.semester,
      bio: user.bio,
      role: user.role,
      interests: user.interests,
      teaches: user.teaches,
      learningStyle: user.learning_style,
      studyMode: user.study_mode,
      availability: user.availability
    });
  }, [user]);
  function toggle(key, v) {
    setF(prev => ({
      ...prev,
      [key]: prev[key].includes(v) ? prev[key].filter(x => x !== v) : [...prev[key], v]
    }));
  }
  async function save(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await request('/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          ...f,
          semester: Number(f.semester)
        })
      });
      await refresh();
      setMessage('Your changes are saved.');
      setEdit(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  }
  const initials = user?.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'PL';
  return <div className="content"><PageHead eyebrow={settings ? 'YOUR PREFERENCES' : 'YOUR CAMPUS IDENTITY'} title={settings ? <_Fragment>{"Settings"}<span className="title-period">{"."}</span></_Fragment> : <_Fragment>{"A little about "}<em>{"you."}</em></_Fragment>} desc={settings ? 'Keep your study preferences up to date so it’s easier to find the right people.' : 'Give classmates a feel for what you know, what you’re learning, and how you like to study.'} action={!edit && <Button kind="outline" onClick={() => setEdit(true)}><Pencil size={15} />{" Edit profile"}</Button>} />{message && <div className="notice notice--success"><Check size={16} />{message}<button onClick={() => setMessage('')} aria-label="Dismiss"><X size={14} /></button></div>}{error && <div className="notice notice--error">{error}</div>}{!edit ? <div className="profile-layout"><section className="profile-main"><div className="profile-banner"><span className="profile-banner__star">{"\u2733"}</span><span className="profile-banner__label">{"GOOD THINGS HAPPEN WHEN WE COMPARE NOTES"}</span></div><div className="profile-card"><div className="profile-intro"><span className="avatar avatar--profile">{initials}</span><div><h2>{user?.name}</h2><p>{user?.department || 'Student'}{" \u00B7 Semester "}{user?.semester}</p><p>{user?.university}</p></div><span className="role-badge">{user?.role}</span></div><p className="profile-bio">{user?.bio || 'Your story is still a blank page. Add a little about yourself so your next study buddy knows where to start.'}</p><div className="profile-rule" /><div className="profile-subjects"><div><p className="eyebrow">{"I\u2019D LOVE TO LEARN"}</p><div className="tag-list">{user?.interests.length ? user.interests.map(s => <span className="tag" key={s}>{s}</span>) : <span className="muted">{"Add a few topics you are curious about."}</span>}</div></div><div><p className="eyebrow">{"I CAN HELP WITH"}</p><div className="tag-list">{user?.teaches.length ? user.teaches.map(s => <span className="tag tag--teach" key={s}>{s}</span>) : <span className="muted">{"Share a topic you feel confident teaching."}</span>}</div></div></div></div></section><aside className="profile-aside"><div className="profile-side-card"><div className="side-icon"><SettingsIcon size={18} /></div><p className="eyebrow">{"YOUR STUDY STYLE"}</p><h3>{(user?.learning_style || 'hands-on').replace('-', ' ')}</h3><span>{"Learning style"}</span><div className="side-divider" /><h3>{(user?.study_mode || 'hybrid').replace('-', ' ')}</h3><span>{"Session preference"}</span></div><div className="profile-tip"><span>{"\u2733"}</span><p><b>{"Your profile helps the right people find you."}</b><br />{"A few honest details make for better study sessions."}</p><button onClick={() => setEdit(true)}>{"Make it yours "}<ArrowRight size={14} /></button></div></aside></div> : <form className="profile-edit" onSubmit={save}><section className="edit-section"><div className="edit-section__head"><span>{"01"}</span><div><h2>{"The basics"}</h2><p>{"Help classmates put a name to a face."}</p></div></div><div className="edit-grid"><label className="field">{"Your name"}<input required minLength={2} value={f.name} onChange={e => setF({
              ...f,
              name: e.target.value
            })} /></label><label className="field">{"University"}<input value={f.university} onChange={e => setF({
              ...f,
              university: e.target.value
            })} /></label><label className="field">{"Department"}<input value={f.department} onChange={e => setF({
              ...f,
              department: e.target.value
            })} /></label><label className="field">{"Semester"}<select value={f.semester} onChange={e => setF({
              ...f,
              semester: Number(e.target.value)
            })}>{Array.from({
                length: 12
              }, (_, i) => <option value={i + 1} key={i + 1}>{"Semester "}{i + 1}</option>)}</select></label><label className="field edit-grid__wide">{"A little about you"}<textarea rows={3} maxLength={500} placeholder="What are you studying? What do you enjoy explaining?" value={f.bio} onChange={e => setF({
              ...f,
              bio: e.target.value
            })} /><small>{f.bio.length}{"/500"}</small></label></div></section><section className="edit-section"><div className="edit-section__head"><span>{"02"}</span><div><h2>{"Subjects to trade"}</h2><p>{"Choose a few you\u2019re learning and a few you can teach."}</p></div></div><div className="chip-field"><b>{"I\u2019d like to learn "}<small>{"Choose all that apply"}</small></b><div className="chips">{subjects.map(s => <button type="button" onClick={() => toggle('interests', s)} className={f.interests.includes(s) ? 'chip chip--on' : 'chip'} key={`i${s}`}>{f.interests.includes(s) && <Check size={13} />}{" "}{s}</button>)}</div></div><div className="chip-field"><b>{"I can help with "}<small>{"Make room for what you know"}</small></b><div className="chips">{subjects.map(s => <button type="button" onClick={() => toggle('teaches', s)} className={f.teaches.includes(s) ? 'chip chip--on' : 'chip'} key={`t${s}`}>{f.teaches.includes(s) && <Check size={13} />}{" "}{s}</button>)}</div></div></section><section className="edit-section"><div className="edit-section__head"><span>{"03"}</span><div><h2>{"How you like to study"}</h2><p>{"Little preferences make a big difference in a good match."}</p></div></div><div className="edit-grid"><label className="field">{"Learning style"}<select value={f.learningStyle} onChange={e => setF({
              ...f,
              learningStyle: e.target.value
            })}><option value="visual">{"Visual \u00B7 diagrams and walkthroughs"}</option><option value="reading">{"Reading \u00B7 notes and written explanations"}</option><option value="hands-on">{"Hands-on \u00B7 solving problems"}</option><option value="discussion">{"Discussion \u00B7 talking ideas through"}</option></select></label><label className="field">{"Session format"}<select value={f.studyMode} onChange={e => setF({
              ...f,
              studyMode: e.target.value
            })}><option value="online">{"Online"}</option><option value="in-person">{"In person"}</option><option value="hybrid">{"Either works"}</option></select></label></div><div className="chip-field"><b>{"When you\u2019re usually free"}</b><div className="chips">{times.map(t => <button type="button" onClick={() => toggle('availability', t)} className={f.availability.includes(t) ? 'chip chip--on' : 'chip'} key={t}>{f.availability.includes(t) && <Check size={13} />}{" "}{t}</button>)}</div></div></section><div className="edit-footer"><Button kind="text" type="button" onClick={() => setEdit(false)}>{"Cancel"}</Button><Button type="submit" disabled={busy}><Save size={15} />{busy ? 'Saving…' : 'Save changes'}</Button></div></form>}</div>;
}
