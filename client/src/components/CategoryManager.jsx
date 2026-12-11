import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import Message from './Message.jsx';

export default function CategoryManager() {
  const categories = useData('/categories');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  async function run(path, options) {
    try {
      await api(path, options);
      setError('');
      categories.reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function add(event) {
    event.preventDefault();
    if (await run('/categories', { method: 'POST', body: { name } })) setName('');
  }

  function rename(category) {
    const next = window.prompt('New category name', category.name);
    if (next !== null) run(`/categories/${category.category_id}`, { method: 'PUT', body: { name: next } });
  }

  function remove(category) {
    if (window.confirm(`Delete "${category.name}"?`)) {
      run(`/categories/${category.category_id}`, { method: 'DELETE' });
    }
  }

  return (
    <div>
      <h3>Categories</h3>
      <form className="filters" onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category" aria-label="New category" maxLength={60} required />
        <button>Add</button>
      </form>
      <Message error={error || categories.error} />
      <ul className="rows">
        {categories.data?.map((c) => (
          <li key={c.category_id}>
            <span>{c.name} ({c.post_count} posts)</span>
            <span>
              <button onClick={() => rename(c)}>Rename</button>
              <button className="danger" onClick={() => remove(c)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}