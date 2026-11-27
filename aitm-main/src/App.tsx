import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ContentProvider } from './store/contentStore';
import { PublicLayout } from './components/Layout';
import { DynamicPage } from './pages/DynamicPage';

const NewsDetailPage = lazy(() =>
  import('./pages/NewsDetailPage').then((m) => ({ default: m.NewsDetailPage }))
);
const ProgramDetailPage = lazy(() =>
  import('./pages/ProgramDetailPage').then((m) => ({ default: m.ProgramDetailPage }))
);
const FaqsPage = lazy(() =>
  import('./pages/ExtraPublicPages').then((m) => ({ default: m.FaqsPage }))
);
const ApplyPage = lazy(() =>
  import('./pages/ExtraPublicPages').then((m) => ({ default: m.ApplyPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/ExtraPublicPages').then((m) => ({ default: m.NotFoundPage }))
);
const AdminPanel = lazy(() =>
  import('./admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-white">
    <div className="space-y-3 text-center">
      <div className="w-12 h-1 bg-[#E1601C] mx-auto animate-pulse" />
      <span className="font-label text-[10px] tracking-[0.26em] text-[#6B7080]">LOADING</span>
    </div>
  </div>
);

const PublicShell: React.FC = () => (
  <PublicLayout>
    <Suspense fallback={<RouteFallback />}>
      <Outlet />
    </Suspense>
  </PublicLayout>
);

export function App() {
  return (
    <ContentProvider>
      <BrowserRouter>
        <Routes>
          {/* Standalone Admin CMS Route (never linked from public site) */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AdminPanel />
              </Suspense>
            }
          />

          {/* Public Institutional Website Routes */}
          <Route element={<PublicShell />}>
            <Route path="/" element={<DynamicPage pageId="home" />} />
            <Route path="/about" element={<DynamicPage pageId="about" />} />
            <Route path="/apprenticeship" element={<DynamicPage pageId="apprenticeship" />} />
            <Route path="/skill-development" element={<DynamicPage pageId="skill-development" />} />
            <Route path="/csr" element={<DynamicPage pageId="csr" />} />
            <Route path="/gallery" element={<DynamicPage pageId="gallery" />} />
            <Route path="/contact" element={<DynamicPage pageId="contact" />} />
            <Route path="/news/:slug" element={<NewsDetailPage />} />
            <Route path="/programs/:slug" element={<ProgramDetailPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/privacy" element={<DynamicPage pageId="privacy" />} />
            <Route path="/terms" element={<DynamicPage pageId="terms" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ContentProvider>
  );
}

export default App;
