// Shows one post. Buttons or forms are passed in as children.
export default function PostCard({ post, children }) {
  return (
    <article className="card">
      <p>
        <span className={`badge ${post.post_type}`}>{post.post_type}</span>
        {post.category_name && <span className="badge">{post.category_name}</span>}
        {post.status === 'closed' && <span className="badge">closed</span>}
      </p>
      <h3>{post.title}</h3>
      <p>{post.description}</p>
      {post.owner_name && (
        <p className="muted">By {post.owner_name}{post.owner_program && ` · ${post.owner_program}`}</p>
      )}
      {post.owner_bio && <p className="muted">{post.owner_bio}</p>}
      {children}
    </article>
  );
}