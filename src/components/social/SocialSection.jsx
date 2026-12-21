import { ArrowUpRight } from 'lucide-react';
import { SITE } from '@constants/site/SiteConstants.js';
import { SOCIAL_ICONS } from '@constants/social/SocialIconConstants.jsx';
import Reveal from '@components/motion/Reveal.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';
import { WRAP } from '@constants/layout/LayoutConstants.js';

const INSTAGRAM = SITE.socials.find((s) => s.icon === 'instagram');

function PlatformCard({ platform }) {
  const Icon = SOCIAL_ICONS[platform.icon];
  return (
    <a
      href={platform.href}
      target="_blank"
      rel="noreferrer"
      className="pressable group relative flex flex-col overflow-hidden border border-ink-950/12 bg-white p-6 transition-[transform,border-color] duration-300 ease-editorial hover:-translate-y-1 hover:border-ink-950/25"
    >
      <span
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-300 ease-editorial group-hover:scale-x-100 group-focus-visible:scale-x-100"
        style={{ backgroundColor: platform.accent }}
        aria-hidden
      />
      <div className="flex items-start justify-between">
        <span className="relative grid h-12 w-12 place-items-center overflow-hidden border border-ink-950/12">
          <span
            className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{ backgroundColor: platform.accent }}
            aria-hidden
          />
          <Icon
            className="relative h-6 w-6 text-ink-950 transition-colors duration-300 group-hover:text-white"
            strokeWidth={1.5}
          />
        </span>
        <ArrowUpRight
          className="h-5 w-5 text-ink-950/75 transition-[transform,color] duration-300 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flare"
          strokeWidth={1.8}
        />
      </div>
      <h3 className="mt-4 font-head text-xl font-800 uppercase tracking-tight text-ink-950">
        {platform.label}
      </h3>
      <p className="mt-1 text-base text-ink-950/75">{platform.handle}</p>
      <p className="mt-3 text-base leading-relaxed text-ink-950/75">{platform.blurb}</p>
      <span className="link-wipe mt-4 inline-flex w-fit items-center gap-1 text-base font-600 text-ink-950">
        Follow
      </span>
    </a>
  );
}

export default function SocialSection() {
  return (
    <section className="skip-offscreen relative overflow-hidden bg-paper-50 text-ink-950">
      <div className={`relative ${WRAP} py-14 sm:py-20`}>
        <Reveal>
          <SectionHeading kicker="Follow Along" title="On Social" tone="paper">
            <a
              href={INSTAGRAM.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-flare"
            >
              {INSTAGRAM.handle} <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </SectionHeading>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {SITE.socials.map((platform, i) => (
            <Reveal key={platform.label} delay={i * 70}>
              <PlatformCard platform={platform} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
