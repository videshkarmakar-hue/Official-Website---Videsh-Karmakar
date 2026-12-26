import React from 'react';
import type {SocialLinkItem} from '../data/portfolioData';

const OWNER_TOOLS_KEY = 'vk_owner_tools_visible';
const OWNER_TOOLS_EVENT = 'vk-owner-tools-reveal';

interface FooterProps {
  name: string;
  socialLinks: SocialLinkItem[];
}

export const Footer: React.FC<FooterProps> = ({name, socialLinks}) => {
  return (
    <footer className="border-t border-[rgba(255,255,255,0.09)] py-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-brand text-xs font-semibold uppercase tracking-[0.04em] text-[#F2F2F2]">
            {name}
          </span>
          <p className="mt-2 text-xs text-[#707070]">
            © {new Date().getFullYear()} {name}. Electronic music producer and developer.
          </p>
        </div>

        <nav aria-label="Footer Social Links" className="flex flex-wrap items-center gap-5">
          {socialLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target={item.id === 'gmail' ? undefined : '_blank'}
              rel={item.id === 'gmail' ? undefined : 'noopener noreferrer'}
              className="whitespace-nowrap text-xs font-medium text-[#707070] transition-colors hover:text-[#F2F2F2]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#top"
            className="whitespace-nowrap text-xs font-medium text-[#A8A8A8] transition-colors hover:text-[#F2F2F2]"
          >
            Back to top
          </a>
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem(OWNER_TOOLS_KEY, '1');
              } catch {
                // ignore storage failures
              }
              window.dispatchEvent(new Event(OWNER_TOOLS_EVENT));
              document.getElementById('apps')?.scrollIntoView({behavior: 'smooth', block: 'start'});
            }}
            className="whitespace-nowrap text-[11px] text-[#707070]/60 transition-colors hover:text-[#707070]"
            aria-label="Owner access"
          >
            Owner
          </button>
        </nav>
      </div>
    </footer>
  );
};
