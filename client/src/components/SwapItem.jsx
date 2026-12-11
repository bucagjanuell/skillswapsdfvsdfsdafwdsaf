export default function SwapItem({ swap, userId, onUpdate }) {
  const incoming = swap.owner_id === userId;
  const otherName = incoming ? swap.requester_name : swap.owner_name;
  const otherEmail = incoming ? swap.requester_email : swap.owner_email;
  return (
    <article className="card">
      <span className={`badge ${swap.status}`}>{swap.status}</span>
      <h3>{swap.title}</h3>
      <p className="muted">{incoming ? 'From' : 'To'} {otherName}</p>
      <p>{swap.message}</p>
      {swap.status === 'accepted' && <p>Contact: {otherEmail}</p>}
      {swap.status === 'pending' && incoming && (
        <>
          <button onClick={() => onUpdate(swap.swap_id, 'accepted')}>Accept</button>
          <button className="danger" onClick={() => onUpdate(swap.swap_id, 'declined')}>Decline</button>
        </>
      )}
      {swap.status === 'pending' && !incoming && (
        <button className="secondary" onClick={() => onUpdate(swap.swap_id, 'cancelled')}>Cancel request</button>
      )}
    </article>
  );
}