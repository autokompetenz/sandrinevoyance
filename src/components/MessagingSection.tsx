import { useState } from 'react';
import { ArrowRight, Check, MessageCircle, Send } from 'lucide-react';

const WHATSAPP_NUMBER = '33788223077';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
const WHATSAPP_DISPLAY = '+33 7 88 22 30 77';

export function MessagingSection() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const safeName = name.trim().slice(0, 100);
    const safeContact = contact.trim().slice(0, 150);
    const safeMessage = message.trim().slice(0, 2000);

    if (!safeName || !safeContact || !safeMessage) {
      setError('Veuillez renseigner votre nom, un contact et votre message.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/send-contact-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: safeName, contact: safeContact, message: safeMessage }),
      });
      const data = (await res.json().catch(() => ({}))) as { sent?: boolean };
      if (res.ok && data.sent) {
        setSent(true);
        setName('');
        setContact('');
        setMessage('');
      } else {
        setError('Le message n’a pas pu être envoyé pour le moment. Vous pouvez contacter Sandrine directement sur WhatsApp.');
      }
    } catch {
      setError('Le message n’a pas pu être envoyé pour le moment. Vous pouvez contacter Sandrine directement sur WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="messagerie"
      className="py-20 md:py-24 bg-black text-white border-b border-neutral-800"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-neutral-400 mb-3">
              Suivi client · WhatsApp &amp; e-mail
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Un suivi simple, direct et confidentiel
            </h2>
          </div>

          <p className="text-xs text-neutral-400 inline-flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-white" />
            <span>Réponse via WhatsApp au {WHATSAPP_DISPLAY}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-neutral-950 border border-neutral-800 p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <h3 className="font-display text-2xl text-white mb-2">
                Contactez Sandrine sur WhatsApp
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed mb-4">
                Pour toute question avant votre séance, un complément d’information
                ou votre suivi client, écrivez directement sur WhatsApp. C’est le
                moyen le plus rapide.
              </p>
              <p className="text-sm text-white font-medium tabular-nums">
                {WHATSAPP_DISPLAY}
              </p>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-white text-black hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 self-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Ouvrir WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-7 bg-neutral-950 border border-neutral-800 p-8 sm:p-10">
            <h3 className="font-display text-2xl text-white mb-2">
              Demande rapide
            </h3>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6">
              Laissez un message rapide par e-mail. Sandrine vous répondra dès que possible.
            </p>

            {sent ? (
              <div className="border border-neutral-700 bg-black p-5 flex items-start gap-3">
                <Check className="w-4 h-4 text-white mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">Message envoyé.</p>
                  <p className="text-sm text-neutral-300 mt-1">Votre demande a bien été transmise. Pour une réponse plus rapide, vous pouvez aussi écrire sur WhatsApp.</p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-4 text-xs text-neutral-400 hover:text-white underline underline-offset-4"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quick-name" className="block text-xs text-neutral-400 mb-1.5">
                      Nom
                    </label>
                    <input
                      id="quick-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Votre nom"
                      className="w-full px-3.5 py-2.5 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="quick-contact" className="block text-xs text-neutral-400 mb-1.5">
                      E-mail ou téléphone
                    </label>
                    <input
                      id="quick-contact"
                      type="text"
                      required
                      maxLength={150}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="vous@exemple.fr ou +33…"
                      className="w-full px-3.5 py-2.5 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="quick-message" className="block text-xs text-neutral-400 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="quick-message"
                    required
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Votre demande ou votre question..."
                    className="w-full px-3.5 py-2.5 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none resize-y"
                  />
                </div>

                {error && (
                  <div role="alert" className="p-3 border border-red-800 bg-neutral-900 text-xs text-red-400">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 pt-1">
                  <p className="text-[11px] text-neutral-500">Réponse sous 24 h ouvrées (indicatif).</p>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-white text-black hover:bg-neutral-200 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? 'Envoi...' : 'Envoyer la demande'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
