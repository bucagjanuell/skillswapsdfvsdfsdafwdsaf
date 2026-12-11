import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

// Bell icon with the number of unread notifications. It checks the server every 10 seconds,
// so a new swap request shows up on any device where the user is logged in.
export default function NotificationBell() {
  const [data, setData] = useState({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api('/notifications'));
    } catch {
      // keep showing the old list if the server is not reachable
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [load]);

  async function markAllRead() {
    try {
      await api('/notifications/read-all', { method: 'POST' });
    } catch {
      // try again on the next click
    }
    load();
  }

  return (
    <div className="bell">
      <button className="secondary" onClick={() => setOpen(!open)}
        aria-label={`Notifications, ${data.unread} unread`}>
        🔔{data.unread > 0 && <span className="count">{data.unread}</span>}
      </button>
      {open && (
        <div className="bell-panel card">
          <strong>Notifications</strong>
          {data.items.length === 0 && <p className="muted">No notifications yet.</p>}
          <ul>
            {data.items.map((n) => (
              <li key={n.notification_id} className={n.is_read ? '' : 'unread'}>
                {n.message}
                <br />
                <small className="muted">{new Date(n.created_at).toLocaleString()}</small>
              </li>
            ))}
          </ul>
          {data.unread > 0 && <button onClick={markAllRead}>Mark all as read</button>}
        </div>
      )}
    </div>
  );
}