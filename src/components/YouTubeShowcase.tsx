import React, {useState} from 'react';
import {ArrowUpRight, Play} from 'lucide-react';
import type {ArtistPortfolioData} from '../data/portfolioData';
import {YouTubeIcon} from './BrandIcons';

interface YouTubeShowcaseProps {
  youtubeChannel: ArtistPortfolioData['youtubeChannel'];
}

export const YouTubeShowcase: React.FC<YouTubeShowcaseProps> = ({
  youtubeChannel,
}) => {
  const [imageError, setImageError] = useState<Record<string, boolean>>({});
  const activeHighlight = youtubeChannel.highlights[0];

  return (
    <section
      id="youtube"
      className="py-16 md:py-22 border-t border-[rgba(216,230,243,0.14)]"
    >
      <div className="mx-auto max-w-[1160px] px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#d8e6f3] mb-3">
              03. Dedicated YouTube Channel Slot
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f2f8fd]">
              Official YouTube Featured Channel
            </h2>
            <p className="mt-2 text-sm text-[#d8e6f3] max-w-2xl">
              {youtubeChannel.description}
            </p>
          </div>

          <a
            href={youtubeChannel.featuredUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent whitespace-nowrap shrink-0 self-start md:self-auto min-h-[42px]"
          >
            <YouTubeIcon className="w-4 h-4" />
            <span>Open Featured Channel</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Dedicated Channel Frame */}
        <div className="surface-panel rounded-2xl overflow-hidden flex flex-col justify-between">
          <div className="relative aspect-video w-full overflow-hidden bg-[#0c141d]">
            {activeHighlight && !imageError[activeHighlight.id] ? (
              <>
                <img
                  src={activeHighlight.thumbnailUrl}
                  alt={`${activeHighlight.title} YouTube channel highlight`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImageError((prev) => ({
                      ...prev,
                      [activeHighlight.id]: true,
                    }))
                  }
                  className="h-full w-full object-cover grayscale contrast-110 opacity-80"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#d8e6f3]/35 mix-blend-color"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0c141d]/90 via-[#d8e6f3]/20 to-[#0c141d]/65"
                />
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#d8e6f3]/20 to-[#0c141d] p-8">
                <YouTubeIcon className="w-10 h-10 text-[#d8e6f3] mb-2" />
                <span className="font-display text-base text-[#f2f8fd]">
                  {youtubeChannel.handle}
                </span>
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c141d]/95 via-[#0c141d]/35 to-transparent"
            />

            {/* Centered Play-Launch Control */}
            {activeHighlight && (
              <a
                href={activeHighlight.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${activeHighlight.title} on YouTube`}
                className="absolute inset-0 flex items-center justify-center group"
              >
                <span className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(216,230,243,0.45)] bg-[#0c141d]/80 px-5 py-3 text-xs font-semibold text-[#f2f8fd] backdrop-blur-sm transition-transform duration-150 group-hover:scale-105">
                  <Play className="w-4 h-4 fill-current text-[#d8e6f3]" />
                  <span>View on YouTube</span>
                </span>
              </a>
            )}

            <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#d8e6f3]">
                  <span>{youtubeChannel.handle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeHighlight?.format}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#f2f8fd]">
                  {activeHighlight?.title}
                </h3>
              </div>
              <span className="text-xs text-[#e5eff8] tabular-nums">
                {activeHighlight?.duration}
              </span>
            </div>
          </div>

          {activeHighlight && (
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[rgba(216,230,243,0.14)]">
              <p className="text-sm text-[#e5eff8] max-w-2xl">
                {activeHighlight.summary}
              </p>
              <a
                href={activeHighlight.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f2f8fd] hover:text-[#d8e6f3] whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Watch Directly</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
