import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { AiAssistant } from './components/AiAssistant';

import { HomePage } from './pages/HomePage';
import { AllToolsPage } from './pages/AllToolsPage';
import { SearchPage } from './pages/SearchPage';
import { CategoryPage } from './pages/CategoryPage';
import { LinkShortenerPage } from './pages/LinkShortenerPage';
import { ShortLinkResultPage } from './pages/ShortLinkResultPage';
import { ShortLinkRedirectPage } from './pages/ShortLinkRedirectPage';
import { QrCodePage } from './pages/QrCodePage';
import { WhatsAppPage } from './pages/WhatsAppPage';
import { SocialLinkPage } from './pages/SocialLinkPage';
import { PdfToolPage } from './pages/PdfToolPage';
import { BackgroundRemoverPage } from './pages/BackgroundRemoverPage';
import { PassportPhotoPage } from './pages/PassportPhotoPage';
import { ImageToUrlPage } from './pages/ImageToUrlPage';
import { TextToolPage } from './pages/TextToolPage';
import { ConverterPage } from './pages/ConverterPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { AiTextPage } from './pages/AiTextPage';
import { SignInPage } from './pages/SignInPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyLinksPage } from './pages/MyLinksPage';
import { LinkAnalyticsPage } from './pages/LinkAnalyticsPage';
import { AccountPage } from './pages/AccountPage';
import { ContactPage } from './pages/ContactPage';
import { ReportPage } from './pages/ReportPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminLinks } from './pages/admin/AdminLinks';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminTools } from './pages/admin/AdminTools';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminMessages } from './pages/admin/AdminMessages';

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink dark:bg-bg-dark dark:text-ink-dark">
      <AnnouncementBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <AiAssistant />
    </div>
  );
}

function RequireUser({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!user) {
    return (
      <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
    );
  }
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'admin') {
    return (
      <PublicShell>
        <NotFoundPage />
      </PublicShell>
    );
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Admin routes (no public header/footer/AI FAB) */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminDashboard />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/links"
        element={
          <RequireAdmin>
            <AdminLinks />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RequireAdmin>
            <AdminUsers />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/tools"
        element={
          <RequireAdmin>
            <AdminTools />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <RequireAdmin>
            <AdminSettings />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/messages"
        element={
          <RequireAdmin>
            <AdminMessages />
          </RequireAdmin>
        }
      />

      {/* Public & User routes inside PublicShell */}
      <Route
        path="*"
        element={
          <PublicShell>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tools" element={<AllToolsPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />

              {/* Link tools */}
              <Route path="/tools/link-shortener" element={<LinkShortenerPage />} />
              <Route path="/tools/link-shortener/result" element={<ShortLinkResultPage />} />
              <Route path="/tools/qr-code" element={<QrCodePage />} />
              <Route path="/tools/whatsapp-link" element={<WhatsAppPage />} />
              <Route path="/tools/social-link-builder" element={<SocialLinkPage />} />

              {/* PDF tools */}
              <Route path="/tools/merge-pdf" element={<PdfToolPage mode="merge-pdf" />} />
              <Route path="/tools/split-pdf" element={<PdfToolPage mode="split-pdf" />} />
              <Route path="/tools/compress-pdf" element={<PdfToolPage mode="compress-pdf" />} />
              <Route path="/tools/rotate-pdf" element={<PdfToolPage mode="rotate-pdf" />} />
              <Route path="/tools/images-to-pdf" element={<PdfToolPage mode="images-to-pdf" />} />
              <Route path="/tools/pdf-to-images" element={<PdfToolPage mode="pdf-to-images" />} />

              {/* Image tools */}
              <Route path="/tools/background-remover" element={<BackgroundRemoverPage />} />
              <Route path="/tools/passport-photo" element={<PassportPhotoPage />} />
              <Route path="/tools/image-to-url" element={<ImageToUrlPage />} />

              {/* Text tools */}
              <Route path="/tools/word-counter" element={<TextToolPage mode="word-counter" />} />
              <Route path="/tools/case-converter" element={<TextToolPage mode="case-converter" />} />
              <Route path="/tools/json-formatter" element={<TextToolPage mode="json-formatter" />} />

              {/* Utilities */}
              <Route
                path="/tools/unit-converter"
                element={<ConverterPage mode="unit-converter" />}
              />
              <Route
                path="/tools/bmi-calculator"
                element={<ConverterPage mode="bmi-calculator" />}
              />
              <Route path="/tools/password-generator" element={<GeneratorPage />} />

              {/* AI tools */}
              <Route path="/tools/ai-summarizer" element={<AiTextPage mode="ai-summarizer" />} />
              <Route path="/tools/ai-translator" element={<AiTextPage mode="ai-translator" />} />
              <Route path="/tools/grammar-fix" element={<AiTextPage mode="grammar-fix" />} />

              {/* Auth */}
              <Route path="/login" element={<SignInPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* User dashboard */}
              <Route
                path="/dashboard"
                element={
                  <RequireUser>
                    <DashboardPage />
                  </RequireUser>
                }
              />
              <Route
                path="/dashboard/links"
                element={
                  <RequireUser>
                    <MyLinksPage />
                  </RequireUser>
                }
              />
              <Route
                path="/dashboard/links/:id"
                element={
                  <RequireUser>
                    <LinkAnalyticsPage />
                  </RequireUser>
                }
              />
              <Route
                path="/account"
                element={
                  <RequireUser>
                    <AccountPage />
                  </RequireUser>
                }
              />

              {/* Info & Safety */}
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/privacy" element={<LegalPage mode="privacy" />} />
              <Route path="/terms" element={<LegalPage mode="terms" />} />

              {/* Short link resolution & 404 */}
              <Route path="/:code" element={<ShortLinkRedirectPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </PublicShell>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
