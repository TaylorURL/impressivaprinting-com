import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClickSpark from '@components/motion/ClickSpark.jsx';
import Layout from '@components/layout/Layout.jsx';
import ProtectedRoute from '@components/routing/ProtectedRoute.jsx';
import RouteErrorBoundary from '@components/routing/RouteErrorBoundary.jsx';
import RouteFallback from '@components/routing/RouteFallback.jsx';
import RouteHead from '@components/routing/RouteHead.jsx';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { withBuildRefresh } from '@/services/routes/ChunkRecoveryService.js';
import HomeView from '@views/home/HomeView.jsx';

// Home ships in the entry chunk because most visitors land there. Every other route
// is its own chunk, which keeps the portal and admin out of the storefront download.
const ServicesView = lazy(withBuildRefresh(() => import('@views/services/ServicesView.jsx')));
const ServiceDetailView = lazy(
  withBuildRefresh(() => import('@views/services/ServiceDetailView.jsx')),
);
const QuoteView = lazy(withBuildRefresh(() => import('@views/quotes/QuoteView.jsx')));
const OrderingView = lazy(withBuildRefresh(() => import('@views/ordering/OrderingView.jsx')));
const WorkView = lazy(withBuildRefresh(() => import('@views/work/WorkView.jsx')));
const AboutView = lazy(withBuildRefresh(() => import('@views/companies/AboutView.jsx')));
const ContactView = lazy(withBuildRefresh(() => import('@views/companies/ContactView.jsx')));
const PrivacyView = lazy(withBuildRefresh(() => import('@views/legal/PrivacyView.jsx')));
const TermsView = lazy(withBuildRefresh(() => import('@views/legal/TermsView.jsx')));
const LoginView = lazy(withBuildRefresh(() => import('@views/auth/LoginView.jsx')));
const SignupView = lazy(withBuildRefresh(() => import('@views/auth/SignupView.jsx')));
const ForgotPasswordView = lazy(
  withBuildRefresh(() => import('@views/auth/ForgotPasswordView.jsx')),
);
const ResetPasswordView = lazy(withBuildRefresh(() => import('@views/auth/ResetPasswordView.jsx')));
const NotFoundView = lazy(withBuildRefresh(() => import('@views/errors/NotFoundView.jsx')));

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
              <Route path={ROUTES.home} element={<HomeView />} />
              <Route path={ROUTES.products} element={<ServicesView />} />
              <Route path={`${ROUTES.products}/:serviceId`} element={<ServiceDetailView />} />
              <Route path={ROUTES.quote} element={<QuoteView />} />
              <Route path={ROUTES.ordering} element={<OrderingView />} />
              <Route path={ROUTES.work} element={<WorkView />} />
              <Route path={ROUTES.about} element={<AboutView />} />
              <Route path={ROUTES.contact} element={<ContactView />} />
              <Route path={ROUTES.privacy} element={<PrivacyView />} />
              <Route path={ROUTES.terms} element={<TermsView />} />
              <Route path={ROUTES.login} element={<LoginView />} />
              <Route path={ROUTES.signup} element={<SignupView />} />
              <Route path={ROUTES.forgotPassword} element={<ForgotPasswordView />} />
              <Route path={ROUTES.resetPassword} element={<ResetPasswordView />} />
              <Route path="*" element={<NotFoundView />} />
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
