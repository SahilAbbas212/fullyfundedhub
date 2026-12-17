import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';

export default function Layout() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user"><div className="min-h-screen flex flex-col bg-background">
      <ScrollToTop />
      <a className="sr-only focus:not-sr-only focus:p-4" href="#content">Skip to content</a>
      <Navbar />
      <main id="content" tabIndex={-1} className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div></MotionConfig>
  );
}