import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClickSpark from '@components/motion/ClickSpark.jsx';
import Layout from '@components/layout/Layout.jsx';
import ProtectedRoute from '@components/routing/ProtectedRoute.jsx';
import RouteErrorBoundary from '@components/routing/RouteErrorBoundary.jsx';
import RouteFallback from '@components/routing/RouteFallback.jsx';
import RouteHead from '@components/routing/RouteHead.jsx';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { PUBLIC_VIEWS } from '@constants/routes/ViewConstants.js';
import { withBuildRefresh } from '@/services/routes/ChunkRecoveryService.js';

// Each of these is its own chunk, which keeps the portal and admin out of the storefront
// download. The public pages are in ViewConstants.js.
const LoginView = lazy(withBuildRefresh(() => import('@views/auth/LoginView.jsx')));
const SignupView = lazy(withBuildRefresh(() => import('@views/auth/SignupView.jsx')));
const ForgotPasswordView = lazy(
  withBuildRefresh(() => import('@views/auth/ForgotPasswordView.jsx')),
);
const ResetPasswordView = lazy(withBuildRefresh(() => import('@views/auth/ResetPasswordView.jsx')));

const PortalLayout = lazy(withBuildRefresh(() => import('@components/layout/PortalLayout.jsx')));
const PortalDashboardView = lazy(
  withBuildRefresh(() => import('@views/portal/PortalDashboardView.jsx')),
);
const PortalOrdersView = lazy(withBuildRefresh(() => import('@views/portal/PortalOrdersView.jsx')));
const NewOrderView = lazy(withBuildRefresh(() => import('@views/portal/NewOrderView.jsx')));
const PortalOrderDetailView = lazy(
  withBuildRefresh(() => import('@views/portal/PortalOrderDetailView.jsx')),
);
const PortalProfileView = lazy(
  withBuildRefresh(() => import('@views/portal/PortalProfileView.jsx')),
);

const AdminLayout = lazy(withBuildRefresh(() => import('@components/layout/AdminLayout.jsx')));
const AdminDashboardView = lazy(
  withBuildRefresh(() => import('@views/admin/AdminDashboardView.jsx')),
);
const AdminQuotesView = lazy(withBuildRefresh(() => import('@views/admin/AdminQuotesView.jsx')));
const AdminPortfolioView = lazy(
  withBuildRefresh(() => import('@views/admin/AdminPortfolioView.jsx')),
);
const AdminOrdersView = lazy(withBuildRefresh(() => import('@views/admin/AdminOrdersView.jsx')));
const AdminOrderDetailView = lazy(
  withBuildRefresh(() => import('@views/admin/AdminOrderDetailView.jsx')),
);
const AdminCustomersView = lazy(
  withBuildRefresh(() => import('@views/admin/AdminCustomersView.jsx')),
);
const AdminCustomerDetailView = lazy(
  withBuildRefresh(() => import('@views/admin/AdminCustomerDetailView.jsx')),
);

export default function App() {
  return (
    <>
      <RouteHead />
      <ClickSpark />
      {/* A lost chunk request becomes a render error; this boundary shows a page for it
          instead of a blank one. */}
      <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              {PUBLIC_VIEWS.map(({ path, View }) => (
                <Route key={path} path={path} element={<View />} />
              ))}
              <Route path={ROUTES.login} element={<LoginView />} />
              <Route path={ROUTES.signup} element={<SignupView />} />
              <Route path={ROUTES.forgotPassword} element={<ForgotPasswordView />} />
              <Route path={ROUTES.resetPassword} element={<ResetPasswordView />} />
            </Route>

            {/* /account carries no view of its own; it points at the portal. */}
            <Route path={ROUTES.account} element={<Navigate to={ROUTES.portal} replace />} />

            {/* The portal renders its own shell, so it sits beside the storefront
                layout rather than inside it. */}
            <Route
              path={ROUTES.portal}
              element={
                <ProtectedRoute>
                  <PortalLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PortalDashboardView />} />
              <Route path="orders" element={<PortalOrdersView />} />
              <Route path="orders/new" element={<NewOrderView />} />
              <Route path="orders/:orderId" element={<PortalOrderDetailView />} />
              <Route path="profile" element={<PortalProfileView />} />
            </Route>

            <Route
              path={ROUTES.admin}
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardView />} />
              <Route path="quotes" element={<AdminQuotesView />} />
              <Route path="portfolio" element={<AdminPortfolioView />} />
              <Route path="orders" element={<AdminOrdersView />} />
              <Route path="orders/:orderId" element={<AdminOrderDetailView />} />
              <Route path="customers" element={<AdminCustomersView />} />
              <Route path="customers/:customerId" element={<AdminCustomerDetailView />} />
            </Route>
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}
