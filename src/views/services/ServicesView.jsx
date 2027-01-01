import { WRAP } from '@constants/layout/LayoutConstants.js';
import { useProjects } from '@hooks/projects/useProjects.js';
import CallToAction from '@components/ui/CallToAction.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import ServiceGrid from '@components/services/ServiceGrid.jsx';

export default function ServicesView() {
  const { covers } = useProjects();
  return (
    <>
      <PageHeader
        kicker="Services"
        title="Printing & Embroidery"
        accent="Services"
        lead="Pick a product to see what it is good for, the options and finished examples."
      />
      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} py-10 sm:py-14`}>
          <ServiceGrid covers={covers} eagerCount={2} />
        </div>
      </section>
      <CallToAction />
    </>
  );
}
