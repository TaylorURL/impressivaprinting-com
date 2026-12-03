import { CARD_CLASS } from '@constants/panel/PanelConstants.js';
import { SectionTitle } from '@components/panel/SectionTitle.jsx';

export function PanelCard({ title, aside, className = '', children }) {
  return (
    <section className={`${CARD_CLASS} p-4 ${className}`}>
      {title ? <SectionTitle aside={aside}>{title}</SectionTitle> : null}
      {children}
    </section>
  );
}
