import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const TIME_REGEX = /^[0-9]{2}:[0-9]{2}$/;

const FORMAT_TEXT: Record<string, string> = {
  whatsapp: 'WhatsApp (échange direct sur WhatsApp)',
  mail: 'E-mail (échange et suivi par e-mail)',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatFrenchDateServer(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

interface ConfirmationPayload {
  appointmentId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceTitle: string;
  durationMinutes: number;
  priceEur: number;
  format: 'whatsapp' | 'mail';
  date: string;
  time: string;
  notes?: string;
}

function buildConfirmationEmail(payload: ConfirmationPayload) {
  const formattedDate = formatFrenchDateServer(payload.date);
  const formatLabel = FORMAT_TEXT[payload.format] || payload.format;
  const subject = sanitizeHeaderValue(
    `Confirmation de rendez-vous — ${formattedDate} à ${payload.time} | Sandrine Voyance`
  );

  const safeName = escapeHtml(payload.clientName);
  const safeService = escapeHtml(payload.serviceTitle);
  const safeFormat = escapeHtml(formatLabel);
  const safeDate = escapeHtml(formattedDate);
  const safeTime = escapeHtml(payload.time);
  const safePhone = payload.clientPhone ? escapeHtml(payload.clientPhone) : '';
  const safeNotes = payload.notes ? escapeHtml(payload.notes) : '';
  const safeId = escapeHtml(payload.appointmentId);

  const text = [
    `Bonjour ${payload.clientName},`,
    '',
    'Votre rendez-vous sur sandrinevoyance.com est bien enregistré.',
    '',
    `Référence : ${payload.appointmentId}`,
    `Consultation : ${payload.serviceTitle} (${payload.durationMinutes} min · ${payload.priceEur} €)`,
    `Date : ${formattedDate} à ${payload.time} (heure de Paris)`,
    `Modalité : ${formatLabel}`,
    payload.clientPhone ? `Téléphone : ${payload.clientPhone}` : null,
    payload.notes ? `Votre note : ${payload.notes}` : null,
    '',
    'Pour toute précision préalable ou pour votre suivi client, vous pouvez répondre à ce message ou contacter Sandrine sur WhatsApp : +33 7 88 22 30 77 (https://wa.me/33788223077).',
    '',
    'Bien cordialement,',
    'Sandrine — sandrinevoyance.com',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const html = `
  <div style="background:#F5F5F5;padding:32px 16px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0A0A0A;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E5;padding:32px;">
      <p style="margin:0 0 8px 0;font-size:12px;color:#525252;letter-spacing:0.06em;">SANDRINE VOYANCE · SANDRINEVOYANCE.COM</p>
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:28px;font-weight:400;color:#0A0A0A;">
        Confirmation de votre rendez-vous
      </h1>
      <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#525252;">
        Bonjour ${safeName}, votre consultation avec Sandrine est confirmée. Voici le récapitulatif de votre séance :
      </p>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #E5E5E5;border-bottom:1px solid #E5E5E5;margin-bottom:24px;">
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#525252;">Consultation</td>
          <td style="padding:10px 0;font-size:14px;font-weight:600;text-align:right;color:#0A0A0A;">${safeService}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#525252;border-top:1px solid #F0F0F0;">Date et heure</td>
          <td style="padding:10px 0;font-size:14px;font-weight:600;text-align:right;border-top:1px solid #F0F0F0;color:#0A0A0A;">${safeDate} · ${safeTime}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#525252;border-top:1px solid #F0F0F0;">Modalité</td>
          <td style="padding:10px 0;font-size:14px;text-align:right;border-top:1px solid #F0F0F0;color:#0A0A0A;">${safeFormat}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#525252;border-top:1px solid #F0F0F0;">Durée &amp; Honoraires</td>
          <td style="padding:10px 0;font-size:14px;text-align:right;border-top:1px solid #F0F0F0;color:#0A0A0A;">${payload.durationMinutes} min · ${payload.priceEur} €</td>
        </tr>
        ${
          safePhone
            ? `<tr><td style="padding:10px 0;font-size:13px;color:#525252;border-top:1px solid #F0F0F0;">Téléphone</td><td style="padding:10px 0;font-size:14px;text-align:right;border-top:1px solid #F0F0F0;color:#0A0A0A;">${safePhone}</td></tr>`
            : ''
        }
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#525252;border-top:1px solid #F0F0F0;">Référence</td>
          <td style="padding:10px 0;font-size:12px;color:#525252;text-align:right;border-top:1px solid #F0F0F0;">${safeId}</td>
        </tr>
      </table>
      ${
        safeNotes
          ? `<div style="background:#FAFAFA;border:1px solid #E5E5E5;padding:14px;margin-bottom:24px;font-size:13px;color:#525252;">
              <strong style="display:block;color:#0A0A0A;margin-bottom:4px;">Votre intention :</strong>
              ${safeNotes}
             </div>`
          : ''
      }
      <p style="margin:0;font-size:13px;line-height:1.6;color:#525252;">
        Pour toute précision préalable ou pour votre suivi client, contactez Sandrine sur <a href="https://wa.me/33788223077" style="color:#0A0A0A;font-weight:600;">WhatsApp (+33 7 88 22 30 77)</a>.
      </p>
    </div>
  </div>`;

  return { subject, text, html };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/send-booking-confirmation', async (req, res) => {
    const body = req.body as Partial<ConfirmationPayload> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Requête invalide.' });
    }

    const clientName =
      typeof body.clientName === 'string' ? body.clientName.trim().slice(0, 100) : '';
    const clientEmail =
      typeof body.clientEmail === 'string'
        ? sanitizeHeaderValue(body.clientEmail).slice(0, 150)
        : '';
    const clientPhone =
      typeof body.clientPhone === 'string' ? body.clientPhone.trim().slice(0, 30) : '';
    const serviceTitle =
      typeof body.serviceTitle === 'string' ? body.serviceTitle.trim().slice(0, 120) : '';
    const appointmentId =
      typeof body.appointmentId === 'string' ? body.appointmentId.trim().slice(0, 128) : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const format =
      body.format === 'whatsapp' || body.format === 'mail'
        ? body.format
        : null;
    const durationMinutes = Number(body.durationMinutes);
    const priceEur = Number(body.priceEur);
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';

    if (
      !clientName ||
      !EMAIL_REGEX.test(clientEmail) ||
      !serviceTitle ||
      !appointmentId ||
      !DATE_REGEX.test(date) ||
      !TIME_REGEX.test(time) ||
      !format ||
      !Number.isFinite(durationMinutes) ||
      durationMinutes < 10 ||
      durationMinutes > 180 ||
      !Number.isFinite(priceEur) ||
      priceEur < 10 ||
      priceEur > 5000
    ) {
      return res.status(400).json({
        error: 'Champs de confirmation de rendez-vous incomplets ou invalides.',
      });
    }

    const emailContent = buildConfirmationEmail({
      appointmentId,
      clientName,
      clientEmail,
      clientPhone,
      serviceTitle,
      durationMinutes,
      priceEur,
      format,
      date,
      time,
      notes,
    });

    const fromAddress =
      process.env.SMTP_FROM || 'Sandrine Voyance <contact@sandrinespirituelle.com>';
    const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
    const smtpPort = Number(process.env.SMTP_PORT || '465');
    const smtpUser = process.env.SMTP_USER || 'contact@sandrinespirituelle.com';
    const smtpPass = process.env.SMTP_PASS || '';
    const notifyTo =
      (process.env.SMTP_NOTIFY_TO ?? 'contact@sandrinespirituelle.com').trim();

    try {
      if (process.env.RESEND_API_KEY) {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [clientEmail],
            reply_to: 'contact@sandrinespirituelle.com',
            ...(notifyTo && EMAIL_REGEX.test(notifyTo) ? { bcc: [notifyTo] } : {}),
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html,
          }),
        });

        if (!resendRes.ok) {
          const errBody = await resendRes.text();
          console.error('Resend API error:', errBody);
          return res.status(502).json({
            sent: false,
            reason: 'EMAIL_SEND_FAILED',
          });
        }

        return res.json({ sent: true, provider: 'resend' });
      }

      if (smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: fromAddress,
          to: clientEmail,
          replyTo: 'contact@sandrinespirituelle.com',
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });

        if (notifyTo && EMAIL_REGEX.test(notifyTo)) {
          await transporter.sendMail({
            from: fromAddress,
            to: notifyTo,
            replyTo: clientEmail,
            subject: sanitizeHeaderValue(
              `Nouveau rendez-vous — ${clientName} (${date} à ${time})`
            ),
            text: emailContent.text,
            html: emailContent.html,
          });
        }

        return res.json({ sent: true, provider: 'smtp' });
      }

      return res.json({
        sent: false,
        reason: 'EMAIL_PROVIDER_NOT_CONFIGURED',
      });
    } catch (error) {
      console.error('Erreur lors de l’envoi de l’e-mail de confirmation:', error);
      return res.status(500).json({
        sent: false,
        reason: 'EMAIL_SEND_FAILED',
      });
    }
  });

  app.post('/api/send-contact-message', async (req, res) => {
    const body = req.body as
      | { name?: string; contact?: string; message?: string }
      | undefined;

    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Requête invalide.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
    const contact = typeof body.contact === 'string' ? body.contact.trim().slice(0, 150) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (!name || !contact || !message) {
      return res.status(400).json({ error: 'Champs requis manquants.' });
    }

    const isEmailContact = EMAIL_REGEX.test(contact);
    const safeName = escapeHtml(name);
    const safeContact = escapeHtml(contact);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
    const subject = sanitizeHeaderValue(`Demande rapide — ${name} | Sandrine Voyance`);
    const text = [
      'Nouvelle demande rapide depuis sandrinevoyance.com',
      '',
      `Nom : ${name}`,
      `Contact : ${contact}`,
      '',
      'Message :',
      message,
    ].join('\n');
    const html = `
      <div style="background:#F5F5F5;padding:32px 16px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0A0A0A;">
        <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E5;padding:32px;">
          <p style="margin:0 0 8px 0;font-size:12px;color:#525252;letter-spacing:0.06em;">SANDRINE VOYANCE · DEMANDE RAPIDE</p>
          <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:28px;font-weight:400;color:#0A0A0A;">Nouvelle demande rapide</h1>
          <p style="margin:0 0 10px 0;font-size:14px;"><strong>Nom :</strong> ${safeName}</p>
          <p style="margin:0 0 18px 0;font-size:14px;"><strong>Contact :</strong> ${safeContact}</p>
          <div style="background:#FAFAFA;border:1px solid #E5E5E5;padding:14px;font-size:14px;line-height:1.6;color:#525252;">
            <strong style="display:block;color:#0A0A0A;margin-bottom:6px;">Message</strong>
            ${safeMessage}
          </div>
        </div>
      </div>`;

    const fromAddress =
      process.env.SMTP_FROM || 'Sandrine Voyance <contact@sandrinespirituelle.com>';
    const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
    const smtpPort = Number(process.env.SMTP_PORT || '465');
    const smtpUser = process.env.SMTP_USER || 'contact@sandrinespirituelle.com';
    const smtpPass = process.env.SMTP_PASS || '';
    const notifyTo =
      (process.env.SMTP_NOTIFY_TO ?? 'contact@sandrinespirituelle.com').trim();

    try {
      if (process.env.RESEND_API_KEY) {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [notifyTo || 'contact@sandrinespirituelle.com'],
            reply_to: isEmailContact ? contact : 'contact@sandrinespirituelle.com',
            subject,
            text,
            html,
          }),
        });
        if (!resendRes.ok) {
          const errBody = await resendRes.text();
          console.error('Resend API error:', errBody);
          return res.status(502).json({ sent: false, reason: 'EMAIL_SEND_FAILED' });
        }
        return res.json({ sent: true, provider: 'resend' });
      }

      if (smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: fromAddress,
          to: notifyTo || 'contact@sandrinespirituelle.com',
          replyTo: isEmailContact ? contact : 'contact@sandrinespirituelle.com',
          subject,
          text,
          html,
        });

        return res.json({ sent: true, provider: 'smtp' });
      }

      return res.json({ sent: false, reason: 'EMAIL_PROVIDER_NOT_CONFIGURED' });
    } catch (error) {
      console.error('Erreur lors de l’envoi du message rapide:', error);
      return res.status(500).json({ sent: false, reason: 'EMAIL_SEND_FAILED' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || '3000');
  app.listen(port, '0.0.0.0', () => {
    console.log(`Serveur Sandrine Voyance actif sur le port ${port}`);
  });
}

void startServer();
