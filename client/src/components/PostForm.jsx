import { useState } from 'react';
import Message from './Message.jsx';

const EMPTY = { post_type: 'offer', category_id: '', title: '', description: '', status: 'open' };

export default function PostForm({ initial, categories, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await onSave(form);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h3>{initial ? 'Edit post' : 'New post'}</h3>
      <label>Type
        <select name="post_type" value={form.post_type} onChange={change}>
          <option value="offer">Offer (I can teach this)</option>
          <option value="request">Request (I want to learn this)</option>
        </select>
      </label>
      <label>Category
        <select name="category_id" value={form.category_id} onChange={change} required>
          <option value="">Choose a category</option>
          {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
      </label>
      <label>Title
        <input name="title" value={form.title} onChange={change} maxLength={120} required />
      </label>
      <label>Description (at least 10 characters)
        <textarea name="description" value={form.description} onChange={change} minLength={10} maxLength={1000} required />
      </label>
      {initial && (
        <label>Status
          <select name="status" value={form.status} onChange={change}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      )}
      <Message error={error} />
      <button disabled={busy}>Save</button>
      <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
    </form>
  );
}