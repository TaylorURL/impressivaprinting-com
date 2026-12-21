import { ArrowRight, Phone } from 'lucide-react';
import { quotePath } from '@constants/routes/RouteConstants.js';
import { SITE } from '@constants/site/SiteConstants.js';
import Button from '@components/ui/Button.jsx';

export default function ContactButtons({ service, tone = 'ink', className = '' }) {
  return (
    <div className={`grid grid-cols-[1.35fr_1fr] gap-2 sm:flex sm:flex-wrap sm:gap-3 ${className}`}>
      <Button to={quotePath(service)} variant="flare" size="lg" className="whitespace-nowrap">
        Get a Free Quote <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden />
      </Button>
      <Button
        href={SITE.phoneHref}
        variant={tone === 'paper' ? 'outline-ink' : 'outline'}
        size="lg"
        className="whitespace-nowrap"
        aria-label={`Call now, ${SITE.phone}`}
      >
        <Phone className="h-4 w-4" aria-hidden /> Call Now
      </Button>
    </div>
  );
}
