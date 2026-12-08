import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Landing, { AuthPage } from './pages/Public';
import Dashboard from './pages/Dashboard';
import Discover from './pages/Discover';
import Sessions from './pages/Sessions';
import Profile from './pages/Profile';
import Teacher from './pages/Teacher';
import Teachers from './pages/Teachers';
import Connections from './pages/Connections';
import Shell from './components/Shell';
export default function App() {
  const {
    user,
    loading
  } = useAuth();
  if (loading) return <div className="page-loading"><span className="spinner" />{" Getting your workspace ready\u2026"}</div>;
  return <Routes><Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} /><Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} /><Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} /><Route element={user ? <Shell /> : <Navigate to="/login" replace />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/discover" element={<Discover />} /><Route path="/connections" element={<Connections />} /><Route path="/teachers" element={<Teachers />} /><Route path="/sessions" element={<Sessions />} /><Route path="/teacher" element={<Teacher />} /><Route path="/profile" element={<Profile />} /><Route path="/settings" element={<Profile settings />} /></Route><Route path="*" element={<Navigate to={user ? '/dashboard' : '/'} replace />} /></Routes>;
}
