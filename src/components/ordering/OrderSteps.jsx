import { ORDER_STEPS } from '@constants/ordering/OrderingConstants.js';

export default function OrderSteps() {
  return (
    <ol className="grid gap-px border border-paper-100/15 bg-paper-100/15 sm:grid-cols-2 lg:grid-cols-5">
      {ORDER_STEPS.map((step, i) => (
        <li key={step.title} className="flex gap-4 bg-ink-900 p-5 lg:block lg:p-6">
          <span className="display text-4xl text-flare">{i + 1}</span>
          <div>
            <h3 className="font-head text-lg font-700 text-paper-100 lg:mt-3">{step.title}</h3>
            <p className="mt-1.5 text-base leading-relaxed text-paper-100/85">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
