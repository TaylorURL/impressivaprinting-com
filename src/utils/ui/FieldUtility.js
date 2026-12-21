// The storefront's underlined form fields, defined once so the contact sheet and account pages
// keep the same control height and label spacing.

const TONES = {
  ink: {
    label: 'text-paper-100/90',
    input: 'border-paper-100/40 text-paper-100 placeholder:text-paper-100/65',
  },
  paper: {
    label: 'text-ink-950/85',
    input: 'border-ink-950/45 text-ink-950 placeholder:text-ink-950/60',
  },
};

export const fieldLabel = (tone = 'ink') => `mb-1.5 block text-base font-600 ${TONES[tone].label}`;

export const fieldInput = (tone = 'ink') =>
  `control w-full border-b bg-transparent py-3 text-base outline-none transition-colors focus:border-flare ${TONES[tone].input}`;
