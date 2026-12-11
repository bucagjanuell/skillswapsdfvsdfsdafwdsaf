import express from 'express';
import auth from './routes/auth.js';
import posts from './routes/posts.js';
import swaps from './routes/swaps.js';
import categories from './routes/categories.js';
import admin from './routes/admin.js';
import instructors from './routes/instructors.js';
import notifications from './routes/notifications.js';

export const app = express();
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/posts', posts);
app.use('/api/swaps', swaps);
app.use('/api/categories', categories);
app.use('/api/admin', admin);
app.use('/api/instructors', instructors);
app.use('/api/notifications', notifications);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Express 5 sends errors from async routes here.
app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : error.message });
});