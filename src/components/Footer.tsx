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
    <footer className="border-t border-[rgba(216,230,243,0.16)] py-10">
      <div className="mx-auto max-w-[1160px] px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="font-display text-sm font-semibold text-[#f2f8fd]">
            {name}
          </span>
          <p className="mt-1 text-xs text-[#d8e6f3]">
            © {new Date().getFullYear()} {name}. Electronic Music Producer & Developer.
          </p>
        </div>

        <nav aria-label="Footer Social Links" className="flex flex-wrap items-center gap-5">
          {socialLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target={item.id === 'gmail' ? undefined : '_blank'}
              rel={item.id === 'gmail' ? undefined : 'noopener noreferrer'}
              className="text-xs font-medium text-[#d8e6f3] hover:text-[#f2f8fd] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#top"
            className="text-xs font-medium text-[#f2f8fd] hover:text-[#d8e6f3] transition-colors whitespace-nowrap"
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
            className="text-[11px] text-[rgba(216,230,243,0.45)] hover:text-[#d8e6f3] transition-colors whitespace-nowrap"
            aria-label="Owner access"
          >
            Owner
          </button>
        </nav>
      </div>
    </footer>
  );
};
