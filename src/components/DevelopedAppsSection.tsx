import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  EyeOff,
  Globe,
  Search,
  Settings2,
  Smartphone,
  X,
} from 'lucide-react';
import type {DevelopedAppSlot} from '../data/portfolioData';
import {ManageAppsDialog} from './ManageAppsDialog';
import {UpcomingApkUploader} from './UpcomingApkUploader';

interface DevelopedAppsSectionProps {
  apps: DevelopedAppSlot[];
  onAppsUpdated?: (apps: DevelopedAppSlot[]) => void;
}

type AppPlatform = 'Web' | 'Android' | 'Other';

/**
 * Owner tools stay out of the visitor DOM. They appear only when the URL carries
 * `?owner=1` (or `#owner`), the footer owner link is used, or the owner presses
 * Ctrl/Cmd + Shift + M. The reveal is remembered for the browser session.
 */
const OWNER_TOOLS_KEY = 'vk_owner_tools_visible';
const OWNER_TOOLS_EVENT = 'vk-owner-tools-reveal';

const ownerToolsRequested = () => {
  try {
    if (sessionStorage.getItem(OWNER_TOOLS_KEY) === '1') return true;

    const url = new URL(window.location.href);
    const ownerParam = url.searchParams.get('owner');
    const flagged =
      ownerParam === '1' || ownerParam === '' || url.hash === '#owner' || url.hash === '#manage';
    if (!flagged) return false;

    url.searchParams.delete('owner');
    if (url.hash === '#owner' || url.hash === '#manage') url.hash = '';
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    sessionStorage.setItem(OWNER_TOOLS_KEY, '1');
    return true;
  } catch {
    return false;
  }
};

/**
 * Shareable app URL. Must stay in sync with scripts/generate-app-pages.mjs, which
 * writes the static page (with its own Open Graph tags) for each slug.
 */
