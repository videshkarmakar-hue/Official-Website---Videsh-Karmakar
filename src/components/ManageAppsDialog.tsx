import React, {useEffect, useMemo, useState} from 'react';
import {Download, LogOut, Plus, Save, Trash2, Upload, X} from 'lucide-react';
import type {DevelopedAppSlot} from '../data/portfolioData';
import {
  clearOwnerToken,
  getOwnerToken,
  ownerAuthHeaders,
  readApiError,
  setOwnerToken,
} from '../lib/ownerSession';

interface ManageAppsDialogProps {
  open: boolean;
  onClose: () => void;
  apps: DevelopedAppSlot[];
  onAppsUpdated: (apps: DevelopedAppSlot[]) => void;
}

type AuthView = 'loading' | 'unavailable' | 'setup' | 'login' | 'manage';

interface StatusResponse {
  hasOwner?: boolean;
  authenticated?: boolean;
  apiAvailable?: boolean;
}

const getToken = getOwnerToken;
const setToken = setOwnerToken;
const clearToken = clearOwnerToken;
const authHeaders = ownerAuthHeaders;
const readError = readApiError;

const emptyDraft = (slotNumber: string): DevelopedAppSlot => ({
  id: `app-slot-${Date.now()}`,
  slotNumber,
  appName: '',
  websiteUrl: '',
  downloadUrl: '',
  description: '',
  category: 'Android · Application',
  isPopulated: true,
  tagline: '',
  projectStatus: '',
});

const toDraft = (app: DevelopedAppSlot): DevelopedAppSlot => ({
  ...app,
  websiteUrl: app.websiteUrl || '',
  downloadUrl: app.downloadUrl || '',
  tagline: app.tagline || '',
  projectStatus: app.projectStatus || '',
  description: app.description || '',
});

