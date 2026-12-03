import React, {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown, Upload} from 'lucide-react';
import type {DevelopedAppSlot} from '../data/portfolioData';
import {
  clearOwnerToken,
  ownerAuthHeaders,
  readApiError,
  setOwnerToken,
} from '../lib/ownerSession';

interface UpcomingApkUploaderProps {
  apps: DevelopedAppSlot[];
  onAppsUpdated: (apps: DevelopedAppSlot[]) => void;
  onOpenManager: () => void;
}

type AuthState = 'checking' | 'unavailable' | 'noOwner' | 'locked' | 'ready';

const DEFAULT_CATEGORY = 'Android · Application';

const nextSlotNumber = (apps: DevelopedAppSlot[]) => {
  const highest = apps.reduce((max, app) => {
    const value = Number.parseInt(app.slotNumber, 10);
    return Number.isFinite(value) && value > max ? value : max;
  }, 0);
  return String(highest + 1).padStart(2, '0');
};

export const UpcomingApkUploader: React.FC<UpcomingApkUploaderProps> = ({
  apps,
  onAppsUpdated,
  onOpenManager,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [passcode, setPasscode] = useState('');
  const [targetId, setTargetId] = useState('new');
  const [appName, setAppName] = useState('');
  const [appInfo, setAppInfo] = useState('');
  const [website, setWebsite] = useState('');
  const [directDownload, setDirectDownload] = useState(true);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!expanded || authState !== 'checking') return;
    let active = true;
    fetch('/api/manage/status', {headers: ownerAuthHeaders()})
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setAuthState('unavailable');
          return;
        }
        const data = (await res.json()) as {
          hasOwner?: boolean;
          authenticated?: boolean;
          apiAvailable?: boolean;
        };
        if (!data.apiAvailable) {
          setAuthState('unavailable');
          return;
        }
        if (data.authenticated) {
          setAuthState('ready');
          return;
        }
        clearOwnerToken();
        setAuthState(data.hasOwner ? 'locked' : 'noOwner');
      })
      .catch(() => {
        if (active) setAuthState('unavailable');
      });
    return () => {
      active = false;
    };
  }, [expanded, authState]);

  const unlock = async () => {
    setMessage('');
    setFailed(false);
    const value = passcode.trim();
    if (value.length < 6) {
      setMessage('Passcode must be at least 6 characters.');
      setFailed(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/manage/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: value}),
      });
      if (!res.ok) {
        setMessage(await readApiError(res, 'Unable to unlock.'));
        setFailed(true);
        return;
      }
      const data = (await res.json()) as {token?: string};
      if (!data.token) {
        setMessage('Unlock did not return a session.');
        setFailed(true);
        return;
      }
      setOwnerToken(data.token);
      setPasscode('');
      setAuthState('ready');
    } catch {
      setAuthState('unavailable');
    } finally {
      setBusy(false);
    }
  };

  const selectTarget = (id: string) => {
    setTargetId(id);
    setMessage('');
    setFailed(false);
    setApkFile(null);
    if (fileInput.current) fileInput.current.value = '';
    const app = apps.find((a) => a.id === id);
    if (app) {
      setAppName(app.appName);
      setAppInfo(app.description);
      setWebsite(app.websiteUrl || '');
      setDirectDownload(Boolean(app.downloadUrl));
    } else {
      setAppName('');
      setAppInfo('');
      setWebsite('');
      setDirectDownload(true);
    }
  };

  const resetForm = () => {
    setTargetId('new');
    setAppName('');
    setAppInfo('');
    setWebsite('');
    setDirectDownload(true);
    setApkFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const publish = async () => {
    setMessage('');
    setFailed(false);
    if (!appName.trim()) {
      setMessage('Enter an app name.');
      setFailed(true);
      return;
    }
    if (targetId === 'new' && directDownload && !apkFile) {
      setMessage('Choose an APK file, or turn off direct download.');
      setFailed(true);
      return;
    }

    setBusy(true);
    try {
      const isUpdate = targetId !== 'new';
      const existing = apps.find((a) => a.id === targetId);
      const payload = {
        slotNumber: isUpdate ? existing?.slotNumber : nextSlotNumber(apps),
        appName: appName.trim(),
        description: appInfo.trim(),
        websiteUrl: website.trim(),
        category: existing?.category || DEFAULT_CATEGORY,
        downloadUrl: existing?.downloadUrl || '',
        tagline: existing?.tagline || '',
        isPopulated: true,
      };

      const saveRes = await fetch(
        isUpdate ? `/api/manage/apps/${encodeURIComponent(targetId)}` : '/api/manage/apps',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {'Content-Type': 'application/json', ...ownerAuthHeaders()},
          body: JSON.stringify(payload),
        }
      );

      if (saveRes.status === 401) {
        clearOwnerToken();
        setAuthState('locked');
        setMessage('Session expired. Unlock again.');
        setFailed(true);
        return;
      }
      if (!saveRes.ok) {
        setMessage(await readApiError(saveRes, 'Unable to save the app entry.'));
        setFailed(true);
        return;
      }

      const saved = (await saveRes.json()) as {
        app?: DevelopedAppSlot;
        apps?: DevelopedAppSlot[];
      };
      const savedId = saved.app?.id;
      let latestApps = Array.isArray(saved.apps) ? saved.apps : apps;

      if (apkFile && savedId) {
        const form = new FormData();
        form.append('apk', apkFile);
        const uploadRes = await fetch(
          `/api/manage/apps/${encodeURIComponent(savedId)}/apk`,
          {method: 'POST', headers: ownerAuthHeaders(), body: form}
        );
        if (uploadRes.status === 401) {
          clearOwnerToken();
          setAuthState('locked');
          setMessage('Session expired. Unlock again.');
          setFailed(true);
          return;
        }
        if (!uploadRes.ok) {
          setMessage(
            await readApiError(uploadRes, 'App saved, but the APK upload failed.')
          );
          setFailed(true);
          onAppsUpdated(latestApps);
          return;
        }
        const uploaded = (await uploadRes.json()) as {apps?: DevelopedAppSlot[]};
        if (Array.isArray(uploaded.apps)) latestApps = uploaded.apps;
      }

      onAppsUpdated(latestApps);
      setMessage(
        isUpdate
          ? `Updated ${appName.trim()}`
          : `Published ${appName.trim()} to slot ${nextSlotNumber(apps)}`
      );
      setFailed(false);
      resetForm();
    } catch {
      setMessage('Unable to reach the management API.');
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const selected = apps.find((a) => a.id === targetId);

  return (
    <div className="surface-panel rounded-2xl mb-6">
      <button
        type="button"
        onClick={() => {
          setExpanded((current) => {
            const next = !current;
            if (next) setAuthState('checking');
            return next;
          });
          setMessage('');
          setFailed(false);
        }}
        aria-expanded={expanded}
        aria-controls="upcoming-apk-panel"
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left rounded-2xl"
      >
        <span>
          <span className="block text-sm font-medium text-[#f2f8fd]">Upcoming APK</span>
          <span className="mt-1 block text-xs text-[#d8e6f3]">
            Publish a new build, or replace the APK on an existing app
          </span>
        </span>
        <span className="flex items-center gap-2 shrink-0 text-xs text-[#d8e6f3]">
          {expanded ? 'Close' : 'Open'}
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 transition-transform duration-150 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {expanded && (
        <div
          id="upcoming-apk-panel"
          className="border-t border-[rgba(216,230,243,0.14)] px-5 py-5"
        >
          {authState === 'checking' && (
            <p className="text-xs text-[#d8e6f3]">Checking access…</p>
          )}

          {authState === 'unavailable' && (
            <p className="text-xs leading-relaxed text-[#d8e6f3]">
              Uploads need the Node.js server. This static deployment can show the
              portfolio, but it cannot store app changes or APK files.
            </p>
          )}

          {authState === 'noOwner' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs leading-relaxed text-[#d8e6f3]">
                Create an owner passcode first, then uploads unlock here.
              </p>
              <button
                type="button"
                onClick={onOpenManager}
                className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium btn-outline-tone"
              >
                Set up passcode
              </button>
            </div>
          )}

          {authState === 'locked' && (
            <div className="max-w-sm space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-[#e5eff8]">Owner passcode</span>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoComplete="current-password"
                  className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => void unlock()}
                className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold btn-accent disabled:opacity-60"
              >
                Unlock
              </button>
            </div>
          )}

          {authState === 'ready' && (
            <div className="space-y-4">
              <label className="block max-w-sm">
                <span className="text-xs font-medium text-[#e5eff8]">App</span>
                <select
                  value={targetId}
                  onChange={(e) => selectTarget(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                >
                  <option value="new">New app</option>
                  {apps.map((app) => (
                    <option key={app.id} value={app.id}>
                      Slot {app.slotNumber} · {app.appName}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#e5eff8]">App name</span>
                  <input
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#e5eff8]">Website</span>
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://…"
                    className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#e5eff8]">App info</span>
                <textarea
                  value={appInfo}
                  onChange={(e) => setAppInfo(e.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none resize-y"
                />
              </label>

              <div className="rounded-lg border border-[rgba(216,230,243,0.16)] bg-[#111926]/60 p-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={directDownload}
                  onClick={() => setDirectDownload((current) => !current)}
                  className="flex items-center gap-3 text-left"
                >
                  <span
                    className={`flex h-5 w-9 items-center rounded-full border transition-colors duration-150 ${
                      directDownload
                        ? 'border-transparent bg-[#d8e6f3]'
                        : 'border-[rgba(216,230,243,0.3)] bg-transparent'
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full transition-transform duration-150 ${
                        directDownload
                          ? 'translate-x-[18px] bg-[#0c141d]'
                          : 'translate-x-[3px] bg-[#d8e6f3]'
                      }`}
                    />
                  </span>
                  <span className="text-xs font-medium text-[#e5eff8]">
                    Direct download available
                  </span>
                </button>

                {directDownload && (
                  <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      ref={fileInput}
                      type="file"
                      accept=".apk,application/vnd.android.package-archive"
                      onChange={(e) => setApkFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-[#e5eff8] file:mr-3 file:rounded-md file:border file:border-[rgba(216,230,243,0.24)] file:bg-transparent file:px-3 file:py-2 file:text-xs file:text-[#f2f8fd]"
                    />
                    {selected?.downloadUrl && !apkFile && (
                      <span className="text-[11px] text-[#d8e6f3] shrink-0">
                        Keeps the current APK
                      </span>
                    )}
                  </div>
                )}
              </div>

              {message && (
                <p
                  className={`flex items-center gap-1.5 text-xs ${
                    failed ? 'text-[#e5eff8]' : 'text-[#f2f8fd]'
                  }`}
                >
                  {!failed && <Check className="w-3.5 h-3.5 text-[#d8e6f3]" aria-hidden="true" />}
                  {message}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void publish()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {targetId === 'new' ? 'Publish app' : 'Update app'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={resetForm}
                  className="text-xs text-[#d8e6f3] hover:text-[#f2f8fd] transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {message && authState !== 'ready' && (
            <p className="mt-3 text-xs text-[#e5eff8]">{message}</p>
          )}
        </div>
      )}
    </div>
  );
};
