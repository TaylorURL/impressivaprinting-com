import { currentYear } from '@utils/format/FormatUtility.js';

export default function BuiltByRail() {
  return (
    <div className="border-t border-paper-100/10">
      <p className="mx-auto max-w-[1400px] px-5 py-4 text-sm text-paper-100/80 sm:px-8">
        Built by{' '}
        <a
          href="https://www.taylorurl.com"
          target="_blank"
          rel="noreferrer"
          className="font-600 text-paper-100 hover:text-flare"
        >
          TaylorURL
        </a>{' '}
        {currentYear()}
      </p>
    </div>
  );
}
