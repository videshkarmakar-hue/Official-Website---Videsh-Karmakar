import React, {useState} from 'react';
import {ArrowDownRight, ArrowUpRight, Mail} from 'lucide-react';
import type {ArtistPortfolioData} from '../data/portfolioData';
import {FacebookIcon, InstagramIcon, SpotifyIcon, YouTubeIcon} from './BrandIcons';

interface HeroSectionProps {
  profile: ArtistPortfolioData;
}

const renderSocialIcon = (id: string) => {
  switch (id) {
    case 'spotify':
      return <SpotifyIcon className="w-[18px] h-[18px]" />;
    case 'youtube':
      return <YouTubeIcon className="w-[18px] h-[18px]" />;
    case 'instagram':
      return <InstagramIcon className="w-[18px] h-[18px]" />;
    case 'facebook':
      return <FacebookIcon className="w-[18px] h-[18px]" />;
    default:
      return <Mail className="w-[18px] h-[18px]" />;
  }
};

export const HeroSection: React.FC<HeroSectionProps> = ({profile}) => {
  const [imageError, setImageError] = useState(false);
  const spotifyLink = profile.socialLinks.find((s) => s.id === 'spotify')?.url ?? '#music';
  const headlineParts = profile.headline.split('—').map((part) => part.trim());

  return (
    <>
      <section
        id="top"
        className="relative isolate flex min-h-[calc(100svh-64px)] flex-col overflow-hidden bg-[#0D0D0D]"
      >
        {/* Black and white portrait on the right */}
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute inset-y-0 right-0 w-full sm:w-[68%]">
            {!imageError ? (
              <img
                src={profile.heroImageUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-[center_22%] grayscale contrast-125 brightness-90"
              />
            ) : (
              <div className="h-full w-full bg-[#141414]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-transparent to-[#0D0D0D]/50" />
          </div>

          {/* Ghost oversized wordmark behind the headline */}
          <div className="pointer-events-none absolute left-6 top-[17%] select-none font-display text-[clamp(7rem,21vw,17rem)] leading-none text-white/[0.07] sm:left-8">
            {profile.name.split(' ')[0]}
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-6 pt-24 sm:pt-28">
          <div className="flex flex-1 items-center">
            <div className="max-w-[820px] pb-10 pt-4">
              <p className="font-mono text-[11px] tracking-[0.04em] text-[#A8A8A8]">
                {profile.roleLine}
              </p>

              <h1 className="mt-6 font-display text-[clamp(2.75rem,7.2vw,5.75rem)] leading-[0.94] text-[#F2F2F2]">
                <span className="block">{headlineParts[0]}</span>
                {headlineParts[1] && (
                  <span className="mt-2 block text-[0.62em] leading-[1.02] text-[#BDBDBD]">
                    {headlineParts[1]}
                  </span>
                )}
              </h1>

              <div className="mt-8 flex max-w-lg flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
                <p className="text-sm leading-relaxed text-[#A8A8A8] sm:text-[15px]">
                  {profile.subheadline}
                </p>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href={spotifyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill"
                >
                  <span>Listen on Spotify</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#youtube"
                  className="text-sm font-medium text-[#A8A8A8] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F2F2F2] hover:decoration-white/60"
                >
                  YouTube channel
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between gap-6 pb-6">
            <a
              href="#bio"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#A8A8A8] transition-colors hover:text-[#F2F2F2]"
            >
              <span>Scroll to profile</span>
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-2.5">
              {profile.socialLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.id === 'gmail' ? undefined : '_blank'}
                  rel={item.id === 'gmail' ? undefined : 'noopener noreferrer'}
                  aria-label={item.label}
                  className="social-disc"
                >
                  {renderSocialIcon(item.id)}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Slide ticks on the right edge */}
        <div
          aria-hidden="true"
          className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-2 lg:flex"
        >
          <span className="hero-tick hero-tick--active" />
          <span className="hero-tick" />
          <span className="hero-tick" />
          <span className="hero-tick" />
        </div>
      </section>

      {/* Credibility Strip */}
      <div className="border-y border-[rgba(255,255,255,0.1)] bg-[#0D0D0D]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-px px-6 lg:grid-cols-4">
          {profile.metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`py-6 lg:px-8 lg:first:pl-0 ${
                index > 0 ? 'lg:border-l lg:border-[rgba(255,255,255,0.1)]' : ''
              }`}
            >
              <div className="text-lg font-medium tabular-nums text-[#F2F2F2] sm:text-xl">
                {metric.value}
              </div>
              <div className="mt-1 font-mono text-[11px] tracking-[0.03em] text-[#707070]">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
