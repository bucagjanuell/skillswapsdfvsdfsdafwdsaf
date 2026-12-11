import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import SwapItem from '../components/SwapItem.jsx';
import Message from '../components/Message.jsx';

export default function Swaps({ user }) {
  const swaps = useData('/swaps');
  const [error, setError] = useState('');

  async function update(swapId, status) {
    try {
      await api(`/swaps/${swapId}`, { method: 'PATCH', body: { status } });
      setError('');
    } catch (e) {
      setError(e.message);
    }
    swaps.reload();
  }

  const list = swaps.data || [];
  const groups = [
    ['Received', list.filter((s) => s.owner_id === user.user_id)],
    ['Sent', list.filter((s) => s.requester_id === user.user_id)],
  ];

  return (
    <section>
      <h2>Swap requests</h2>
      <Message error={error || swaps.error} />
      {groups.map(([label, items]) => (
        <div key={label}>
          <h3>{label}</h3>
          {swaps.data && items.length === 0 && <p className="muted">Nothing here yet.</p>}
          <div className="grid">
            {items.map((s) => <SwapItem key={s.swap_id} swap={s} userId={user.user_id} onUpdate={update} />)}
          </div>
        </div>
      ))}
    </section>
  );
}