import React from 'react';
import type {ArtistPortfolioData} from '../data/portfolioData';

interface BioSectionProps {
  profile: ArtistPortfolioData;
}

export const BioSection: React.FC<BioSectionProps> = ({profile}) => {
  return (
    <section id="bio" className="border-t border-[rgba(255,255,255,0.09)] py-20 md:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">
              <span className="text-[#F2F2F2]">01</span> / Artist profile
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[0.98] text-[#F2F2F2]">
              Sound That Connects Emotion With Energy
            </h2>

            <blockquote className="mt-8 border-t border-[rgba(255,255,255,0.09)] pt-6">
              <p className="text-lg font-medium leading-snug text-[#F2F2F2] sm:text-xl">
                {profile.visionQuote}
              </p>
              <footer className="eyebrow mt-3">
                {profile.name} · {profile.roleLine}
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <div className="max-w-[68ch] space-y-5 text-[15px] leading-[1.75] text-[#A8A8A8] sm:text-base">
              {profile.bioParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
