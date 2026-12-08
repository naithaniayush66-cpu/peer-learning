import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, LayoutDashboard, LogOut, Plus, Settings, UsersRound, GraduationCap, UserRoundCheck } from 'lucide-react';
import { useAuth } from '../auth';
import Logo from './ui';
export default function Shell() {
  const {
    user,
    logout
  } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };
  const initials = user?.name.split(' ').map(v => v[0]).slice(0, 2).join('').toUpperCase() || 'PL';
  return <div className="app-shell"><aside className="sidebar"><Logo /><div className="campus"><span className="campus__mark">{"N"}</span><span><b>{user?.university || 'Your campus'}</b><small>{"Student community"}</small></span></div><p className="nav-label">{"WORKSPACE"}</p><nav className="side-nav"><NavLink to="/dashboard"><LayoutDashboard />{"Overview"}</NavLink><NavLink to="/discover"><Compass />{"Find a peer"}</NavLink><NavLink to="/connections"><UserRoundCheck />{"Connections"}</NavLink><NavLink to="/sessions"><BookOpen />{"Study sessions"}</NavLink><NavLink to="/teacher"><GraduationCap />{"Teach & assess"}</NavLink></nav><p className="nav-label nav-label--account">{"YOUR ACCOUNT"}</p><nav className="side-nav"><NavLink to="/profile"><UsersRound />{"My profile"}</NavLink><NavLink to="/settings"><Settings />{"Settings"}</NavLink></nav><div className="sidebar-bottom"><div className="invite-note"><span className="invite-note__icon">{"\u2733"}</span><b>{"Learning works both ways."}</b><p>{"Share what you know. Find the help you need."}</p><NavLink to="/discover">{"Meet your next study buddy "}<span>{"\u2197"}</span></NavLink></div><div className="side-user"><button className="side-user__identity" onClick={() => navigate('/profile')}><span className="avatar">{initials}</span><span className="side-user__text"><b>{user?.name}</b><small>{user?.department || 'Complete your profile'}</small></span></button><button className="icon-btn side-user__logout" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}><LogOut size={16} /><span>Sign out</span></button></div></div></aside><main className="main-area"><header className="mobile-top"><Logo /><div className="mobile-top__actions"><NavLink to="/teacher" className="button button--small"><GraduationCap size={16} />{" Teach"}</NavLink><NavLink to="/sessions" className="button button--small"><Plus size={16} />{" New session"}</NavLink><button className="button button--small button--outline" onClick={() => void signOut()}><LogOut size={15} />{" Sign out"}</button></div></header><Outlet /></main></div>;
}
