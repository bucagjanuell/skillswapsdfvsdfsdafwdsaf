import { useState } from 'react';
import { api, session } from '../api.js';
import Message from '../components/Message.jsx';

export default function AuthPage({ onLogin, notice }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body: form });
      session.save(token);
      await onLogin();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <main className="container narrow">
      <h1>SkillSwap</h1>
      <p>Find classmates who can teach you a skill, and share yours.</p>
      <form className="card" onSubmit={submit}>
        <h2>{isRegister ? 'Create account' : 'Log in'}</h2>
        {isRegister && (
          <label>Full name
            <input name="full_name" value={form.full_name} onChange={change} maxLength={100} required />
          </label>
        )}
        <label>Email
          <input type="email" name="email" value={form.email} onChange={change} maxLength={150} required />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={change}
            minLength={isRegister ? 8 : 1} maxLength={72} required />
        </label>
        <Message error={error || notice} />
        <button disabled={busy}>{isRegister ? 'Register' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
          {isRegister ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}