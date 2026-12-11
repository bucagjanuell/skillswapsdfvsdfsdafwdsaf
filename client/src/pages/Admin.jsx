import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import CategoryManager from '../components/CategoryManager.jsx';
import InstructorTools from '../components/InstructorTools.jsx';
import UserManager from '../components/UserManager.jsx';
import PostCard from '../components/PostCard.jsx';
import Message from '../components/Message.jsx';

export default function Admin() {
  const posts = useData('/admin/posts');
  const [error, setError] = useState('');
  const [usersVersion, setUsersVersion] = useState(0);

  async function run(path, options) {
    try {
      await api(path, options);
      setError('');
      posts.reload();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section>
      <h2>Admin</h2>
      <InstructorTools onAccountAdded={() => setUsersVersion((v) => v + 1)} onPostAdded={posts.reload} />
      <CategoryManager />
      <UserManager key={usersVersion} />
      <h3>All posts</h3>
      <Message error={error || posts.error} />
      <div className="grid">
        {posts.data?.map((post) => (
          <PostCard key={post.post_id} post={post}>
            <button onClick={() => run(`/admin/posts/${post.post_id}`,
              { method: 'PATCH', body: { status: post.status === 'open' ? 'closed' : 'open' } })}>
              {post.status === 'open' ? 'Close' : 'Reopen'}
            </button>
            <button className="danger" onClick={() => {
              if (window.confirm(`Delete "${post.title}"?`)) run(`/admin/posts/${post.post_id}`, { method: 'DELETE' });
            }}>Delete</button>
          </PostCard>
        ))}
      </div>
    </section>
  );
}