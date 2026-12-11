import { useState } from 'react';
import { api } from '../api.js';
import { useData } from '../useData.js';
import Message from './Message.jsx';

const EMPTY_ACCOUNT = { full_name: '', email: '', password: '', program: '', bio: '' };
const EMPTY_POST = { instructor_id: '', post_type: 'offer', category_id: '', title: '', description: '' };

export default function InstructorTools({ onAccountAdded, onPostAdded }) {
  const instructors = useData('/instructors');
  const categories = useData('/categories');
  const [account, setAccount] = useState(EMPTY_ACCOUNT);
  const [post, setPost] = useState(EMPTY_POST);
  const [accountStatus, setAccountStatus] = useState({});
  const [postStatus, setPostStatus] = useState({});

  const changeAccount = (e) => setAccount({ ...account, [e.target.name]: e.target.value });
  const changePost = (e) => setPost({ ...post, [e.target.name]: e.target.value });

  async function addAccount(event) {
    event.preventDefault();
    try {
      await api('/admin/instructors', { method: 'POST', body: account });
      setAccount(EMPTY_ACCOUNT);
      setAccountStatus({ success: 'Instructor account created. Give them the email and password.' });
      instructors.reload();
      onAccountAdded();
    } catch (e) {
      setAccountStatus({ error: e.message });
    }
  }

  async function addPost(event) {
    event.preventDefault();
    try {
      await api('/admin/posts', { method: 'POST', body: post });
      setPost({ ...EMPTY_POST, instructor_id: post.instructor_id });
      setPostStatus({ success: 'Post added. Students can see it now.' });
      onPostAdded();
    } catch (e) {
      setPostStatus({ error: e.message });
    }
  }

  return (
    <div className="grid">
      <form className="card" onSubmit={addAccount}>
        <h3>Add instructor account</h3>
        <label>Full name
          <input name="full_name" value={account.full_name} onChange={changeAccount} maxLength={100} required />
        </label>
        <label>Email
          <input type="email" name="email" value={account.email} onChange={changeAccount} maxLength={150} required />
        </label>
        <label>Password (at least 8 characters)
          <input type="text" name="password" value={account.password} onChange={changeAccount} minLength={8} maxLength={72} required />
        </label>
        <label>Program or department
          <input name="program" value={account.program} onChange={changeAccount} maxLength={100} />
        </label>
        <label>About the instructor
          <textarea name="bio" value={account.bio} onChange={changeAccount} maxLength={500} />
        </label>
        <Message {...accountStatus} />
        <button>Create instructor</button>
      </form>

      <form className="card" onSubmit={addPost}>
        <h3>Post as instructor</h3>
        <label>Instructor
          <select name="instructor_id" value={post.instructor_id} onChange={changePost} required>
            <option value="">Choose an instructor</option>
            {instructors.data?.map((i) => <option key={i.user_id} value={i.user_id}>{i.full_name}</option>)}
          </select>
        </label>
        <label>Type
          <select name="post_type" value={post.post_type} onChange={changePost}>
            <option value="offer">Offer (can teach this)</option>
            <option value="request">Request (wants to learn this)</option>
          </select>
        </label>
        <label>Category
          <select name="category_id" value={post.category_id} onChange={changePost} required>
            <option value="">Choose a category</option>
            {categories.data?.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
          </select>
        </label>
        <label>Title
          <input name="title" value={post.title} onChange={changePost} maxLength={120} required />
        </label>
        <label>Description (at least 10 characters)
          <textarea name="description" value={post.description} onChange={changePost} minLength={10} maxLength={1000} required />
        </label>
        <Message {...postStatus} />
        <button>Add post</button>
      </form>
    </div>
  );
}