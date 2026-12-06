import { useEffect, useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ConsultationsSection } from './components/ConsultationsSection';
import { ApproachSection } from './components/ApproachSection';
import { BookingSection } from './components/BookingSection';
import { MessagingSection } from './components/MessagingSection';
import { Footer } from './components/Footer';
import { ServiceId } from './types/voyance';

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('sandrine_theme');
  return saved === 'dark' ? 'dark' : 'light';
}

function SandrineVoyanceApp() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceId>('consultation-15');
  const [draftMessageSubject, setDraftMessageSubject] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('sandrine_theme', theme);
  }, [theme]);

  const handleSelectServiceFromCatalog = (serviceId: ServiceId) => {
    setSelectedServiceId(serviceId);
    scrollToSection('rendez-vous');
  };

  const handleOpenMessagingWithSubject = (subject: string) => {
    setDraftMessageSubject(subject);
    scrollToSection('messagerie');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-50 transition-colors">
      <Header onBookClick={() => scrollToSection('rendez-vous')} />

      <main className="flex-1">
        <HeroSection
          theme={theme}
          onThemeChange={setTheme}
          onBookClick={() => scrollToSection('rendez-vous')}
          onMessageClick={() => scrollToSection('messagerie')}
        />

        <ConsultationsSection
          selectedServiceId={selectedServiceId}
          onSelectService={handleSelectServiceFromCatalog}
        />

        <ApproachSection />

        <BookingSection
          selectedServiceId={selectedServiceId}
          onSelectServiceId={setSelectedServiceId}
          onOpenMessagingWithSubject={handleOpenMessagingWithSubject}
        />

        <MessagingSection
          draftSubject={draftMessageSubject}
          onClearDraftSubject={() => setDraftMessageSubject('')}
        />
      </main>

      <Footer theme={theme} onThemeChange={setTheme} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SandrineVoyanceApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
