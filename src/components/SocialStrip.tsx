import React, {useState} from 'react';
import {ArrowUpRight, Check, Copy, Mail} from 'lucide-react';
import type {SocialLinkItem} from '../data/portfolioData';
import {
  FacebookIcon,
  InstagramIcon,
  SpotifyIcon,
  YouTubeIcon,
} from './BrandIcons';

interface SocialStripProps {
  socialLinks: SocialLinkItem[];
}

export const SocialStrip: React.FC<SocialStripProps> = ({socialLinks}) => {
  const [copied, setCopied] = useState(false);

  const renderIcon = (id: SocialLinkItem['id']) => {
    switch (id) {
      case 'spotify':
        return <SpotifyIcon className="w-[18px] h-[18px]" />;
      case 'youtube':
        return <YouTubeIcon className="w-[18px] h-[18px]" />;
      case 'instagram':
        return <InstagramIcon className="w-[18px] h-[18px]" />;
      case 'facebook':
        return <FacebookIcon className="w-[18px] h-[18px]" />;
      case 'gmail':
        return <Mail className="w-[18px] h-[18px]" />;
    }
  };

  const handleCopyEmail = async (e: React.MouseEvent, email: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section aria-label="Official Social Channels" className="py-14 md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Channels</p>
            <h2 className="mt-2 font-display text-3xl leading-none text-[#F2F2F2] sm:text-4xl">
              Official channels
            </h2>
          </div>
          <p className="text-sm text-[#707070]">
            Streaming, visual releases, social updates, and direct contact
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.09)] sm:grid-cols-2 lg:grid-cols-5">
          {socialLinks.map((item) => {
            const isEmail = item.id === 'gmail';
            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between gap-6 bg-[#0D0D0D] p-5 transition-colors duration-150 hover:bg-[#121212]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-[#A8A8A8]">
                    {renderIcon(item.id)}
                    <span className="font-mono text-[11px] tracking-[0.04em] text-[#707070]">
                      {item.label}
                    </span>
                  </div>
                  {isEmail ? (
                    <button
                      type="button"
                      onClick={(e) => handleCopyEmail(e, item.handle)}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#707070] transition-colors hover:text-[#F2F2F2]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-[#707070] transition-colors group-hover:text-[#F2F2F2]" />
                  )}
                </div>

                <a
                  href={item.url}
                  target={isEmail ? undefined : '_blank'}
                  rel={isEmail ? undefined : 'noopener noreferrer'}
                  className="block"
                >
                  <div className="truncate text-sm font-medium text-[#F2F2F2]">
                    {item.handle}
                  </div>
                  <div className="mt-1 text-xs text-[#707070] transition-colors group-hover:text-[#F2F2F2]">
                    {item.actionLabel}
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
