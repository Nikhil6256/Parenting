import nodemailer from 'nodemailer';
import { formatPrice } from './utils';
import { say } from './course';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Names and messages are typed by visitors, so they must never be read as HTML.
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const line = (t: string) => t.replace(/[\r\n"]+/g, ' ');

const letter = (title: string, body: string, button?: [string, string]) => `
  <div style="font-family:'Nirmala UI','Noto Sans Devanagari',sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#2c0d17;font-size:17px;line-height:1.7">
    <h1 style="color:#74102f;font-size:26px;line-height:1.35;margin:0 0 12px">${title}</h1>
    ${body}
    ${button ? `<p style="margin:28px 0"><a href="${button[1]}" style="display:inline-block;background:#ffb81f;color:#560a21;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:bold">${button[0]}</a></p>` : ''}
    <p style="color:#6d4a55">Rupali, Rise With Rupali</p>
  </div>`;

export async function sendContactEmail(data: { name: string; email: string; subject: string; message: string }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

  await transporter.sendMail({
    from: `"${line(data.name)}" <${process.env.SMTP_USER}>`,
    to: process.env.OWNER_EMAIL,
    replyTo: data.email,
    subject: `[Website] ${line(data.subject)}`,
    html: letter('New message from the website', `<p><b>${esc(data.name)}</b> (${esc(data.email)})</p><p><b>${esc(data.subject)}</b></p><p>${esc(data.message).replace(/\n/g, '<br/>')}</p>`),
  });
}

export async function sendPurchaseConfirmation(data: { to: string; name: string; courseName: string; amount: number }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;
  const course = say(data.courseName);

  await transporter.sendMail({
    from: `"Rise With Rupali" <${process.env.SMTP_USER}>`,
    to: data.to,
    subject: `Your course is ready: ${line(course)}`,
    html: letter(`Hello ${esc(data.name)}`, `<p>We have received your payment, and your course <b>${esc(course)}</b> is ready.</p><p>Amount paid: <b>${formatPrice(data.amount)}</b></p>`, ['See the course', `${process.env.NEXTAUTH_URL}/my-courses`]),
  });
}

export async function sendPasswordResetEmail(data: { to: string; name: string; resetUrl: string }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS in .env.local');
  }

  await transporter.sendMail({
    from: `"Rise With Rupali" <${process.env.SMTP_USER}>`,
    to: data.to,
    subject: 'Set a new password | Rise With Rupali',
    html: letter(`Hello ${esc(data.name)}`, '<p>Press the button below to set a new password. The link works for <b>one hour</b>.</p><p>If you did not ask for this, you can ignore this email. Your password will not change.</p>', ['Set a new password', data.resetUrl]),
  });
}
