import { FAQS } from '@constants/ordering/OrderingConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import BusinessSection from '@components/ordering/BusinessSection.jsx';
import CallToAction from '@components/ui/CallToAction.jsx';
import FAQList from '@views/ordering/parts/FAQList.jsx';
import OrderSteps from '@components/ordering/OrderSteps.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';

export default function OrderingView() {
  return (
    <>
      <PageHeader
        kicker="How to Order"
        title="How to"
        accent="Order"
        lead="Five steps from your first message to picking up the finished order."
      >
        <div className="mt-8">
          <OrderSteps titleAs="h2" />
        </div>
      </PageHeader>
      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} py-10 sm:py-14`}>
          <SectionHeading kicker="FAQ" title="Common Questions" tone="paper" />
          <div className="mt-6">
            <FAQList items={FAQS} />
          </div>
        </div>
      </section>
      <BusinessSection />
      <CallToAction />
    </>
  );
}
