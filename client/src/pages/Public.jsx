import { Fragment as _Fragment } from 'react';
import { useState } from 'react';
import { ArrowRight, BookOpen, Check, CircleHelp, Handshake, Sparkles, UsersRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import Logo from '../components/ui';
export default function Landing() {
  return <div className="landing"><header className="landing-nav"><Logo /><nav><a href="#how-it-works">{"How it works"}</a><a href="#community">{"Our community"}</a></nav><div className="landing-nav__actions"><Link to="/login" className="nav-login">{"Sign in"}</Link><Link to="/register" className="button button--primary">{"Join campus "}<ArrowRight size={16} /></Link></div></header><main><section className="hero"><div className="hero__copy"><span className="eyebrow eyebrow--pill"><span className="live-dot" />{" A better way to study together"}</span><h1>{"Everyone knows something someone else is "}<em>{"stuck on."}</em></h1><p>{"Trade what you know for what you want to learn. Find study partners who get your classes, your campus, and your late-night \u201Cwait, why?\u201D moments."}</p><div className="hero__actions"><Link className="button button--primary button--large" to="/register">{"Find your study people "}<ArrowRight size={17} /></Link><Link className="hero__signin" to="/login">{"Already have an account? Sign in"}</Link></div><div className="hero__social"><div className="avatar-stack"><span className="avatar avatar--a">{"A"}</span><span className="avatar avatar--b">{"M"}</span><span className="avatar avatar--c">{"R"}</span><span className="avatar avatar--d">{"N"}</span></div><span><b>{"Students helping students"}</b><small>{"One good explanation can change everything."}</small></span></div></div><div className="hero-art" aria-label="Illustration of students sharing ideas"><div className="art-grid" /><div className="art-note art-note--top"><span>{"\u2197"}</span>{" learn something new"}</div><div className="art-circle art-circle--blue"><span className="art-word">{"TEACH"}</span><span className="art-micro">{"what you know"}</span></div><div className="art-circle art-circle--yellow"><span className="art-word">{"LEARN"}</span><span className="art-micro">{"what you need"}</span></div><div className="art-join"><Handshake size={24} /><b>{"Peers"}</b></div><div className="art-note art-note--bottom"><span className="art-star">{"\u2733"}</span>{" same campus, new perspective"}</div><span className="art-doodle">{"\u2733"}</span></div></section><section className="ticker"><span>{"GOOD STUDY SESSIONS START WITH A GOOD MATCH"}</span><i>{"\u2733"}</i><span>{"EXPLAIN IT. GET IT. PASS IT ON."}</span><i>{"\u2733"}</i><span>{"YOUR CAMPUS KNOWS MORE TOGETHER"}</span></section><section className="how-section" id="how-it-works"><div className="section-intro"><p className="eyebrow">{"A LITTLE GIVE, A LOT OF GET"}</p><h2>{"Study together."}<br /><em>{"Get further."}</em></h2><p>{"It\u2019s easier to get unstuck when you\u2019re learning with someone who remembers the exact lecture you\u2019re talking about."}</p></div><div className="how-cards"><article><span className="how-number">{"01"}</span><div className="how-icon how-icon--blue"><UsersRound /></div><h3>{"Find your people"}</h3><p>{"Meet students on your campus who share your subjects, goals, and study style."}</p></article><article><span className="how-number">{"02"}</span><div className="how-icon how-icon--yellow"><CircleHelp /></div><h3>{"Swap perspectives"}</h3><p>{"Teach a topic you know. Ask a question you\u2019ve been sitting on. No scorekeeping."}</p></article><article><span className="how-number">{"03"}</span><div className="how-icon how-icon--green"><BookOpen /></div><h3>{"Make it click"}</h3><p>{"Book a study session, work through the hard bit, and leave knowing more."}</p></article></div></section><section className="quote-section" id="community"><div className="quote-mark">{"\u201C"}</div><div><p>{"Somewhere on your campus, the person who finally makes it make sense is looking for you too."}</p><span>{"PEER LEARNING \u00B7 BUILT FOR CAMPUS LIFE"}</span></div><Sparkles className="quote-spark" size={42} /></section><section className="bottom-cta"><div><p className="eyebrow">{"YOUR NEXT STUDY SESSION STARTS HERE"}</p><h2>{"Learn a little."}<br /><em>{"Teach a little."}</em></h2></div><Link className="button button--ink button--large" to="/register">{"Join your campus "}<ArrowRight size={17} /></Link></section></main><footer className="landing-footer"><Logo /><span>{"Made for the things we figure out together."}</span><Link to="/login">{"Student sign in \u2197"}</Link></footer></div>;
}
export function AuthPage({
  mode
}) {
  const registering = mode === 'register';
  const {
    login,
    register
  } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    email: '',
    password: '',
    name: '',
    university: ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (registering && values.name.trim().length < 2) {
      setError('Add your name so classmates know who they’re meeting.');
      return;
    }
    if (registering && values.university.trim().length < 2) {
      setError('Enter your college or university.');
      return;
    }
    setBusy(true);
    try {
      registering ? await register(values) : await login(values.email, values.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <main className="auth-screen"><aside className="auth-visual"><Logo /><div className="auth-pitch"><span className="eyebrow eyebrow--light">{"LEARN IT TOGETHER"}</span><h1>{"A good study buddy changes the whole semester."}</h1><p>{"Find classmates who can explain the hard bit\u2014and let someone else be that person for you."}</p></div><div className="auth-graphic"><div className="auth-orbit auth-orbit--one">{"TEACH"}</div><div className="auth-orbit auth-orbit--two">{"LEARN"}</div><span className="auth-orbit__center">{"\u2733"}<small>{"PEERS"}</small></span></div><div className="auth-foot"><span>{"\u2733"}</span>{" Share knowledge. Find your people."}</div></aside><section className="auth-form-wrap"><div className="auth-form"><Link to="/" className="back-link">{"\u2190 Back to home"}</Link><p className="eyebrow">{registering ? 'GET STARTED' : 'WELCOME BACK'}</p><h2>{registering ? 'Your campus is better together.' : 'Pick up where you left off.'}</h2><p className="auth-sub">{registering ? 'Create your student profile and meet your next study partner.' : 'Sign in to see your people and your next study session.'}</p><form className="form" onSubmit={submit}>{registering && <_Fragment><label className="field">{"Your name"}<input required minLength={2} autoComplete="name" placeholder="e.g. Maya Iyer" value={values.name} onChange={e => setValues({
                ...values,
                name: e.target.value
              })} /></label><label className="field">{"College or university"}<input required minLength={2} autoComplete="organization" placeholder="e.g. Northstar University" value={values.university} onChange={e => setValues({
                ...values,
                university: e.target.value
              })} /></label></_Fragment>}<label className="field">{"College email"}<input required type="email" autoComplete="email" placeholder="you@college.edu" value={values.email} onChange={e => setValues({
              ...values,
              email: e.target.value
            })} /></label><label className="field">{"Password"}<input required type="password" minLength={registering ? 8 : 1} autoComplete={registering ? 'new-password' : 'current-password'} placeholder={registering ? 'At least 8 characters' : 'Your password'} value={values.password} onChange={e => setValues({
              ...values,
              password: e.target.value
            })} />{registering && <small>{"Use 8 or more characters."}</small>}</label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button--primary button--full button--large" disabled={busy}>{busy ? <_Fragment><span className="spinner" />{" One moment\u2026"}</_Fragment> : <_Fragment>{registering ? 'Create account' : 'Sign in'}{" "}<ArrowRight size={16} /></_Fragment>}</button></form><div className="auth-divider"><span>{"OR"}</span></div>{registering ? <p className="auth-switch">{"Already part of the community? "}<Link to="/login">{"Sign in"}</Link></p> : <div className="demo-box"><b>{"Just looking around?"}</b><p>{"Explore with the demo student account."}</p><button type="button" onClick={() => setValues({
            email: 'maya@campus.edu',
            password: 'study123',
            name: '',
            university: ''
          })}>{"Fill demo sign-in "}<ArrowRight size={14} /></button></div>}{!registering && <p className="auth-switch">{"New to Peer Learning? "}<Link to="/register">{"Create an account"}</Link></p>}<p className="auth-legal"><Check size={13} />{" Your student profile is only shared with your campus community."}</p></div></section></main>;
}
