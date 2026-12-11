import { useState } from 'react';
import { api } from '../api.js';
import Message from '../components/Message.jsx';

export default function Profile({ user, onSaved }) {
  const [form, setForm] = useState({ full_name: user.full_name, program: user.program, bio: user.bio });
  const [status, setStatus] = useState({});
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(event) {
    event.preventDefault();
    try {
      onSaved(await api('/auth/me', { method: 'PUT', body: form }));
      setStatus({ success: 'Profile saved.' });
    } catch (e) {
      setStatus({ error: e.message });
    }
  }

  return (
    <section className="narrow">
      <h2>My skill profile</h2>
      <p className="muted">Add the skills you can teach or want to learn in “My posts”.</p>
      <form className="card" onSubmit={submit}>
        <label>Full name<input name="full_name" value={form.full_name} onChange={change} maxLength={100} required /></label>
        <label>Program and section<input name="program" value={form.program} onChange={change} maxLength={100} /></label>
        <label>About me<textarea name="bio" value={form.bio} onChange={change} maxLength={500} /></label>
        <Message {...status} />
        <button>Save profile</button>
      </form>
    </section>
  );
}