export const ManageAppsDialog: React.FC<ManageAppsDialogProps> = ({
  open,
  onClose,
  apps,
  onAppsUpdated,
}) => {
  const [view, setView] = useState<AuthView>('loading');
  const [statusMessage, setStatusMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [drafts, setDrafts] = useState<DevelopedAppSlot[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [apkFile, setApkFile] = useState<File | null>(null);

  const selectedDraft = useMemo(
    () => drafts.find((d) => d.id === selectedId) || null,
    [drafts, selectedId]
  );

  useEffect(() => {
    if (!open) return;
    setStatusMessage('');
    setPasscode('');
    setConfirmPasscode('');
    setApkFile(null);
    void loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const loadApps = async () => {
    const res = await fetch('/api/manage/apps', {headers: authHeaders()});
    if (res.status === 401) {
      clearToken();
      setView('login');
      return;
    }
    if (!res.ok) throw new Error(await readError(res, 'Unable to load apps.'));
    const data = (await res.json()) as {apps?: DevelopedAppSlot[]};
    const nextApps = Array.isArray(data.apps) ? data.apps : apps;
    setDrafts(nextApps.map(toDraft));
    setSelectedId((current) => current || nextApps[0]?.id || '');
    onAppsUpdated(nextApps);
    setView('manage');
  };

  const loadStatus = async () => {
    setView('loading');
    try {
      const res = await fetch('/api/manage/status', {headers: authHeaders()});
      if (!res.ok) {
        setView('unavailable');
        return;
      }
      const data = (await res.json()) as StatusResponse;
      if (!data.apiAvailable) {
        setView('unavailable');
        return;
      }
      if (data.authenticated) {
        await loadApps();
        return;
      }
      clearToken();
      setView(data.hasOwner ? 'login' : 'setup');
    } catch {
      setView('unavailable');
    }
  };

  const submitPasscode = async (mode: 'setup' | 'login') => {
    setStatusMessage('');
    const value = passcode.trim();
    if (value.length < 6) {
      setStatusMessage('Passcode must be at least 6 characters.');
      return;
    }
    if (mode === 'setup' && value !== confirmPasscode.trim()) {
      setStatusMessage('Passcodes do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/manage/${mode}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: value}),
      });
      if (!res.ok) {
        setStatusMessage(await readError(res, 'Unable to authenticate.'));
        return;
      }
      const data = (await res.json()) as {token?: string};
      if (!data.token) {
        setStatusMessage('Authentication did not return a session token.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      await loadApps();
    } catch {
      setStatusMessage('Management API unavailable on this deployment.');
      setView('unavailable');
    } finally {
      setBusy(false);
    }
  };

  const updateDraft = (id: string, patch: Partial<DevelopedAppSlot>) => {
    setDrafts((current) =>
      current.map((d) => (d.id === id ? {...d, ...patch} : d))
    );
  };

  const saveDraft = async () => {
    if (!selectedDraft) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const exists = apps.some((a) => a.id === selectedDraft.id);
      const url = exists
        ? `/api/manage/apps/${encodeURIComponent(selectedDraft.id)}`
        : '/api/manage/apps';
      const res = await fetch(url, {
        method: exists ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(selectedDraft),
      });
      if (res.status === 401) {
        clearToken();
        setView('login');
        setStatusMessage('Session expired. Sign in again.');
        return;
      }
      if (!res.ok) {
        setStatusMessage(await readError(res, 'Unable to save app.'));
        return;
      }
      const data = (await res.json()) as {
        app?: DevelopedAppSlot;
        apps?: DevelopedAppSlot[];
      };
      const nextApps = Array.isArray(data.apps) ? data.apps : drafts;
      setDrafts(nextApps.map(toDraft));
      onAppsUpdated(nextApps);
      if (data.app?.id) setSelectedId(data.app.id);
      setStatusMessage('App saved.');
    } catch {
      setStatusMessage('Unable to save app.');
    } finally {
      setBusy(false);
    }
  };

  const uploadApk = async () => {
    if (!selectedDraft || !apkFile) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const exists = apps.some((a) => a.id === selectedDraft.id);
      if (!exists) {
        setStatusMessage('Save the app before uploading an APK.');
        return;
      }
      const form = new FormData();
      form.append('apk', apkFile);
      const res = await fetch(
        `/api/manage/apps/${encodeURIComponent(selectedDraft.id)}/apk`,
        {
          method: 'POST',
          headers: authHeaders(),
          body: form,
        }
      );
      if (res.status === 401) {
        clearToken();
        setView('login');
        setStatusMessage('Session expired. Sign in again.');
        return;
      }
      if (!res.ok) {
        setStatusMessage(await readError(res, 'Unable to upload APK.'));
        return;
      }
      const data = (await res.json()) as {
        app?: DevelopedAppSlot;
        apps?: DevelopedAppSlot[];
        downloadUrl?: string;
      };
      const nextApps = Array.isArray(data.apps) ? data.apps : drafts;
      setDrafts(nextApps.map(toDraft));
      onAppsUpdated(nextApps);
      if (data.app?.id) setSelectedId(data.app.id);
      setApkFile(null);
      setStatusMessage('APK uploaded and download link updated.');
    } catch {
      setStatusMessage('Unable to upload APK.');
    } finally {
      setBusy(false);
    }
  };

  const removeApp = async () => {
    if (!selectedDraft) return;
    const exists = apps.some((a) => a.id === selectedDraft.id);
    if (!exists) {
      setDrafts((current) => current.filter((d) => d.id !== selectedDraft.id));
      setSelectedId(drafts.find((d) => d.id !== selectedDraft.id)?.id || '');
      return;
    }
    if (!window.confirm(`Remove ${selectedDraft.appName || 'this app'} from the portfolio?`)) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const res = await fetch(
        `/api/manage/apps/${encodeURIComponent(selectedDraft.id)}`,
        {
          method: 'DELETE',
          headers: authHeaders(),
        }
      );
      if (res.status === 401) {
        clearToken();
        setView('login');
        setStatusMessage('Session expired. Sign in again.');
        return;
      }
      if (!res.ok) {
        setStatusMessage(await readError(res, 'Unable to remove app.'));
        return;
      }
      const data = (await res.json()) as {apps?: DevelopedAppSlot[]};
      const nextApps = Array.isArray(data.apps) ? data.apps : [];
      setDrafts(nextApps.map(toDraft));
      onAppsUpdated(nextApps);
      setSelectedId(nextApps[0]?.id || '');
      setStatusMessage('App removed.');
    } catch {
      setStatusMessage('Unable to remove app.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    try {
      await fetch('/api/manage/logout', {method: 'POST', headers: authHeaders()});
    } catch {
      // ignore network/logout errors and clear local session anyway
    } finally {
      clearToken();
      setPasscode('');
      setConfirmPasscode('');
      setStatusMessage('');
      setView('login');
      setBusy(false);
    }
  };

  const addDraft = () => {
    const nextSlot = String(drafts.length + 1).padStart(2, '0');
    const draft = emptyDraft(nextSlot);
    setDrafts((current) => [...current, draft]);
    setSelectedId(draft.id);
    setStatusMessage('New app draft created. Save it when ready.');
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-apps-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c141d]/85 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border border-[rgba(216,230,243,0.28)] bg-[#111926] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[rgba(216,230,243,0.14)]">
          <div>
            <p className="text-xs font-medium text-[#d8e6f3]">Owner management</p>
            <h3
              id="manage-apps-title"
              className="mt-1 font-display text-xl font-semibold text-[#f2f8fd]"
            >
              Manage developed apps
            </h3>
            <p className="mt-1 text-sm text-[#d8e6f3]">
              Update app entries and APK download links stored by the Node.js server.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage apps dialog"
            className="rounded-lg border border-[rgba(216,230,243,0.22)] p-2 text-[#f2f8fd] hover:bg-[#d8e6f3]/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-88px)] p-6">
          {view === 'loading' && (
            <p className="text-sm text-[#d8e6f3]">Checking management status…</p>
          )}

          {view === 'unavailable' && (
            <div className="rounded-xl border border-[rgba(216,230,243,0.18)] bg-[#0c141d]/40 p-5">
              <p className="text-sm font-medium text-[#f2f8fd]">
                Management API unavailable on this deployment
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#d8e6f3]">
                The owner passcode, app editing, and APK upload features require the
                Node.js server. This static deployment can display the portfolio, but it
                cannot store management changes or uploaded APK files.
              </p>
            </div>
          )}

          {(view === 'setup' || view === 'login') && (
            <div className="max-w-md rounded-xl border border-[rgba(216,230,243,0.18)] bg-[#0c141d]/40 p-5">
              <p className="text-sm font-medium text-[#f2f8fd]">
                {view === 'setup' ? 'Create owner passcode' : 'Owner sign in'}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#d8e6f3]">
                {view === 'setup'
                  ? 'Set a passcode with at least 6 characters to protect app edits on this server.'
                  : 'Enter the owner passcode to manage app entries and APK downloads.'}
              </p>

              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#e5eff8]">Passcode</span>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    autoComplete={view === 'setup' ? 'new-password' : 'current-password'}
                    className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                  />
                </label>

                {view === 'setup' && (
                  <label className="block">
                    <span className="text-xs font-medium text-[#e5eff8]">
                      Confirm passcode
                    </span>
                    <input
                      type="password"
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      autoComplete="new-password"
                      className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                    />
                  </label>
                )}

                {statusMessage && (
                  <p className="text-xs text-[#e5eff8]">{statusMessage}</p>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitPasscode(view)}
                  className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent disabled:opacity-60"
                >
                  {view === 'setup' ? 'Create passcode' : 'Sign in'}
                </button>
              </div>
            </div>
          )}

          {view === 'manage' && (
            <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6">
              <div className="rounded-xl border border-[rgba(216,230,243,0.18)] bg-[#0c141d]/40 p-4">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-medium text-[#e5eff8]">App entries</p>
                  <button
                    type="button"
                    onClick={addDraft}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f2f8fd] hover:text-[#d8e6f3]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {drafts.map((draft) => {
                    const active = draft.id === selectedId;
                    return (
                      <button
                        key={draft.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(draft.id);
                          setApkFile(null);
                          setStatusMessage('');
                        }}
                        className={`w-full text-left rounded-lg px-3 py-3 border transition-colors ${
                          active
                            ? 'border-[rgba(216,230,243,0.34)] bg-[rgba(216,230,243,0.1)]'
                            : 'border-[rgba(216,230,243,0.14)] hover:border-[rgba(216,230,243,0.28)]'
                        }`}
                      >
                        <div className="text-[11px] text-[#d8e6f3] tabular-nums">
                          Slot {draft.slotNumber || '—'}
                        </div>
                        <div className="mt-1 text-sm font-medium text-[#f2f8fd] truncate">
                          {draft.appName || 'Untitled app'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => void logout()}
                  disabled={busy}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#d8e6f3] hover:text-[#f2f8fd]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>

              <div className="rounded-xl border border-[rgba(216,230,243,0.18)] bg-[#0c141d]/40 p-5">
                {selectedDraft ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-medium text-[#e5eff8]">Slot</span>
                        <input
                          value={selectedDraft.slotNumber}
                          onChange={(e) => updateDraft(selectedDraft.id, {slotNumber: e.target.value})}
                          className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-[#e5eff8]">Category</span>
                        <input
                          value={selectedDraft.category}
                          onChange={(e) => updateDraft(selectedDraft.id, {category: e.target.value})}
                          placeholder="Android · File Management"
                          className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs font-medium text-[#e5eff8]">App name</span>
                      <input
                        value={selectedDraft.appName}
                        onChange={(e) => updateDraft(selectedDraft.id, {appName: e.target.value})}
                        className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#e5eff8]">Tagline</span>
                      <input
                        value={selectedDraft.tagline || ''}
                        onChange={(e) => updateDraft(selectedDraft.id, {tagline: e.target.value})}
                        className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#e5eff8]">Description</span>
                      <textarea
                        value={selectedDraft.description}
                        onChange={(e) => updateDraft(selectedDraft.id, {description: e.target.value})}
                        rows={4}
                        className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none resize-y"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-medium text-[#e5eff8]">Website URL</span>
                        <input
                          value={selectedDraft.websiteUrl || ''}
                          onChange={(e) => updateDraft(selectedDraft.id, {websiteUrl: e.target.value})}
                          placeholder="https://..."
                          className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-[#e5eff8]">Download URL</span>
                        <input
                          value={selectedDraft.downloadUrl || ''}
                          onChange={(e) => updateDraft(selectedDraft.id, {downloadUrl: e.target.value})}
                          placeholder="/uploads/apks/app.apk or https://..."
                          className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs font-medium text-[#e5eff8]">Project status</span>
                      <input
                        value={selectedDraft.projectStatus || ''}
                        onChange={(e) => updateDraft(selectedDraft.id, {projectStatus: e.target.value})}
                        className="mt-2 w-full rounded-lg border border-[rgba(216,230,243,0.2)] bg-[#111926] px-3 py-2.5 text-sm text-[#f2f8fd] focus:border-[#d8e6f3] focus:outline-none"
                      />
                    </label>

                    <div className="rounded-lg border border-[rgba(216,230,243,0.16)] bg-[#111926]/60 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-[#f2f8fd]">
                        <Upload className="w-4 h-4 text-[#d8e6f3]" />
                        APK upload
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#d8e6f3]">
                        Upload a new APK to the Node.js server. Saving the upload updates this
                        app&apos;s download link.
                      </p>
                      <div className="mt-3 flex flex-col sm:flex-row gap-3 sm:items-center">
                        <input
                          type="file"
                          accept=".apk,application/vnd.android.package-archive"
                          onChange={(e) => setApkFile(e.target.files?.[0] || null)}
                          className="block w-full text-xs text-[#e5eff8] file:mr-3 file:rounded-md file:border file:border-[rgba(216,230,243,0.24)] file:bg-transparent file:px-3 file:py-2 file:text-xs file:text-[#f2f8fd]"
                        />
                        <button
                          type="button"
                          disabled={busy || !apkFile}
                          onClick={() => void uploadApk()}
                          className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium btn-outline-tone disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload APK
                        </button>
                      </div>
                      {selectedDraft.downloadUrl && (
                        <a
                          href={selectedDraft.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#e5eff8] hover:text-[#f2f8fd]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Current download link
                        </a>
                      )}
                    </div>

                    {statusMessage && (
                      <p className="text-xs text-[#e5eff8]">{statusMessage}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void saveDraft()}
                        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold btn-accent disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save app
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void removeApp()}
                        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium btn-outline-tone disabled:opacity-60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#d8e6f3]">Select an app entry to edit.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
