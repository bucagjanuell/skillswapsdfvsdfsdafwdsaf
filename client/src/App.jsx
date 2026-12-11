import { useEffect, useState } from 'react';
import { api, session } from './api.js';
import Navbar from './components/Navbar.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Browse from './pages/Browse.jsx';
import Instructors from './pages/Instructors.jsx';
import Recommended from './pages/Recommended.jsx';
import MyPosts from './pages/MyPosts.jsx';
import Swaps from './pages/Swaps.jsx';
import Profile from './pages/Profile.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(session.token));
  const [page, setPage] = useState('browse');
  const [error, setError] = useState('');

  async function loadUser() {
    setError('');
    try {
      setUser(await api('/auth/me'));
    } catch (e) {
      if (e.status === 401) session.clear();
      setError(e.message);
    }
    setLoading(false);
  }

  useEffect(() => { if (session.token) loadUser(); }, []);

  function logout() {
    session.clear();
    setUser(null);
    setPage('browse');
  }

  if (loading) return <p className="container">Loading…</p>;
  if (!user) return <AuthPage onLogin={loadUser} notice={error} />;

  const pages = {
    browse: <Browse user={user} />,
    instructors: <Instructors user={user} />,
    recommended: <Recommended user={user} />,
    mine: <MyPosts user={user} />,
    swaps: <Swaps user={user} />,
    profile: <Profile user={user} onSaved={setUser} />,
    admin: user.role === 'admin' ? <Admin /> : null,
  };

  return (
    <>
      <Navbar user={user} page={page} onNavigate={setPage} onLogout={logout} />
      <main className="container">{pages[page]}</main>
    </>
  );
}