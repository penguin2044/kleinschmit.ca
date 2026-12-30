import nodemailer from 'nodemailer';
import { query } from '../db.js';

// Emails sent when someone fills out a form (Figma 18):
//   1. alert to you        "New project request: Sam's Bakery"  + Open in admin
//   2. auto-reply to them  "Thanks, Sam! I got your project request"
// Needs SMTP_* in .env (your WHC email account). If it's not set, it just logs instead.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ALERT_EMAIL, SITE_URL = 'https://kleinschmit.ca' } = process.env;

const transporter = SMTP_HOST
    ? nodemailer.createTransport({
          host: SMTP_HOST,
          port: Number(SMTP_PORT) || 465,
          secure: (Number(SMTP_PORT) || 465) === 465,
          auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// the look from Figma 18: JK mark, pixel-style label, big heading, plain text
function layout(label, heading, bodyHtml) {
    return `<!doctype html><html><body style="margin:0;background:#eef3f8;font-family:Arial,Helvetica,sans-serif;color:#172129">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #236f8f4d">
<tr><td style="padding:20px 28px;border-bottom:2px dashed #236f8f">
  <span style="display:inline-block;width:32px;height:32px;line-height:32px;text-align:center;background:#236f8f;color:#fff;font-size:12px;font-weight:bold">JK</span>
  <span style="margin-left:10px;font:bold 11px monospace;letter-spacing:1px;color:#236f8f">${esc(label)}</span>
</td></tr>
<tr><td style="padding:28px">
  <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3">${esc(heading)}</h1>
  ${bodyHtml}
</td></tr></table></td></tr></table></body></html>`;
}

async function send(mail) {
    if (!transporter) {
        console.log(`[email not set up] to ${mail.to}: ${mail.subject}`);
        return;
    }
    try {
        await transporter.sendMail({ from: `Jesse Kleinschmit <${SMTP_USER}>`, ...mail });
    } catch (err) {
        // The message is already saved, so a mail problem shouldn't fail the form
        console.error('Email failed:', err.message);
    }
}

export async function sendMessageAlert(message) {
    const what = message.type === 'contact' ? 'message' : message.type; // "project request" | "message"
    const who = message.business || message.name;
    const summary = [message.needs?.join(', '), message.budget, message.timeline].filter(Boolean).join(' · ');
    const adminUrl = `${SITE_URL}/admin/messages`;

    // 1. alert to you
    const subject = `New ${what}: ${who}`;
    await send({
        to: ALERT_EMAIL || SMTP_USER,
        replyTo: message.email,
        subject,
        text: [`${message.name} <${message.email}>`, summary, '', message.body, '', `Open in admin: ${adminUrl}`].join('\n'),
        html: layout('KLEINSCHMIT.CA // NEW REQUEST', subject, `
  ${summary ? `<p style="margin:0 0 12px;font-size:14px;color:#5c6b75">${esc(summary)}</p>` : ''}
  <p style="margin:0 0 6px;font-size:14px"><b>${esc(message.name)}</b> &lt;${esc(message.email)}&gt;</p>
  <p style="margin:0 0 20px;font-size:14px;line-height:1.6;white-space:pre-line">${esc(message.body)}</p>
  <a href="${adminUrl}" style="display:inline-block;padding:12px 20px;border:2px solid #236f8f;color:#236f8f;font-weight:bold;text-decoration:none">Open in admin</a>`),
    });

    // 2. auto-reply to them
    const first = message.name.split(' ')[0];
    const phone = (await query("SELECT value FROM site_content WHERE key = 'contact.phone'").catch(() => ({ rows: [] }))).rows[0]?.value;
    const heading = `Thanks, ${first}! I got your ${what}`;
    await send({
        to: message.email,
        subject: heading,
        text: `${heading}\n\nI'll get back to you within 1 business day.${phone ? ` Want to talk sooner? Call ${phone}.` : ''}\n\n— Jesse${phone ? ` · ${phone}` : ''}`,
        html: layout('KLEINSCHMIT.CA // REQUEST RECEIVED', heading, `
  <p style="margin:0 0 16px;font-size:15px;line-height:1.6">I'll get back to you within 1 business day.${phone ? ` Want to talk sooner? <a href="tel:${esc(phone.replace(/\D/g, ''))}" style="color:#236f8f;font-weight:bold">Call ${esc(phone)} →</a>` : ''}</p>
  <p style="margin:0;font-size:14px;color:#5c6b75">— Jesse${phone ? ` · ${esc(phone)}` : ''}</p>`),
    });
}
