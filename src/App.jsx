import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { ThemeProvider } from './context/ThemeContext';
import { GoldRateProvider } from './context/GoldRateContext';
import { TrousseauProvider } from './context/TrousseauContext';
import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import { Preloader } from './components/Preloader';
import { PageCurtain } from './components/PageCurtain';
import { TrousseauDrawer } from './components/TrousseauDrawer';

const Home = lazy(() => import('./pages/Home'));
const Collections = lazy(() => import('./pages/Collections'));
const CollectionDetail = lazy(() => import('./pages/CollectionDetail'));
const SavingsPlans = lazy(() => import('./pages/SavingsPlans'));
const DigiGold = lazy(() => import('./pages/DigiGold'));
const Exchange = lazy(() => import('./pages/Exchange'));
const Purity = lazy(() => import('./pages/Purity'));
const Showrooms = lazy(() => import('./pages/Showrooms'));
const BookAppointment = lazy(() => import('./pages/BookAppointment'));
const Contact = lazy(() => import('./pages/Contact'));
const About = lazy(() => import('./pages/About'));
const Faq = lazy(() => import('./pages/Faq'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteFallback() {
  return (
    <div style={{ minHeight: '72vh', display: 'grid', placeItems: 'center', paddingTop: 96 }}>
      <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.92rem' }}>
        Preparing GRT Atelier...
      </div>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Smooth wheel scrolling via Lenis (disabled automatically when reduced-motion is preferred)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Scroll to top or hash target on route change
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      {!preloaderDone && <Preloader onFinish={() => setPreloaderDone(true)} />}

      <Nav />
      <TrousseauDrawer />

      <main id="main-content">
        <AnimatePresence mode="wait">
          <PageCurtain key={location.pathname} routeKey={location.pathname} />
        </AnimatePresence>

        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/collections/:slug" element={<CollectionDetail />} />
            <Route path="/savings-plans" element={<SavingsPlans />} />
            <Route path="/digi-gold" element={<DigiGold />} />
            <Route path="/exchange" element={<Exchange />} />
            <Route path="/purity" element={<Purity />} />
            <Route path="/showrooms" element={<Showrooms />} />
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <GoldRateProvider>
          <TrousseauProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </TrousseauProvider>
        </GoldRateProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
