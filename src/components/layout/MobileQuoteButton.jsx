import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { quotePath } from '@utils/routes/RouteUtility.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';

const HIDDEN_ON = [
  ROUTES.quote,
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
];

export default function MobileQuoteButton() {
  const { pathname } = useLocation();
  if (HIDDEN_ON.includes(pathname)) return null;
  const service = SERVICES.find(({ id }) => pathname === `${ROUTES.products}/${id}`);
  return (
    <Link
      to={quotePath(service?.id)}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-sticky flex h-12 items-center gap-2 border border-white/20 bg-flare-deep px-5 text-base font-700 text-white shadow-card lg:hidden"
    >
      Get a Quote <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}
