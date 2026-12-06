import nodemailer from 'nodemailer';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
function escapeHtml(value) { return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function sanitizeHeaderValue(value) { return String(value).replace(/[\r\n]+/g, ' ').trim(); }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim().slice(0, 150) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';
  if (!name || !contact || !message) return res.status(400).json({ error: 'Champs requis manquants.' });

  const isEmailContact = EMAIL_REGEX.test(contact);
  const subject = sanitizeHeaderValue(`Demande rapide — ${name} | Sandrine Voyance`);
  const text = ['Nouvelle demande rapide depuis sandrinevoyance.com', '', `Nom : ${name}`, `Contact : ${contact}`, '', 'Message :', message].join('\n');
  const html = `<div style="background:#F5F5F5;padding:32px 16px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0A0A0A;"><div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E5;padding:32px;"><p style="margin:0 0 8px 0;font-size:12px;color:#525252;letter-spacing:0.06em;">SANDRINE VOYANCE · DEMANDE RAPIDE</p><h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:28px;font-weight:400;color:#0A0A0A;">Nouvelle demande rapide</h1><p style="margin:0 0 10px 0;font-size:14px;"><strong>Nom :</strong> ${escapeHtml(name)}</p><p style="margin:0 0 18px 0;font-size:14px;"><strong>Contact :</strong> ${escapeHtml(contact)}</p><div style="background:#FAFAFA;border:1px solid #E5E5E5;padding:14px;font-size:14px;line-height:1.6;color:#525252;"><strong style="display:block;color:#0A0A0A;margin-bottom:6px;">Message</strong>${escapeHtml(message).replace(/\n/g, '<br />')}</div></div></div>`;

  const fromAddress = process.env.SMTP_FROM || 'Sandrine Voyance <contact@sandrinespirituelle.com>';
  const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
  const smtpPort = Number(process.env.SMTP_PORT || '465');
  const smtpUser = process.env.SMTP_USER || 'contact@sandrinespirituelle.com';
  const smtpPass = process.env.SMTP_PASS || '';
  const notifyTo = (process.env.SMTP_NOTIFY_TO ?? 'contact@sandrinespirituelle.com').trim();

  try {
    if (process.env.RESEND_API_KEY) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: fromAddress, to: [notifyTo || 'contact@sandrinespirituelle.com'], reply_to: isEmailContact ? contact : 'contact@sandrinespirituelle.com', subject, text, html }),
      });
      if (!resendRes.ok) return res.status(502).json({ sent: false, reason: 'EMAIL_SEND_FAILED' });
      return res.json({ sent: true, provider: 'resend' });
    }
    if (smtpPass) {
      const transporter = nodemailer.createTransport({ host: smtpHost, port: smtpPort, secure: smtpPort === 465, auth: { user: smtpUser, pass: smtpPass } });
      await transporter.sendMail({ from: fromAddress, to: notifyTo || 'contact@sandrinespirituelle.com', replyTo: isEmailContact ? contact : 'contact@sandrinespirituelle.com', subject, text, html });
      return res.json({ sent: true, provider: 'smtp' });
    }
    return res.json({ sent: false, reason: 'EMAIL_PROVIDER_NOT_CONFIGURED' });
  } catch (error) {
    console.error('Erreur lors de l’envoi du message rapide:', error);
    return res.status(500).json({ sent: false, reason: 'EMAIL_SEND_FAILED' });
  }
}
