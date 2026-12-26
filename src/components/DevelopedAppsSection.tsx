import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  EyeOff,
  Globe,
  Search,
  Settings2,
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
      className="border-t border-[rgba(255,255,255,0.09)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Section header is the dropdown trigger; slots stay tucked away until tapped. */}
        <div className="surface-panel relative overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6">
          <div className="min-w-0">
            <p className="eyebrow mb-3">
              <span className="text-[#F2F2F2]">02</span> / Apps
            </p>
            <h2 className="mt-2 font-display text-3xl leading-none text-[#F2F2F2] sm:text-4xl">
              Software & Web Applications
            </h2>
            <p className="mt-2 text-sm text-[#707070]">
              {apps.length} independently developed projects
              <span className="hidden sm:inline"> across Web & Android</span>.
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-3">
            <span className="hidden font-mono text-[11px] text-[#707070] sm:inline">
              {expanded ? 'Hide slots' : 'View slots'}
            </span>
            <span className="icon-circle">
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
          className="absolute inset-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2F2F2]"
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
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-[#A8A8A8] hover:text-[#F2F2F2] transition-colors"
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
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A8A8]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search apps…"
                  aria-label="Search developed applications"
                  className="w-full rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#121212] py-2.5 pl-9 pr-3 text-sm text-[#F2F2F2] placeholder:text-[#A8A8A8]/70 focus:border-[#F2F2F2] focus:outline-none"
                />
              </div>
              {query.trim() && (
                <p className="mt-2 text-xs text-[#A8A8A8]">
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
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[rgba(255,255,255,0.09)]">
                  <span className="font-mono text-[11px] text-[#707070] tabular-nums">
                    Slot {slot.slotNumber}
                  </span>
                  <span className="font-mono text-[11px] text-[#707070]">{getPlatform(slot)}</span>
                </div>

                <p className="mt-3 font-mono text-[11px] text-[#707070]">
                  {slot.category}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <h3 className="font-brand text-lg font-semibold text-[#F2F2F2]">
                    {slot.appName}
                  </h3>
                  {slot.isNew && (
                    <span className="font-mono text-[11px] text-[#F2F2F2]">New</span>
                  )}
                </div>

                {slot.tagline && (
                  <p className="mt-1 text-xs font-medium text-[#A8A8A8]">
                    {slot.tagline}
                  </p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-[#A8A8A8]">
                  {slot.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[rgba(255,255,255,0.09)] flex items-center justify-between gap-3">
                {slot.isPopulated && slot.websiteUrl ? (
                  <a
                    href={slot.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#F2F2F2] transition-colors hover:text-[#F2F2F2]"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Official Website</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : slot.isPopulated && slot.downloadUrl ? (
                  <a
                    href={slot.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2F2F2] hover:text-[#F2F2F2] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download APK</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[11px] text-[#707070]">
                    Website URL · Pending Entry
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => openDetails(slot)}
                  className="shrink-0 whitespace-nowrap text-xs font-medium text-[#707070] transition-colors hover:text-[#F2F2F2]"
                >
                  {slot.isPopulated ? 'App Details' : 'View Structure'}
                </button>
              </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-panel rounded-2xl px-6 py-14 text-center">
            <p className="font-brand text-base font-semibold text-[#F2F2F2]">
              No applications match your search
            </p>
            <p className="mt-1 text-sm text-[#A8A8A8]">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              selectedSlot.isPopulated ? 'max-w-2xl' : 'max-w-md'
            } max-h-[88vh] overflow-y-auto rounded-2xl border border-[rgba(255,255,255,0.14)] bg-[#121212] p-6 sm:p-7`}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[rgba(255,255,255,0.09)]">
              <div>
                <p className="font-mono text-[11px] text-[#707070] tabular-nums">
                  Slot {selectedSlot.slotNumber} · {selectedSlot.category}
                </p>
                <h3
                  id="app-slot-modal-title"
                  className="mt-2 font-display text-3xl leading-none text-[#F2F2F2]"
                >
                  {selectedSlot.appName}
                </h3>
                {selectedSlot.tagline && (
                  <p className="mt-1 text-sm text-[#A8A8A8]">
                    {selectedSlot.tagline}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => closeDetails()}
                aria-label="Close application details"
                className="rounded-lg border border-[rgba(255,255,255,0.14)] p-2 text-[#F2F2F2] hover:bg-[rgba(255,255,255,0.06)] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedSlot.isPopulated ? (
              <div className="mt-5 space-y-6 text-sm">
                {/* Summary & About */}
                <div className="space-y-3 text-[#A8A8A8] leading-relaxed">
                  <p>{selectedSlot.description}</p>
                  {selectedSlot.about?.map((para, idx) => (
                    <p key={idx} className="text-[#A8A8A8]">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Highlights */}
                {selectedSlot.highlights && selectedSlot.highlights.length > 0 && (
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-3 text-sm font-medium text-[#F2F2F2]">
                      Highlights
                    </h4>
                    <ul className="space-y-2.5">
                      {selectedSlot.highlights.map((item) => (
                        <li
                          key={item.title}
                          className="text-xs sm:text-sm leading-relaxed text-[#A8A8A8]"
                        >
                          <span className="font-medium text-[#F2F2F2]">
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
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-3 text-sm font-medium text-[#F2F2F2]">
                      Key Features
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedSlot.features.map((feat) => (
                        <div
                          key={feat.title}
                          className="rounded-xl border border-[rgba(255,255,255,0.16)] bg-[#0D0D0D]/50 p-3.5"
                        >
                          <div className="text-xs font-medium text-[#F2F2F2]">
                            {feat.title}
                          </div>
                          <p className="mt-1 text-xs text-[#A8A8A8]">
                            {feat.summary}
                          </p>
                          <ul className="mt-2 space-y-1 text-[11px] text-[#A8A8A8] list-disc list-inside">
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
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-2 text-sm font-medium text-[#F2F2F2]">
                      Privacy & Permissions
                    </h4>
                    <p className="text-xs leading-relaxed text-[#A8A8A8]">
                      {selectedSlot.privacyNote}
                    </p>
                    {selectedSlot.privacyExcluded &&
                      selectedSlot.privacyExcluded.length > 0 && (
                        <p className="mt-2 text-xs text-[#A8A8A8]">
                          <span className="text-[#A8A8A8]">No access required: </span>
                          {selectedSlot.privacyExcluded.join(' · ')}
                        </p>
                      )}
                  </div>
                )}

                {/* App Information Table */}
                {selectedSlot.appInfo && selectedSlot.appInfo.length > 0 && (
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-3 text-sm font-medium text-[#F2F2F2]">
                      App Information
                    </h4>
                    <div className="overflow-hidden rounded-xl border border-[rgba(255,255,255,0.18)]">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <tbody className="divide-y divide-[rgba(255,255,255,0.12)]">
                          {selectedSlot.appInfo.map((row) => (
                            <tr key={row.label} className="bg-[#0D0D0D]/50">
                              <th
                                scope="row"
                                className="px-4 py-2.5 font-medium text-[#A8A8A8] w-2/5"
                              >
                                {row.label}
                              </th>
                              <td className="px-4 py-2.5 text-[#F2F2F2] tabular-nums">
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
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)] grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {selectedSlot.designNote && (
                      <div>
                        <h4 className="mb-2 text-sm font-medium text-[#F2F2F2]">
                          Development & Design
                        </h4>
                        <p className="text-xs leading-relaxed text-[#A8A8A8]">
                          {selectedSlot.designNote}
                        </p>
                      </div>
                    )}

                    {selectedSlot.installationSteps && (
                      <div>
                        <h4 className="mb-2 text-sm font-medium text-[#F2F2F2]">
                          Installation & Updates
                        </h4>
                        <ol className="space-y-1.5 text-xs text-[#A8A8A8] list-decimal list-inside">
                          {selectedSlot.installationSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                        {selectedSlot.updatesNote && (
                          <p className="mt-2 text-xs text-[#A8A8A8]/85">
                            {selectedSlot.updatesNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Legal & Support (if present) */}
                {selectedSlot.legalAndSupport && (
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-2 text-sm font-medium text-[#F2F2F2]">
                      Legal & Support
                    </h4>
                    <p className="text-xs leading-relaxed text-[#A8A8A8] mb-3">
                      {selectedSlot.legalAndSupport.intro}
                    </p>
                    <ul className="space-y-2">
                      {selectedSlot.legalAndSupport.items.map((item) => (
                        <li
                          key={item.title}
                          className="text-xs leading-relaxed text-[#A8A8A8]"
                        >
                          <span className="font-medium text-[#F2F2F2]">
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
                  <div className="pt-5 border-t border-[rgba(255,255,255,0.09)]">
                    <h4 className="mb-2 text-sm font-medium text-[#F2F2F2]">
                      Disclaimer
                    </h4>
                    <p className="text-xs leading-relaxed text-[#A8A8A8]">
                      {selectedSlot.disclaimer}
                    </p>
                  </div>
                )}

                {/* Project Status & Launch CTA */}
                <div className="pt-5 border-t border-[rgba(255,255,255,0.09)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#A8A8A8] max-w-sm">
                    {selectedSlot.projectStatus && (
                      <p>{selectedSlot.projectStatus}</p>
                    )}
                    <p className="mt-1 text-[#A8A8A8]">
                      {selectedSlot.tagline ? `${selectedSlot.tagline} · ` : ''}
                      Crafted by Videsh Karmakar
                    </p>
                  </div>

                  {selectedSlot.websiteUrl ? (
                    <a
                      href={selectedSlot.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pill whitespace-nowrap shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Official Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    selectedSlot.downloadUrl && (
                      <a
                        href={selectedSlot.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="btn-pill whitespace-nowrap shrink-0"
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
                  <dt className="text-xs text-[#A8A8A8]">App Name Field</dt>
                  <dd className="mt-1 font-medium text-[#F2F2F2]">
                    {selectedSlot.appName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A8A8A8]">Website Link Field</dt>
                  <dd className="mt-1 text-[#A8A8A8]">
                    {selectedSlot.websiteUrl || 'Awaiting live deployment URL'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A8A8A8]">Description Field</dt>
                  <dd className="mt-1 leading-relaxed text-[#A8A8A8]">
                    {selectedSlot.description}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A8A8A8]">Category</dt>
                  <dd className="mt-1 text-[#A8A8A8]">{selectedSlot.category}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
