import { MessageCircle } from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/33788223077';

export function WhatsAppFloatingButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter Sandrine sur WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 bg-black text-white dark:bg-white dark:text-black border border-neutral-800 dark:border-neutral-200 shadow-sm hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="text-xs font-medium whitespace-nowrap hidden sm:inline">WhatsApp</span>
    </a>
  );
}
