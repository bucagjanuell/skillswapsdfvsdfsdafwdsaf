import { useData } from '../useData.js';
import PostCard from '../components/PostCard.jsx';
import SwapForm from '../components/SwapForm.jsx';
import Message from '../components/Message.jsx';

export default function Recommended() {
  const { data, error } = useData('/posts/recommendations');
  return (
    <section>
      <h2>Recommended for you</h2>
      <p className="muted">Offers are compared with your open requests using TF-IDF and cosine similarity.</p>
      <Message error={error} />
      {!data && !error && <p>Loading…</p>}
      {data && !data.has_wants && <p>Add a request in “My posts” to get recommendations.</p>}
      {data?.has_wants && data.matches.length === 0 && (
        <p>No offers share words with your requests yet. Try adding more detail to a request.</p>
      )}
      <div className="grid">
        {data?.matches.map((post) => (
          <PostCard key={post.post_id} post={post}>
            <p className="match">
              Similarity score: {post.score.toFixed(2)}<br />
              Matches your request: {post.matched_want}<br />
              Shared words: {post.shared_words.join(', ')}
            </p>
            <SwapForm postId={post.post_id} />
          </PostCard>
        ))}
      </div>
    </section>
  );
}