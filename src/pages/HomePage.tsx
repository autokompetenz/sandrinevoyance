import { useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { ConsultationsSection } from '../components/ConsultationsSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { ApproachSection } from '../components/ApproachSection';
import { BookingSection } from '../components/BookingSection';
import { GiftCardSection } from '../components/GiftCardSection';
import { MessagingSection } from '../components/MessagingSection';
import { FAQSection } from '../components/FAQSection';
import { LegalSection } from '../components/LegalSection';
import { ServiceId, SERVICES } from '../types/voyance';

type LayoutContext = {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
};

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function HomePage() {
  const location = useLocation();
  const { theme, setTheme } = useOutletContext<LayoutContext>();
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceId>('consultation-15');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const serviceParam = params.get('service');
    if (serviceParam && SERVICES.some((s) => s.id === serviceParam)) {
      setSelectedServiceId(serviceParam as ServiceId);
    }
  }, [location.search]);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => scrollToSection(id), 60);
    } else if (location.pathname === '/' && !location.search) {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.search, location.hash]);

  const handleSelectServiceFromCatalog = (serviceId: ServiceId) => {
    setSelectedServiceId(serviceId);
    scrollToSection('rendez-vous');
  };

  return (
    <main className="flex-1">
      <HeroSection
        theme={theme}
        onThemeChange={setTheme}
        onBookClick={() => scrollToSection('rendez-vous')}
      />

      <ConsultationsSection
        selectedServiceId={selectedServiceId}
        onSelectService={handleSelectServiceFromCatalog}
      />

      <HowItWorksSection />

      <ApproachSection />

      <BookingSection
        selectedServiceId={selectedServiceId}
        onSelectServiceId={setSelectedServiceId}
      />

      <GiftCardSection />

      <MessagingSection />

      <FAQSection />

      <LegalSection />
    </main>
  );
}
