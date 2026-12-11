import { useState } from 'react';
import { api } from '../api.js';
import Message from './Message.jsx';

export default function SwapForm({ postId }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await api('/swaps', { method: 'POST', body: { post_id: postId, message } });
      setSent(true);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  if (sent) return <Message success="Swap request sent." />;
  if (!open) return <button onClick={() => setOpen(true)}>Request swap</button>;
  return (
    <form onSubmit={submit}>
      <label>
        Message (say what you can offer in return)
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} required />
      </label>
      <Message error={error} />
      <button disabled={busy}>Send</button>
      <button type="button" className="secondary" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}