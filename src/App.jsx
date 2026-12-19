import { Suspense, lazy } from 'react';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';

// Lazy-loaded pages â€” each downloads only when its route is visited
const PageNotFound = lazy(() => import('@/pages/PageNotFound'));
import Home from '@/pages/Home';
const Planner = lazy(() => import('@/pages/Planner'));
const Opportunities = lazy(() => import('@/pages/Opportunities'));
const OpportunityDetail = lazy(() => import('@/pages/OpportunityDetail'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogPostDetail = lazy(() => import('@/pages/BlogPostDetail'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Disclaimer = lazy(() => import('@/pages/Disclaimer'));
const CookiePolicy = lazy(() => import('@/pages/CookiePolicy'));
const FAQ = lazy(() => import('@/pages/FAQ'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Guides = lazy(() => import('@/pages/Guides'));
const PublishingPolicy = lazy(() => import('@/pages/PublishingPolicy'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const Editorial = lazy(() => import("@/pages/admin/Editorial"));
const SeoAgent = lazy(() => import('@/pages/admin/SeoAgent'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminOpportunities = lazy(() => import('@/pages/admin/AdminOpportunities'));
const AdminOpportunityForm = lazy(() => import('@/pages/admin/AdminOpportunityForm'));
const AdminBulkImport = lazy(() => import('@/pages/admin/AdminBulkImport'));
const AdminSubmissions = lazy(() => import('@/pages/admin/AdminSubmissions'));
const AdminBlog = lazy(() => import('@/pages/admin/AdminBlog'));
const AdminLeads = lazy(() => import('@/pages/admin/AdminLeads'));

const PageLoader = () => (
  <div className="route-placeholder" role="status"><span className="sr-only">Loading page</span><i/><i/><i/></div>
);

const AuthenticatedApp = () => {
  // NOTE: previously this component blocked *every* route (including the public
  // homepage, opportunity listings, blog, etc.) behind a full-screen spinner
  // until the Supabase session check resolved. That meant search engine
  // crawlers and every first-time visitor saw a blank spinner before any
  // content rendered. Public pages don't need auth at all, so we no longer
  // gate them here — `ProtectedRoute` (used only for /dashboard) already
  // handles its own auth-loading state for the one route that actually
  // requires a logged-in user.

  // Render the main app
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth routes â€” standalone, no layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin panel â€” admin-only, own layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="editorial" element={<Editorial />} />
          <Route path="seo" element={<SeoAgent />} />
          <Route index element={<AdminDashboard />} />
          <Route path="opportunities" element={<AdminOpportunities />} />
          <Route path="opportunities/new" element={<AdminOpportunityForm />} />
          <Route path="opportunities/bulk-import" element={<AdminBulkImport />} />
          <Route path="opportunities/:id/edit" element={<AdminOpportunityForm />} />
          <Route path="submissions" element={<AdminSubmissions />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="leads" element={<AdminLeads />} />
        </Route>

        {/* Main site â€” public layout with navbar + footer */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/opportunities/:id" element={<OpportunityDetail />} />
          <Route path="/guides/:slug?" element={<Guides />} />
          <Route path="/editorial-policy" element={<PublishingPolicy />} />
          <Route path="/advertising" element={<PublishingPolicy />} />
          <Route path="/blog"  element={<Blog />} />
          <Route path="/blog/:id" element={<BlogPostDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/faq" element={<FAQ />} />

          {/* Protected â€” requires login */}
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App


