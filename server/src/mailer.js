// Sends email through Gmail SMTP. Needs a Gmail App Password.
// If the Gmail settings are missing, emails are skipped and the app keeps working.
let transport;

export function mailEnabled() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

// Tests can replace the real transport with a fake one.
export function setTransport(fake) {
  transport = fake;
}

async function getTransport() {
  if (!transport) {
    const { default: nodemailer } = await import('nodemailer');
    transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_USER,
        // Google shows App Passwords with spaces. Spaces are not part of the password.
        pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ''),
      },
    });
  }
  return transport;
}

export async function sendMail({ to, subject, text, html }) {
  if (!transport && !mailEnabled()) {
    console.log(`Email skipped (Gmail is not set up): ${subject}`);
    return false;
  }
  const t = await getTransport();
  await t.sendMail({
    from: `"SkillSwap" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
  return true;
}