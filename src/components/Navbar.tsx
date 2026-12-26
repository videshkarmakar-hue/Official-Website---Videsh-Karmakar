import React, {useState} from 'react';
import {ArrowUpRight, Menu, X} from 'lucide-react';

interface NavbarProps {
  brandName: string;
}

const NAV_LINKS = [
  {label: 'Bio', href: '#bio'},
  {label: 'Apps', href: '#apps'},
  {label: 'YouTube', href: '#youtube'},
  {label: 'Contact', href: '#contact'},
];

export const Navbar: React.FC<NavbarProps> = ({brandName}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    // The Apps section is a collapsed dropdown; open it as soon as the link is used.
    if (href === '#apps') window.dispatchEvent(new Event('vk-apps-open'));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(255,255,255,0.08)] bg-[#0D0D0D]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-6">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity hover:opacity-80"
          aria-label={brandName}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 text-[#F2F2F2]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.2" />
            <circle cx="12" cy="12" r="3.2" />
            <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
          </svg>
          <span className="hidden font-brand text-[13px] font-semibold uppercase tracking-[0.04em] text-[#F2F2F2] sm:inline">
            {brandName}
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className="rounded-full border border-[rgba(255,255,255,0.16)] px-4 py-1.5 text-xs font-medium text-[#A8A8A8] transition-colors duration-150 hover:border-[rgba(255,255,255,0.45)] hover:text-[#F2F2F2]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a href="#contact" className="btn-pill btn-pill--sm hidden sm:inline-flex">
            <span>Get in touch</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="icon-circle h-10 w-10 md:hidden"
          >
            {mobileOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[rgba(255,255,255,0.08)] bg-[#0D0D0D] px-6 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className="border-b border-[rgba(255,255,255,0.06)] py-3 text-sm font-medium text-[#A8A8A8] transition-colors hover:text-[#F2F2F2]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => handleNavClick('#contact')}
              className="btn-pill mt-4 justify-between self-start"
            >
              <span>Get in touch</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
