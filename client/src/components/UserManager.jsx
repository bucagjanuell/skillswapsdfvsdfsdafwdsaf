import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import Message from './Message.jsx';

export default function UserManager() {
  const users = useData('/admin/users');
  const [error, setError] = useState('');

  async function changeRole(user, role) {
    try {
      await api(`/admin/users/${user.user_id}`, { method: 'PATCH', body: { role } });
      setError('');
    } catch (e) {
      setError(e.message);
    }
    users.reload();
  }

  return (
    <div>
      <h3>Users and roles</h3>
      <p className="muted">Set a user to “Instructor” so their offers show an Instructor badge.</p>
      <Message error={error || users.error} />
      <ul className="rows">
        {users.data?.map((u) => (
          <li key={u.user_id}>
            <span>{u.full_name} ({u.email})</span>
            <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} aria-label={`Role of ${u.full_name}`}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}