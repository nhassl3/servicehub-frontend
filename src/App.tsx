import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ScrollToTop } from './hooks/useScrollToTop'

import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AuthCallbackPage } from './pages/AuthCallbackPage'
import { BalancePage } from './pages/BalancePage'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import { CreateSellerPage } from './pages/CreateSellerPage'
import { EmailVerificationPage } from './pages/EmailVerificationPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { RequestResetPasswordPage } from './pages/RequestResetPassword'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SellerDashboardPage } from './pages/SellerDashboardPage'
import { SellerProfilePage } from './pages/SellerProfilePage'
import { WishlistPage } from './pages/WishlistPage'

const HomePreview = import.meta.env.DEV
  ? lazy(() => import('./pages/HomePreview').then(({ HomePreview }) => ({ default: HomePreview })))
  : null

const AuthPreview = import.meta.env.DEV
  ? lazy(() => import('./pages/AuthPreview').then(({ AuthPreview }) => ({ default: AuthPreview })))
  : null

// Guard: redirect to /login if not authenticated, or to /verify-email if email not verified
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isEmailVerified } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isEmailVerified) return <Navigate to="/verify-email" replace />;
  return <>{children}</>;
}

// Guard: only allow access to /verify-email when authenticated but email not verified
function RequireVerifiedEmail({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isEmailVerified } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isEmailVerified) return <Navigate to="/" replace />;
  return <>{children}</>;
}

// Guard: redirect to / if already authenticated
function RequireGuest({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {HomePreview && (
        <Route path="preview/2.0" element={<Suspense><HomePreview /></Suspense>} />
      )}
      {AuthPreview && (['login', 'register'] as const).map(mode => (
        <Route key={mode} path={`preview/2.0/${mode}`}
          element={<RequireGuest><Suspense><AuthPreview mode={mode} /></Suspense></RequireGuest>} />
      ))}
      <Route element={<Layout />}>
        {/* Public */}
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="sellers/:username" element={<SellerProfilePage />} />

        <Route path="/auth/callback" element={<AuthCallbackPage />} />

        {/* Guest-only */}
        <Route path="login" element={<RequireGuest><LoginPage /></RequireGuest>} />
        <Route path="register" element={<RequireGuest><RegisterPage /></RequireGuest>} />
         <Route path="request-reset-password" element={<RequireGuest><RequestResetPasswordPage /></RequireGuest>} />
        <Route path="reset-password" element={<RequireGuest><ResetPasswordPage /></RequireGuest>} />

        {/* Email verification */}
        <Route path="verify-email" element={<RequireVerifiedEmail><EmailVerificationPage /></RequireVerifiedEmail>} />

        {/* Protected */}
        <Route path="cart" element={<RequireAuth><CartPage /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />
        <Route path="orders/:id" element={<RequireAuth><OrderDetailPage /></RequireAuth>} />
        <Route path="wishlist" element={<RequireAuth><WishlistPage /></RequireAuth>} />
        <Route path="balance" element={<RequireAuth><BalancePage /></RequireAuth>} />
        <Route path="sellers/create" element={<RequireAuth><CreateSellerPage /></RequireAuth>} />
        <Route path="seller/dashboard" element={<RequireAuth><SellerDashboardPage /></RequireAuth>} />
        <Route path="admin/dashboard" element={<RequireAuth><AdminDashboardPage /></RequireAuth>} /> 

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
