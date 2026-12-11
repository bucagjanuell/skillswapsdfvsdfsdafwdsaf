import { useState } from 'react';
import { useData } from '../useData.js';
import PostCard from '../components/PostCard.jsx';
import SwapForm from '../components/SwapForm.jsx';
import Message from '../components/Message.jsx';

export default function Browse({ user }) {
  const [filters, setFilters] = useState({ search: '', category: '', type: '' });
  const posts = useData(`/posts?${new URLSearchParams(filters)}`);
  const categories = useData('/categories');
  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <section>
      <h2>Browse skills</h2>
      <div className="filters">
        <input name="search" value={filters.search} onChange={change} placeholder="Search skills" aria-label="Search skills" />
        <select name="category" value={filters.category} onChange={change} aria-label="Category">
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
        <select name="type" value={filters.type} onChange={change} aria-label="Type">
          <option value="">Offers and requests</option>
          <option value="offer">Offers</option>
          <option value="request">Requests</option>
        </select>
      </div>
      <Message error={posts.error || categories.error} />
      {posts.data?.length === 0 && <p>No posts match your search.</p>}
      <div className="grid">
        {posts.data?.map((post) => (
          <PostCard key={post.post_id} post={post}>
            {post.user_id !== user.user_id && <SwapForm postId={post.post_id} />}
          </PostCard>
        ))}
      </div>
    </section>
  );
}