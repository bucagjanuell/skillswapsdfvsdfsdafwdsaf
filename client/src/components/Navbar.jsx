import NotificationBell from './NotificationBell.jsx';

const LINKS = [
  ['browse', 'Browse'],
  ['instructors', 'Instructors'],
  ['recommended', 'Recommended'],
  ['mine', 'My posts'],
  ['swaps', 'Swaps'],
  ['profile', 'Profile'],
];

export default function Navbar({ user, page, onNavigate, onLogout }) {
  const links = user.role === 'admin' ? [...LINKS, ['admin', 'Admin']] : LINKS;
  return (
    <header className="navbar">
      <strong>SkillSwap</strong>
      <nav>
        {links.map(([key, label]) => (
          <button key={key} className={page === key ? 'tab active' : 'tab'} onClick={() => onNavigate(key)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="navbar-right">
        <NotificationBell />
        <button className="secondary" onClick={onLogout}>Log out</button>
      </div>
    </header>
  );
}