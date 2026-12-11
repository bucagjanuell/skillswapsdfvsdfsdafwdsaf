import { query } from './db.js';
import { sendMail } from './mailer.js';
import { swapRequestedEmail, swapStatusEmail, welcomeEmail } from './emails.js';

// A failed email or notification must never break the request that caused it,
// so errors are only logged. Call these without await.
async function safely(work, label = 'Email failed') {
  try {
    await work();
  } catch (error) {
    console.error(`${label}:`, error.message);
  }
}

async function loadSwap(swapId) {
  const [swap] = await query(
    `SELECT s.message, s.requester_id, p.title, p.user_id AS owner_id,
            r.full_name AS requester_name, r.email AS requester_email,
            o.full_name AS owner_name, o.email AS owner_email
     FROM swap_requests s
     JOIN skill_posts p ON p.post_id = s.post_id
     JOIN users r ON r.user_id = s.requester_id
     JOIN users o ON o.user_id = p.user_id
     WHERE s.swap_id = ?`,
    [swapId]);
  return swap;
}

// In-app notification: shown with the bell icon on every device where the user is logged in.
async function addNotification(userId, message) {
  await query('INSERT INTO notifications (user_id, message) VALUES (?, ?)', [userId, message.slice(0, 255)]);
}

// Who gets an in-app notification when a request changes status.
function statusNote(swap, status) {
  const title = `"${swap.title}"`;
  if (status === 'accepted') return { userId: swap.requester_id, text: `${swap.owner_name} accepted your request for ${title}.` };
  if (status === 'declined') return { userId: swap.requester_id, text: `${swap.owner_name} declined your request for ${title}.` };
  if (status === 'cancelled') return { userId: swap.owner_id, text: `${swap.requester_name} cancelled their request for ${title}.` };
  return null;
}

export const notifyWelcome = (user) => safely(() => sendMail(welcomeEmail(user)));

export const notifySwapRequested = (swapId) =>
  safely(async () => {
    const swap = await loadSwap(swapId);
    await safely(
      () => addNotification(swap.owner_id, `${swap.requester_name} sent a swap request for "${swap.title}".`),
      'In-app notification failed');
    await sendMail(swapRequestedEmail(swap));
  });

export const notifySwapStatus = (swapId, status) =>
  safely(async () => {
    const swap = await loadSwap(swapId);
    const note = statusNote(swap, status);
    if (note) await safely(() => addNotification(note.userId, note.text), 'In-app notification failed');
    const mail = swapStatusEmail(swap, status);
    if (mail) await sendMail(mail);
  });