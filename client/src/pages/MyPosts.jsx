import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import PostCard from '../components/PostCard.jsx';
import PostForm from '../components/PostForm.jsx';
import Message from '../components/Message.jsx';

export default function MyPosts() {
  const posts = useData('/posts?mine=1');
  const categories = useData('/categories');
  const [editing, setEditing] = useState(null); // null, 'new', or a post
  const [error, setError] = useState('');

  async function save(form) {
    const isNew = editing === 'new';
    await api(isNew ? '/posts' : `/posts/${editing.post_id}`, { method: isNew ? 'POST' : 'PUT', body: form });
    setEditing(null);
    posts.reload();
  }

  async function remove(post) {
    if (!window.confirm(`Delete "${post.title}"? Its swap requests will also be deleted.`)) return;
    try {
      await api(`/posts/${post.post_id}`, { method: 'DELETE' });
      setError('');
      posts.reload();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section>
      <h2>My posts</h2>
      {!editing && <button onClick={() => setEditing('new')}>New post</button>}
      {editing && (
        <PostForm key={editing.post_id || 'new'} initial={editing === 'new' ? null : editing}
          categories={categories.data || []} onSave={save} onCancel={() => setEditing(null)} />
      )}
      <Message error={error || posts.error || categories.error} />
      {posts.data?.length === 0 && <p>You have no posts yet.</p>}
      <div className="grid">
        {posts.data?.map((post) => (
          <PostCard key={post.post_id} post={{ ...post, owner_name: null, owner_bio: null }}>
            <button onClick={() => setEditing(post)}>Edit</button>
            <button className="danger" onClick={() => remove(post)}>Delete</button>
          </PostCard>
        ))}
      </div>
    </section>
  );
}