// Builds the email texts. No database or network code here.
const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Subjects must stay on one line.
const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim();

function build(to, subject, paragraphs) {
  const url = process.env.APP_URL || 'http://localhost:5173';
  const text = [...paragraphs, `Open SkillSwap: ${url}`, '- SkillSwap'].join('\n\n');
  // Names, titles and messages are typed by users, so they are escaped in the HTML version.
  const html =
    '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#17252a">' +
    '<h2 style="color:#0f766e">SkillSwap</h2>' +
    paragraphs.map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('') +
    `<p><a href="${escapeHtml(url)}">Open SkillSwap</a></p></div>`;
  return { to, subject: oneLine(subject), text, html };
}

export function welcomeEmail({ full_name, email }) {
  return build(email, 'Welcome to SkillSwap', [
    `Hi ${full_name},`,
    'Your account is ready. Post a skill you can teach or one you want to learn, and SkillSwap will suggest matching offers.',
  ]);
}

export function swapRequestedEmail({ owner_name, owner_email, requester_name, title, message }) {
  return build(owner_email, `New swap request for "${title}"`, [
    `Hi ${owner_name},`,
    `${requester_name} sent a swap request for your post "${title}":`,
    `"${message}"`,
    'Open the Swaps page to accept or decline.',
  ]);
}

// Returns the email for a status change, or null if nobody needs one.
export function swapStatusEmail(swap, status) {
  if (status === 'accepted') {
    return build(swap.requester_email, 'Your swap request was accepted', [
      `Hi ${swap.requester_name},`,
      `${swap.owner_name} accepted your request for "${swap.title}".`,
      `You can contact them at ${swap.owner_email}.`,
    ]);
  }
  if (status === 'declined') {
    return build(swap.requester_email, 'Your swap request was declined', [
      `Hi ${swap.requester_name},`,
      `${swap.owner_name} declined your request for "${swap.title}". You can browse other offers on SkillSwap.`,
    ]);
  }
  if (status === 'cancelled') {
    return build(swap.owner_email, 'A swap request was cancelled', [
      `Hi ${swap.owner_name},`,
      `${swap.requester_name} cancelled their request for "${swap.title}".`,
    ]);
  }
  return null;
}