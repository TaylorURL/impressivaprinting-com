import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClickSpark from '@/components/motion/ClickSpark.jsx';
import Layout from '@/components/layout/Layout.jsx';
import ProtectedRoute from '@/components/routing/ProtectedRoute.jsx';
import RouteErrorBoundary from '@/components/routing/RouteErrorBoundary.jsx';
import RouteFallback from '@/components/routing/RouteFallback.jsx';
import RouteHead from '@/components/routing/RouteHead.jsx';
import { ROUTES } from '@/constants/routes/RouteConstants.js';
import { withBuildRefresh } from '@/services/routes/ChunkRecoveryService.js';
import HomeView from '@/views/home/HomeView.jsx';

// Home ships with the entry chunk because it is the page most arrivals land
// on; every other route is its own chunk, fetched when someone navigates to
// it. The portal and the admin panel carry the whole tool surface, so keeping
// them out of the storefront download is most of the saving.
const ProductsView = lazy(withBuildRefresh(() => import('@/views/products/ProductsView.jsx')));
const WorkView = lazy(withBuildRefresh(() => import('@/views/work/WorkView.jsx')));
const AboutView = lazy(withBuildRefresh(() => import('@/views/company/AboutView.jsx')));
const ContactView = lazy(withBuildRefresh(() => import('@/views/company/ContactView.jsx')));
const Privacy = lazy(withBuildRefresh(() => import('@views/legal/Privacy.jsx')));
const Terms = lazy(withBuildRefresh(() => import('@views/legal/Terms.jsx')));
const Login = lazy(withBuildRefresh(() => import('@views/auth/Login.jsx')));
const Signup = lazy(withBuildRefresh(() => import('@views/auth/Signup.jsx')));
const ForgotPassword = lazy(withBuildRefresh(() => import('@views/auth/ForgotPassword.jsx')));
const ResetPassword = lazy(withBuildRefresh(() => import('@views/auth/ResetPassword.jsx')));
const NotFoundView = lazy(withBuildRefresh(() => import('@/views/errors/NotFoundView.jsx')));

const PortalLayout = lazy(withBuildRefresh(() => import('@/components/layout/PortalLayout.jsx')));
const PortalDashboard = lazy(withBuildRefresh(() => import('@views/portal/PortalDashboard.jsx')));
const PortalOrders = lazy(withBuildRefresh(() => import('@views/portal/PortalOrders.jsx')));
const NewOrder = lazy(withBuildRefresh(() => import('@views/portal/NewOrder.jsx')));
const PortalOrderDetail = lazy(
  withBuildRefresh(() => import('@views/portal/PortalOrderDetail.jsx')),
);
const PortalProfile = lazy(withBuildRefresh(() => import('@views/portal/PortalProfile.jsx')));

const AdminLayout = lazy(withBuildRefresh(() => import('@/components/layout/AdminLayout.jsx')));
const AdminDashboard = lazy(withBuildRefresh(() => import('@views/admin/AdminDashboard.jsx')));
const AdminOrders = lazy(withBuildRefresh(() => import('@views/admin/AdminOrders.jsx')));
const AdminOrderDetail = lazy(withBuildRefresh(() => import('@views/admin/AdminOrderDetail.jsx')));
const AdminCustomersView = lazy(
  withBuildRefresh(() => import('@/views/admin/AdminCustomersView.jsx')),
);
const AdminCustomerDetailView = lazy(
  withBuildRefresh(() => import('@/views/admin/AdminCustomerDetailView.jsx')),
);

export default function App() {
  return (
    <>
      <RouteHead />
      <ClickSpark />
      {/* A route is a chunk fetched on navigation, so a lost request is a
          render error. The boundary is what the reader meets instead of the
          empty document React leaves when nothing catches one. */}
      <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path={ROUTES.home} element={<HomeView />} />
              <Route path={ROUTES.products} element={<ProductsView />} />
              <Route path={ROUTES.work} element={<WorkView />} />
              <Route path={ROUTES.about} element={<AboutView />} />
              <Route path={ROUTES.contact} element={<ContactView />} />
              <Route path={ROUTES.privacy} element={<Privacy />} />
              <Route path={ROUTES.terms} element={<Terms />} />
              <Route path={ROUTES.login} element={<Login />} />
              <Route path={ROUTES.signup} element={<Signup />} />
              <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
              <Route path={ROUTES.resetPassword} element={<ResetPassword />} />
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
              <Route index element={<PortalDashboard />} />
              <Route path="orders" element={<PortalOrders />} />
              <Route path="orders/new" element={<NewOrder />} />
              <Route path="orders/:orderId" element={<PortalOrderDetail />} />
              <Route path="profile" element={<PortalProfile />} />
            </Route>

            <Route
              path={ROUTES.admin}
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/:orderId" element={<AdminOrderDetail />} />
              <Route path="customers" element={<AdminCustomersView />} />
              <Route path="customers/:customerId" element={<AdminCustomerDetailView />} />
            </Route>
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}
