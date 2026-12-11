import { useData } from '../useData.js';
import PostCard from '../components/PostCard.jsx';
import SwapForm from '../components/SwapForm.jsx';
import Message from '../components/Message.jsx';

export default function Instructors({ user }) {
  const instructors = useData('/instructors');
  const posts = useData('/posts?instructor=1');

  return (
    <section>
      <h2>Instructors</h2>
      <p className="muted">Offers and requests posted by instructors.</p>
      <Message error={instructors.error || posts.error} />
      {instructors.data?.length === 0 && <p>No instructors have been added yet.</p>}
      {instructors.data?.map((teacher) => {
        const own = posts.data?.filter((p) => p.user_id === teacher.user_id) || [];
        return (
          <div key={teacher.user_id} className="instructor-block">
            <article className="card">
              <span className="badge instructor">Instructor</span>
              <h3>{teacher.full_name}</h3>
              {teacher.program && <p className="muted">{teacher.program}</p>}
              {teacher.bio && <p>{teacher.bio}</p>}
              <p className="muted">{own.length} open post{own.length === 1 ? '' : 's'}</p>
            </article>
            <div className="grid">
              {own.map((post) => (
                <PostCard key={post.post_id} post={post}>
                  {post.user_id !== user.user_id && <SwapForm postId={post.post_id} />}
                </PostCard>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}