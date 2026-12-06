import { useEffect, useState } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ConfirmationPage } from './pages/ConfirmationPage';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('sandrine_theme');
  return saved === 'dark' ? 'dark' : 'light';
}

function Layout() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('sandrine_theme', theme);
  }, [theme]);

  useEffect(() => {
    // Scroll to hash targets on route changes (e.g. /#rendez-vous)
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    } else if (location.pathname !== '/') {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-50 transition-colors">
      <Header />
      <div className="flex-1">
        <Outlet context={{ theme, setTheme }} />
      </div>
      <Footer theme={theme} onThemeChange={setTheme} />
      <WhatsAppFloatingButton />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/prestations/:serviceId" element={<ServiceDetailPage />} />
            <Route path="/confirmation/:appointmentId" element={<ConfirmationPage />} />
            <Route path="/confirmation" element={<ConfirmationPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
