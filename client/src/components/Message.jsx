export default function Message({ error, success }) {
  if (error) return <p className="message error" role="alert">{error}</p>;
  if (success) return <p className="message success" role="status">{success}</p>;
  return null;
}