export const slugifyAppName = (name: string, fallbackId: string) => {
  const base = String(name ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallbackId;
};

const appPathFor = (slot: DevelopedAppSlot) =>
  `/apps/${slugifyAppName(slot.appName, slot.id)}`;

const slugFromPath = () => {
  const match = window.location.pathname.match(/^\/apps\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
};

/** Derives the primary platform from a category string such as "Android · Travel & Navigation". */
const getPlatform = (slot: DevelopedAppSlot): AppPlatform => {
  const primary = slot.category.split('·')[0]?.trim().toLowerCase() ?? '';
  if (primary === 'web') return 'Web';
  if (primary === 'android') return 'Android';
  return 'Other';
};

export const DevelopedAppsSection: React.FC<DevelopedAppsSectionProps> = ({
  apps,
  onAppsUpdated,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<DevelopedAppSlot | null>(null);
  const [expanded, setExpanded] = useState(false);

  /** Opens a slot and mirrors it in the address bar so the URL can be shared. */
  const openDetails = (slot: DevelopedAppSlot) => {
    setSelectedSlot(slot);
    const target = appPathFor(slot);
    if (window.location.pathname !== target) {
      window.history.replaceState({}, '', target);
    }
  };

  const closeDetails = () => {
    setSelectedSlot(null);
    if (slugFromPath()) {
      window.history.replaceState({}, '', '/#apps');
    }
  };
  const [query, setQuery] = useState('');
  const [manageOpen, setManageOpen] = useState(false);
  const [ownerToolsVisible, setOwnerToolsVisible] = useState(false);

  const filteredApps = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return apps;
    return apps.filter((slot) =>
      [slot.appName, slot.tagline ?? '', slot.description, slot.category]
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [apps, query]);

  useEffect(() => {
    if (ownerToolsRequested()) setOwnerToolsVisible(true);

    const reveal = () => {
      try {
        sessionStorage.setItem(OWNER_TOOLS_KEY, '1');
      } catch {
        // ignore storage failures
      }
      setOwnerToolsVisible(true);
    };

    window.addEventListener(OWNER_TOOLS_EVENT, reveal);
    return () => window.removeEventListener(OWNER_TOOLS_EVENT, reveal);
  }, []);

  // Arriving via the "Apps" nav link (or a direct #apps URL) opens the slots immediately.
  useEffect(() => {
    const expandSlots = () => setExpanded(true);
    const syncWithHash = () => {
      if (window.location.hash === '#apps') setExpanded(true);
    };
    syncWithHash();
    window.addEventListener('vk-apps-open', expandSlots);
    window.addEventListener('hashchange', syncWithHash);
    return () => {
      window.removeEventListener('vk-apps-open', expandSlots);
      window.removeEventListener('hashchange', syncWithHash);
    };
  }, []);

  // Deep link: arriving on /apps/<slug> opens that app and its slot list.
  useEffect(() => {
    const slug = slugFromPath();
    if (!slug) return;
    const match = apps.find((slot) => slugifyAppName(slot.appName, slot.id) === slug);
    if (!match) return;
    setExpanded(true);
    setSelectedSlot(match);
  }, [apps]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDetails();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
        event.preventDefault();
        setOwnerToolsVisible((current) => {
          const next = !current;
          try {
            if (next) sessionStorage.setItem(OWNER_TOOLS_KEY, '1');
            else sessionStorage.removeItem(OWNER_TOOLS_KEY);
          } catch {
            // ignore storage failures
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const hideOwnerTools = () => {
    setManageOpen(false);
    setOwnerToolsVisible(false);
    try {
      sessionStorage.removeItem(OWNER_TOOLS_KEY);
    } catch {
      // ignore storage failures
    }
  };

  return (
    <section
      id="apps"
      className="py-16 md:py-22 border-t border-[rgba(216,230,243,0.14)]"
    >
      <div className="mx-auto max-w-[1160px] px-6">
        {/* Section header is the dropdown trigger; slots stay tucked away until tapped. */}
        <div className="surface-panel-interactive relative rounded-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#d8e6f3] mb-2.5">
              02. Developed Apps
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#f2f8fd]">
              Software & Web Applications
            </h2>
            <p className="mt-1.5 text-sm text-[#d8e6f3]">
              {apps.length} independently developed projects
              <span className="hidden sm:inline"> across Web & Android</span>.
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-3">
            <span className="hidden sm:inline text-xs font-medium text-[#d8e6f3] tabular-nums">
              {expanded ? 'Hide slots' : 'View slots'}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(216,230,243,0.24)] bg-[rgba(216,230,243,0.08)] text-[#f2f8fd]">
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 transition-transform duration-300 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          aria-controls="apps-dropdown-panel"
          className="absolute inset-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8e6f3]"
        >
          <span className="sr-only">
            {expanded ? 'Hide application slots' : 'Show application slots'}
          </span>
        </button>
        </div>

        {expanded && (
          <div id="apps-dropdown-panel" className="apps-panel-reveal mt-4">
            {ownerToolsVisible && (
              <div className="mb-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setManageOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium btn-outline-tone"
                >
                  <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Manage apps
                </button>
                <button
                  type="button"
                  onClick={hideOwnerTools}
                  title="Hide owner tools (Ctrl + Shift + M)"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-[#d8e6f3] hover:text-[#f2f8fd] transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Hide
                </button>
              </div>
            )}

            {/* Keyword Search */}
            <div className="mb-6">
              <div className="relative w-full sm:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#d8e6f3]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search apps…"
                  aria-label="Search developed applications"
                  className="w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] py-2.5 pl-9 pr-3 text-sm text-[#f2f8fd] placeholder:text-[#d8e6f3]/70 focus:border-[#d8e6f3] focus:outline-none"
                />
              </div>
              {query.trim() && (
                <p className="mt-2 text-xs text-[#d8e6f3]">
                  Showing {filteredApps.length} of {apps.length} projects.
                </p>
              )}
            </div>

        {/* Upcoming APK uploader — owner only */}
        {ownerToolsVisible && (
          <UpcomingApkUploader
            apps={apps}
            onAppsUpdated={(nextApps) => onAppsUpdated?.(nextApps)}
            onOpenManager={() => setManageOpen(true)}
          />
        )}

        {/* Structured App Showcase Slots */}
        {filteredApps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredApps.map((slot) => (
            <article
              key={slot.id}
              className="surface-panel-interactive rounded-2xl p-6 flex flex-col justify-between min-h-[260px]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[rgba(216,230,243,0.14)]">
                  <span className="text-xs font-medium text-[#d8e6f3] tabular-nums">
                    Slot {slot.slotNumber}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(216,230,243,0.2)] bg-[rgba(216,230,243,0.08)] px-2 py-1 text-[11px] font-medium text-[#e5eff8] whitespace-nowrap shrink-0">
                    {getPlatform(slot) === 'Web' ? (
                      <Globe className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Smartphone className="w-3 h-3" aria-hidden="true" />
                    )}
                    {getPlatform(slot)}
                  </span>
                </div>

                <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-[#d8e6f3]/80">
                  {slot.category}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#f2f8fd]">
                    {slot.appName}
                  </h3>
                  {slot.isNew && (
                    <span className="inline-flex items-center rounded-full bg-[#d8e6f3] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0c141d] shadow-[0_0_0_3px_rgba(216,230,243,0.16)]">
                      New Added
                    </span>
                  )}
                </div>

                {slot.tagline && (
                  <p className="mt-1 text-xs font-medium text-[#e5eff8]">
                    {slot.tagline}
                  </p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-[#d8e6f3]">
                  {slot.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[rgba(216,230,243,0.14)] flex items-center justify-between gap-3">
                {slot.isPopulated && slot.websiteUrl ? (
                  <a
                    href={slot.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f2f8fd] hover:text-[#d8e6f3] transition-colors whitespace-nowrap"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Visit Website</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : slot.isPopulated && slot.downloadUrl ? (
                  <a
                    href={slot.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f2f8fd] hover:text-[#d8e6f3] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download APK</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-[#d8e6f3]/80">
                    Website URL · Pending Entry
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => openDetails(slot)}
                  className="text-xs font-medium text-[#f2f8fd] hover:text-[#d8e6f3] transition-colors whitespace-nowrap shrink-0"
                >
                  {slot.isPopulated ? 'App Details' : 'View Structure'}
                </button>
              </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-panel rounded-2xl px-6 py-14 text-center">
            <p className="font-display text-base font-medium text-[#f2f8fd]">
              No applications match your search
            </p>
            <p className="mt-1 text-sm text-[#d8e6f3]">
              Try a different keyword to see more projects.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-5 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-xs font-medium btn-outline-tone"
            >
              Clear search
            </button>
          </div>
        )}
          </div>
        )}
      </div>

      {ownerToolsVisible && (
        <ManageAppsDialog
          open={manageOpen}
          onClose={() => setManageOpen(false)}
          apps={apps}
          onAppsUpdated={(nextApps) => onAppsUpdated?.(nextApps)}
        />
      )}

      {/* App Detail / Slot Structure Modal */}
      {selectedSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-slot-modal-title"
          onClick={() => closeDetails()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c141d]/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              selectedSlot.isPopulated ? 'max-w-2xl' : 'max-w-md'
            } max-h-[88vh] overflow-y-auto rounded-2xl border border-[rgba(216,230,243,0.28)] bg-[#111926] p-6 sm:p-7 shadow-2xl`}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[rgba(216,230,243,0.14)]">
              <div>
                <p className="text-xs text-[#d8e6f3] tabular-nums">
                  Slot {selectedSlot.slotNumber} · {selectedSlot.category}
                </p>
                <h3
                  id="app-slot-modal-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#f2f8fd]"
                >
                  {selectedSlot.appName}
                </h3>
                {selectedSlot.tagline && (
                  <p className="mt-1 text-sm text-[#e5eff8]">
                    {selectedSlot.tagline}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => closeDetails()}
                aria-label="Close application details"
                className="rounded-lg border border-[rgba(216,230,243,0.22)] p-2 text-[#f2f8fd] hover:bg-[#d8e6f3]/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedSlot.isPopulated ? (
              <div className="mt-5 space-y-6 text-sm">
                {/* Summary & About */}
                <div className="space-y-3 text-[#e5eff8] leading-relaxed">
                  <p>{selectedSlot.description}</p>
                  {selectedSlot.about?.map((para, idx) => (
                    <p key={idx} className="text-[#d8e6f3]">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Highlights */}
                {selectedSlot.highlights && selectedSlot.highlights.length > 0 && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-3">
                      Highlights
                    </h4>
                    <ul className="space-y-2.5">
                      {selectedSlot.highlights.map((item) => (
                        <li
                          key={item.title}
                          className="text-xs sm:text-sm leading-relaxed text-[#d8e6f3]"
                        >
                          <span className="font-medium text-[#f2f8fd]">
                            {item.title}
                          </span>{' '}
                          <span aria-hidden="true">—</span> {item.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Detailed Features (when provided) */}
                {selectedSlot.features && selectedSlot.features.length > 0 && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-3">
                      Key Features
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedSlot.features.map((feat) => (
                        <div
                          key={feat.title}
                          className="rounded-xl border border-[rgba(216,230,243,0.16)] bg-[#0c141d]/50 p-3.5"
                        >
                          <div className="font-display text-xs font-semibold text-[#f2f8fd]">
                            {feat.title}
                          </div>
                          <p className="mt-1 text-xs text-[#d8e6f3]">
                            {feat.summary}
                          </p>
                          <ul className="mt-2 space-y-1 text-[11px] text-[#e5eff8] list-disc list-inside">
                            {feat.points.map((pt) => (
                              <li key={pt}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Privacy & Permissions (when provided) */}
                {selectedSlot.privacyNote && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-2">
                      Privacy & Permissions
                    </h4>
                    <p className="text-xs leading-relaxed text-[#d8e6f3]">
                      {selectedSlot.privacyNote}
                    </p>
                    {selectedSlot.privacyExcluded &&
                      selectedSlot.privacyExcluded.length > 0 && (
                        <p className="mt-2 text-xs text-[#e5eff8]">
                          <span className="text-[#d8e6f3]">No access required: </span>
                          {selectedSlot.privacyExcluded.join(' · ')}
                        </p>
                      )}
                  </div>
                )}

                {/* App Information Table */}
                {selectedSlot.appInfo && selectedSlot.appInfo.length > 0 && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-3">
                      App Information
                    </h4>
                    <div className="overflow-hidden rounded-xl border border-[rgba(216,230,243,0.18)]">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <tbody className="divide-y divide-[rgba(216,230,243,0.12)]">
                          {selectedSlot.appInfo.map((row) => (
                            <tr key={row.label} className="bg-[#0c141d]/50">
                              <th
                                scope="row"
                                className="px-4 py-2.5 font-medium text-[#d8e6f3] w-2/5"
                              >
                                {row.label}
                              </th>
                              <td className="px-4 py-2.5 text-[#f2f8fd] tabular-nums">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Design & Installation */}
                {(selectedSlot.designNote || selectedSlot.installationSteps) && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)] grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {selectedSlot.designNote && (
                      <div>
                        <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-2">
                          Development & Design
                        </h4>
                        <p className="text-xs leading-relaxed text-[#d8e6f3]">
                          {selectedSlot.designNote}
                        </p>
                      </div>
                    )}

                    {selectedSlot.installationSteps && (
                      <div>
                        <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-2">
                          Installation & Updates
                        </h4>
                        <ol className="space-y-1.5 text-xs text-[#d8e6f3] list-decimal list-inside">
                          {selectedSlot.installationSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                        {selectedSlot.updatesNote && (
                          <p className="mt-2 text-xs text-[#d8e6f3]/85">
                            {selectedSlot.updatesNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Legal & Support (if present) */}
                {selectedSlot.legalAndSupport && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-2">
                      Legal & Support
                    </h4>
                    <p className="text-xs leading-relaxed text-[#d8e6f3] mb-3">
                      {selectedSlot.legalAndSupport.intro}
                    </p>
                    <ul className="space-y-2">
                      {selectedSlot.legalAndSupport.items.map((item) => (
                        <li
                          key={item.title}
                          className="text-xs leading-relaxed text-[#d8e6f3]"
                        >
                          <span className="font-medium text-[#f2f8fd]">
                            {item.title}
                          </span>{' '}
                          <span aria-hidden="true">—</span> {item.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Disclaimer (if present) */}
                {selectedSlot.disclaimer && (
                  <div className="pt-5 border-t border-[rgba(216,230,243,0.14)]">
                    <h4 className="font-display text-sm font-semibold text-[#f2f8fd] mb-2">
                      Disclaimer
                    </h4>
                    <p className="text-xs leading-relaxed text-[#d8e6f3]">
                      {selectedSlot.disclaimer}
                    </p>
                  </div>
                )}

                {/* Project Status & Launch CTA */}
                <div className="pt-5 border-t border-[rgba(216,230,243,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#d8e6f3] max-w-sm">
                    {selectedSlot.projectStatus && (
                      <p>{selectedSlot.projectStatus}</p>
                    )}
                    <p className="mt-1 text-[#e5eff8]">
                      {selectedSlot.tagline ? `${selectedSlot.tagline} · ` : ''}
                      Crafted by Videsh Karmakar
                    </p>
                  </div>

                  {selectedSlot.websiteUrl ? (
                    <a
                      href={selectedSlot.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent whitespace-nowrap shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Open Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    selectedSlot.downloadUrl && (
                      <a
                        href={selectedSlot.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download APK</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )
                  )}
                </div>
              </div>
            ) : (
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#d8e6f3]">App Name Field</dt>
                  <dd className="mt-1 font-medium text-[#f2f8fd]">
                    {selectedSlot.appName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#d8e6f3]">Website Link Field</dt>
                  <dd className="mt-1 text-[#e5eff8]">
                    {selectedSlot.websiteUrl || 'Awaiting live deployment URL'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#d8e6f3]">Description Field</dt>
                  <dd className="mt-1 leading-relaxed text-[#e5eff8]">
                    {selectedSlot.description}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#d8e6f3]">Category</dt>
                  <dd className="mt-1 text-[#e5eff8]">{selectedSlot.category}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
