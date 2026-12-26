import React, {useState} from 'react';
import {ArrowUpRight, Play} from 'lucide-react';
import type {ArtistPortfolioData} from '../data/portfolioData';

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
      className="border-t border-[rgba(255,255,255,0.09)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">
              <span className="text-[#F2F2F2]">03</span> / YouTube
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[0.98] text-[#F2F2F2]">
              Official YouTube Featured Channel
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A8A8A8]">
              {youtubeChannel.description}
            </p>
          </div>

          <a
            href={youtubeChannel.featuredUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill self-start whitespace-nowrap md:self-auto"
          >
            <span>Open featured channel</span>
            <span className="arrow-disc">
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* Widescreen channel frame */}
        <div className="surface-panel overflow-hidden rounded-2xl">
          <div className="relative aspect-video w-full overflow-hidden bg-[#0D0D0D]">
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
                  className="h-full w-full object-cover grayscale contrast-125 opacity-90"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/30"
                />
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#121212] p-8">
                <span className="font-brand text-sm font-semibold uppercase tracking-[0.04em] text-[#F2F2F2]">
                  {youtubeChannel.handle}
                </span>
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-transparent to-[#0D0D0D]/40"
            />

            {activeHighlight && (
              <a
                href={activeHighlight.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${activeHighlight.title} on YouTube`}
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="btn-pill">
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>View on YouTube</span>
                  <span className="arrow-disc">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </span>
              </a>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-end sm:p-7">
              <div>
                <div className="font-mono text-[11px] tracking-[0.04em] text-[#A8A8A8]">
                  {youtubeChannel.handle} · {activeHighlight?.format}
                </div>
                <h3 className="mt-2 text-lg font-medium text-[#F2F2F2] sm:text-xl">
                  {activeHighlight?.title}
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[#A8A8A8] tabular-nums">
                {activeHighlight?.duration}
              </span>
            </div>
          </div>

          {activeHighlight && (
            <div className="flex flex-col justify-between gap-4 border-t border-[rgba(255,255,255,0.09)] p-5 sm:flex-row sm:items-center sm:p-7">
              <p className="max-w-2xl text-sm leading-relaxed text-[#A8A8A8]">
                {activeHighlight.summary}
              </p>
              <a
                href={activeHighlight.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#F2F2F2] transition-colors hover:text-[#F2F2F2]"
              >
                <span>Watch directly</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
