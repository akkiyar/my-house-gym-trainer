import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Crown,
  LifeBuoy,
  Plus,
  RefreshCw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Users,
  X,
} from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import {
  LanguageCode,
  RemoteAppConfig,
  SupportTicketRecord,
  VipFriendEntry,
} from '../types/workout';
import {
  addFriendVipEntry,
  approveSupportTicketFromServer,
  buildWhatsappInviteText,
  fetchOwnerVipListFromServer,
  fetchSupportTicketsFromServer,
  formatShortDeviceId,
  getActiveVipEntries,
  getVipSyncEndpoint,
  grantOwner30DayProViaApi,
  normalizeVipCode,
  removeFriendVipEntry,
  resolveSupportTicketFromServer,
  saveVipCodesToServer,
  syncVipRegistryFromRemote,
} from '../utils/proSecurity';
import {
  DEFAULT_PAYMENT_CHECKOUT_URL,
  isDeviceBlocked,
  normalizeDeviceIdInput,
  saveRemoteConfigToServer,
} from '../utils/remoteConfig';

interface OwnerVipModalProps {
  isOpen: boolean;
  language: LanguageCode;
  isFreePreviewMode: boolean;
  remoteConfig: RemoteAppConfig;
  onUpdateRemoteConfig: (next: RemoteAppConfig) => void;
  onToggleFreePreviewMode: () => void;
  onClose: () => void;
}

export function OwnerVipModal({
  isOpen,
  language,
  isFreePreviewMode,
  remoteConfig,
  onUpdateRemoteConfig,
  onToggleFreePreviewMode,
  onClose,
}: OwnerVipModalProps) {
  const [entries, setEntries] = useState<VipFriendEntry[]>(() => getActiveVipEntries());
  const [friendName, setFriendName] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastAddedEntry, setLastAddedEntry] = useState<VipFriendEntry | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [draftBanner, setDraftBanner] = useState(remoteConfig.announcementBanner);
  const [draftFreeLimit, setDraftFreeLimit] = useState(String(remoteConfig.freeCoachDailyLimit));
  const [draftProLimit, setDraftProLimit] = useState(String(remoteConfig.proCoachDailyLimit));
  const [draftFreeAdsEnabled, setDraftFreeAdsEnabled] = useState(remoteConfig.freeAdsEnabled);
  const [draftPaymentUrl, setDraftPaymentUrl] = useState(
    remoteConfig.paymentCheckoutUrl || DEFAULT_PAYMENT_CHECKOUT_URL,
  );
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [blockDeviceInput, setBlockDeviceInput] = useState('');
  const [isUpdatingBlockList, setIsUpdatingBlockList] = useState(false);
  const [blockFeedback, setBlockFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const [ticketActionId, setTicketActionId] = useState<string | null>(null);
  const [copiedTicketCode, setCopiedTicketCode] = useState<string | null>(null);
  const [cloudToast, setCloudToast] = useState<string | null>(null);
  const [grantContact, setGrantContact] = useState('');
  const [isGrantingPro, setIsGrantingPro] = useState(false);
  const [grantFeedback, setGrantFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setEntries(getActiveVipEntries());
    setFormError(null);
    setCopiedId(null);
    setDraftBanner(remoteConfig.announcementBanner);
    setDraftFreeLimit(String(remoteConfig.freeCoachDailyLimit));
    setDraftProLimit(String(remoteConfig.proCoachDailyLimit));
    setDraftFreeAdsEnabled(remoteConfig.freeAdsEnabled);
    setDraftPaymentUrl(remoteConfig.paymentCheckoutUrl || DEFAULT_PAYMENT_CHECKOUT_URL);
    setSettingsFeedback(null);
    setBlockDeviceInput('');
    setBlockFeedback(null);
    setCloudToast(null);
    setGrantContact('');
    setGrantFeedback(null);
    setIsLoadingTickets(true);
    void fetchOwnerVipListFromServer().then((serverEntries) => {
      if (active && serverEntries) {
        setEntries(serverEntries);
      }
    });
    void fetchSupportTicketsFromServer().then((serverTickets) => {
      if (active) {
        setIsLoadingTickets(false);
        if (serverTickets) {
          setTickets(serverTickets);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, remoteConfig]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const syncEndpoint = getVipSyncEndpoint();

  const handleAutoCode = () => {
    const cleanBase = friendName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8);
    const prefix = cleanBase.length >= 2 ? cleanBase : 'VIP';
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    setCustomCode(`${prefix}${suffix}`);
    setFormError(null);
  };

  const showCloudSavedToast = (message: string) => {
    setCloudToast(message);
    window.setTimeout(() => {
      setCloudToast((prev) => (prev === message ? null : prev));
    }, 3600);
  };

  const handleAddFriendVip = async (e: FormEvent) => {
    e.preventDefault();
    const res = addFriendVipEntry(friendName, customCode);
    if (!res.ok) {
      setFormError(pack.ui.ownerCodeDuplicateError);
      return;
    }
    setEntries(res.entries);
    setLastAddedEntry(res.entry);
    setFriendName('');
    setCustomCode('');
    setFormError(null);
    const cloudRes = await saveVipCodesToServer(res.entries);
    if (cloudRes.ok) {
      if (cloudRes.entries) {
        setEntries(cloudRes.entries);
      }
      showCloudSavedToast(pack.ui.ownerSettingsSavedMsg);
    }
  };

  const handleGrant30DayPro = async (e: FormEvent) => {
    e.preventDefault();
    if (isGrantingPro) return;
    setIsGrantingPro(true);
    setGrantFeedback(null);
    const result = await grantOwner30DayProViaApi(grantContact);
    setIsGrantingPro(false);
    if (!result.ok) {
      setGrantFeedback({
        kind: 'error',
        text: result.error || pack.ui.ownerGrantProError,
      });
      return;
    }
    setGrantContact('');
    const successText = pack.ui.ownerGrantProSuccess
      .replace('{contact}', result.pass.contactDisplay)
      .replace('{date}', result.pass.expiresAt.slice(0, 10));
    setGrantFeedback({
      kind: 'ok',
      text: successText,
    });
    showCloudSavedToast(pack.ui.ownerSettingsSavedMsg);
  };

  const handleRemoveEntry = (entry: VipFriendEntry) => {
    const updated = removeFriendVipEntry(entry.id);
    setEntries(updated);
    if (lastAddedEntry?.id === entry.id) {
      setLastAddedEntry(null);
    }
  };

  const handleCopyInvite = async (entry: VipFriendEntry) => {
    const text = buildWhatsappInviteText(entry.friendName, entry.code);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 2200);
    } catch {
      setCopiedId(entry.id);
    }
  };

  const handleManualSync = async () => {
    if (!syncEndpoint || isSyncing) return;
    setIsSyncing(true);
    const res = await syncVipRegistryFromRemote();
    if (res.entries) {
      setEntries(res.entries);
    }
    setIsSyncing(false);
  };

  const handleSaveRemoteSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (isSavingSettings) return;
    setIsSavingSettings(true);
    setSettingsFeedback(null);

    const parsedFree = Number(draftFreeLimit);
    const parsedPro = Number(draftProLimit);
    const payload: RemoteAppConfig = {
      announcementBanner: draftBanner.trim().slice(0, 220),
      freeCoachDailyLimit: Number.isFinite(parsedFree)
        ? Math.min(100, Math.max(1, Math.round(parsedFree)))
        : remoteConfig.freeCoachDailyLimit,
      proCoachDailyLimit: Number.isFinite(parsedPro)
        ? Math.min(500, Math.max(1, Math.round(parsedPro)))
        : remoteConfig.proCoachDailyLimit,
      freeAdsEnabled: draftFreeAdsEnabled,
      paymentCheckoutUrl: draftPaymentUrl.trim() || DEFAULT_PAYMENT_CHECKOUT_URL,
      blockedDevices: remoteConfig.blockedDevices ?? [],
    };

    const [result, vipCloudRes] = await Promise.all([
      saveRemoteConfigToServer(payload),
      saveVipCodesToServer(entries),
    ]);
    setIsSavingSettings(false);

    if (!result.ok) {
      setSettingsFeedback({
        kind: 'error',
        text: pack.ui.ownerInvalidPaymentUrlError,
      });
      return;
    }

    if (vipCloudRes.ok && vipCloudRes.entries) {
      setEntries(vipCloudRes.entries);
    }

    onUpdateRemoteConfig(result.config);
    setDraftBanner(result.config.announcementBanner);
    setDraftFreeLimit(String(result.config.freeCoachDailyLimit));
    setDraftProLimit(String(result.config.proCoachDailyLimit));
    setDraftFreeAdsEnabled(result.config.freeAdsEnabled);
    setDraftPaymentUrl(result.config.paymentCheckoutUrl);
    const savedMsg =
      result.mode === 'local' && !vipCloudRes.ok
        ? pack.ui.ownerSettingsLocalSavedMsg
        : pack.ui.ownerSettingsSavedMsg;
    setSettingsFeedback({
      kind: 'ok',
      text: savedMsg,
    });
    if (savedMsg === pack.ui.ownerSettingsSavedMsg) {
      showCloudSavedToast(pack.ui.ownerSettingsSavedMsg);
    }
  };

  const handleBlockDeviceId = async (rawId: string) => {
    if (isUpdatingBlockList) return;
    const normalized = normalizeDeviceIdInput(rawId);
    if (!normalized) {
      setBlockFeedback({
        kind: 'error',
        text: pack.ui.ownerBlockDeviceInvalidError,
      });
      return;
    }

    const currentBlocked = remoteConfig.blockedDevices ?? [];
    const nextBlocked = currentBlocked.includes(normalized)
      ? currentBlocked
      : [normalized, ...currentBlocked];

    setIsUpdatingBlockList(true);
    setBlockFeedback(null);
    const result = await saveRemoteConfigToServer({
      ...remoteConfig,
      blockedDevices: nextBlocked,
    });
    setIsUpdatingBlockList(false);

    if (result.ok) {
      onUpdateRemoteConfig(result.config);
      setBlockDeviceInput('');
      setBlockFeedback({
        kind: 'ok',
        text: pack.ui.ownerDeviceBlockedSuccess,
      });
    }
  };

  const handleUnblockDeviceId = async (targetId: string) => {
    if (isUpdatingBlockList) return;
    const normalizedTarget = targetId.trim().toLowerCase();
    const currentBlocked = remoteConfig.blockedDevices ?? [];
    const nextBlocked = currentBlocked.filter((item) => {
      const clean = item.trim().toLowerCase();
      return clean !== normalizedTarget && !normalizedTarget.startsWith(clean);
    });

    setIsUpdatingBlockList(true);
    setBlockFeedback(null);
    const result = await saveRemoteConfigToServer({
      ...remoteConfig,
      blockedDevices: nextBlocked,
    });
    setIsUpdatingBlockList(false);

    if (result.ok) {
      onUpdateRemoteConfig(result.config);
      setBlockFeedback({
        kind: 'ok',
        text: pack.ui.ownerDeviceUnblockedSuccess,
      });
    }
  };

  const handleApproveTicket = async (ticket: SupportTicketRecord) => {
    if (ticketActionId) return;
    setTicketActionId(ticket.id);
    const res = await approveSupportTicketFromServer(ticket.id);
    setTicketActionId(null);
    if (res.ok) {
      if (res.tickets) {
        setTickets(res.tickets);
      } else if (res.ticket) {
        setTickets((prev) => prev.map((t) => (t.id === ticket.id ? res.ticket! : t)));
      }
      void fetchOwnerVipListFromServer().then((serverEntries) => {
        if (serverEntries) setEntries(serverEntries);
      });
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    if (ticketActionId) return;
    setTicketActionId(ticketId);
    const updated = await resolveSupportTicketFromServer(ticketId);
    setTicketActionId(null);
    if (updated) {
      setTickets(updated);
    }
  };

  const handleCopyTicketVip = async (ticket: SupportTicketRecord) => {
    if (!ticket.issuedVipCode) return;
    const text = buildWhatsappInviteText(ticket.contactDisplay || 'VIP Member', ticket.issuedVipCode);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedTicketCode(ticket.id);
      window.setTimeout(() => {
        setCopiedTicketCode((prev) => (prev === ticket.id ? null : prev));
      }, 2200);
    } catch {
      setCopiedTicketCode(ticket.id);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-vip-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl border border-amber-400/25 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-amber-300">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="owner-vip-modal-title"
                className="font-display text-xl font-bold text-[#F2F5F8] break-words"
              >
                {pack.ui.ownerPanelTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#9CA3AF]">
                {pack.ui.ownerPanelSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#CBD5E1] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Owner Quick Controls */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
            {pack.ui.ownerQuickControlsHeading}
          </p>

          <button
            type="button"
            onClick={onToggleFreePreviewMode}
            aria-pressed={isFreePreviewMode}
            className={`mt-2.5 flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors cursor-pointer ${
              isFreePreviewMode
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                : 'border-white/15 bg-[#131720] text-[#F2F5F8] hover:border-[#C6FF00]/50'
            }`}
          >
            <span>
              {isFreePreviewMode
                ? pack.ui.ownerBackToProLabel
                : pack.ui.ownerSwitchToFreeLabel}
            </span>
            {isFreePreviewMode ? (
              <ToggleRight className="h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            ) : (
              <ToggleLeft className="h-5 w-5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            )}
          </button>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#10141D] px-3 py-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <Cloud
                className={`h-3.5 w-3.5 shrink-0 ${
                  syncEndpoint ? 'text-[#C6FF00]' : 'text-[#64748B]'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-semibold text-[#CBD5E1]">{pack.ui.ownerCloudSyncLabel}</p>
                <p className="text-[#94A3B8] truncate">
                  {syncEndpoint
                    ? pack.ui.ownerCloudSyncConfigured
                    : pack.ui.ownerCloudSyncLocalOnly}
                </p>
              </div>
            </div>
            {syncEndpoint && (
              <button
                type="button"
                onClick={handleManualSync}
                disabled={isSyncing}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-2.5 font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{pack.ui.ownerSyncNowAction}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Remote App Settings */}
        <form
          onSubmit={handleSaveRemoteSettings}
          className="mt-4 rounded-2xl border border-[#22D3EE]/30 bg-[#090B0F] p-4 space-y-3"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
              {pack.ui.ownerLiveSettingsHeading}
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              {pack.ui.ownerLiveSettingsSubtitle}
            </p>
          </div>

          <div>
            <label
              htmlFor="owner-remote-banner"
              className="block text-[11px] font-semibold text-[#CBD5E1]"
            >
              {pack.ui.ownerBannerLabel}
            </label>
            <input
              id="owner-remote-banner"
              type="text"
              maxLength={220}
              value={draftBanner}
              onChange={(e) => {
                setDraftBanner(e.target.value);
                if (settingsFeedback) setSettingsFeedback(null);
              }}
              placeholder={pack.ui.ownerBannerPlaceholder}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label
                htmlFor="owner-free-coach-limit"
                className="block text-[11px] font-semibold text-[#CBD5E1]"
              >
                {pack.ui.ownerFreeLimitLabel}
              </label>
              <input
                id="owner-free-coach-limit"
                type="number"
                min={1}
                max={100}
                value={draftFreeLimit}
                onChange={(e) => {
                  setDraftFreeLimit(e.target.value);
                  if (settingsFeedback) setSettingsFeedback(null);
                }}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-bold text-[#F2F5F8] tabular-nums focus:border-[#22D3EE] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="owner-pro-coach-limit"
                className="block text-[11px] font-semibold text-[#CBD5E1]"
              >
                {pack.ui.ownerProLimitLabel}
              </label>
              <input
                id="owner-pro-coach-limit"
                type="number"
                min={1}
                max={500}
                value={draftProLimit}
                onChange={(e) => {
                  setDraftProLimit(e.target.value);
                  if (settingsFeedback) setSettingsFeedback(null);
                }}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-bold text-[#F2F5F8] tabular-nums focus:border-[#22D3EE] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-[#CBD5E1]">
              {pack.ui.ownerFreeAdsLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                setDraftFreeAdsEnabled((prev) => !prev);
                if (settingsFeedback) setSettingsFeedback(null);
              }}
              aria-pressed={draftFreeAdsEnabled}
              className={`mt-1 flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                draftFreeAdsEnabled
                  ? 'border-[#C6FF00]/40 bg-[#C6FF00]/10 text-[#C6FF00]'
                  : 'border-white/15 bg-[#131720] text-[#CBD5E1]'
              }`}
            >
              <span>
                {draftFreeAdsEnabled ? pack.ui.ownerFreeAdsOn : pack.ui.ownerFreeAdsOff}
              </span>
              {draftFreeAdsEnabled ? (
                <ToggleRight className="h-5 w-5 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              ) : (
                <ToggleLeft className="h-5 w-5 shrink-0 text-[#64748B]" aria-hidden="true" />
              )}
            </button>
          </div>

          <div>
            <label
              htmlFor="owner-payment-url"
              className="block text-[11px] font-semibold text-[#CBD5E1]"
            >
              {pack.ui.ownerPaymentUrlLabel}
            </label>
            <input
              id="owner-payment-url"
              type="url"
              maxLength={500}
              value={draftPaymentUrl}
              onChange={(e) => {
                setDraftPaymentUrl(e.target.value);
                if (settingsFeedback) setSettingsFeedback(null);
              }}
              placeholder={pack.ui.ownerPaymentUrlPlaceholder}
              spellCheck={false}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSavingSettings}
            className="flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#22D3EE] px-4 text-xs font-extrabold text-[#090B0F] hover:bg-[#4EE0F6] disabled:opacity-60 cursor-pointer"
          >
            {isSavingSettings
              ? pack.ui.ownerSavingSettingsAction
              : pack.ui.ownerSaveSettingsAction}
          </button>

          {settingsFeedback && (
            <p
              role={settingsFeedback.kind === 'error' ? 'alert' : 'status'}
              className={`text-xs font-semibold ${
                settingsFeedback.kind === 'error' ? 'text-red-400' : 'text-emerald-300'
              }`}
            >
              {settingsFeedback.text}
            </p>
          )}
        </form>

        {/* Block Device ID (backed by /api/config blockedDevices) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleBlockDeviceId(blockDeviceInput);
          }}
          className="mt-4 rounded-2xl border border-red-500/30 bg-[#090B0F] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="owner-block-device-input"
              className="text-xs font-bold uppercase tracking-wider text-red-300"
            >
              {pack.ui.ownerBlockDeviceHeading} ({remoteConfig.blockedDevices?.length ?? 0})
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="owner-block-device-input"
              type="text"
              value={blockDeviceInput}
              onChange={(e) => {
                setBlockDeviceInput(e.target.value);
                if (blockFeedback) setBlockFeedback(null);
              }}
              placeholder={pack.ui.ownerBlockDevicePlaceholder}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              className="min-h-[40px] flex-1 min-w-0 rounded-xl border border-white/15 bg-[#10141D] px-3 font-mono text-xs font-medium text-[#F2F5F8] placeholder:font-sans placeholder:text-[#64748B] focus:border-red-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isUpdatingBlockList}
              className="min-h-[40px] shrink-0 rounded-xl border border-red-500/45 bg-red-500/20 px-3.5 text-xs font-bold text-red-200 hover:bg-red-500/30 disabled:opacity-60 cursor-pointer"
            >
              {pack.ui.ownerBlockDeviceAction}
            </button>
          </div>

          {blockFeedback && (
            <p
              role={blockFeedback.kind === 'error' ? 'alert' : 'status'}
              className={`text-xs font-semibold ${
                blockFeedback.kind === 'error' ? 'text-red-400' : 'text-emerald-300'
              }`}
            >
              {blockFeedback.text}
            </p>
          )}

          {(remoteConfig.blockedDevices?.length ?? 0) === 0 ? (
            <p className="text-[11px] text-[#64748B]">{pack.ui.ownerBlockedDevicesEmpty}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {remoteConfig.blockedDevices.map((blockedId) => (
                <div
                  key={blockedId}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-xs"
                >
                  <code className="font-mono font-bold text-red-200">
                    {formatShortDeviceId(blockedId)}
                  </code>
                  <button
                    type="button"
                    disabled={isUpdatingBlockList}
                    onClick={() => void handleUnblockDeviceId(blockedId)}
                    className="rounded-lg border border-white/15 bg-[#171C26] px-2 py-0.5 text-[10px] font-bold text-[#CBD5E1] hover:border-[#C6FF00]/50 hover:text-[#C6FF00] disabled:opacity-60 cursor-pointer"
                  >
                    {pack.ui.ownerUnblockDeviceAction}
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Direct Grant 30-Day Pro to Customer Phone/Email */}
        <form
          onSubmit={handleGrant30DayPro}
          className="mt-4 rounded-2xl border border-emerald-400/35 bg-[#090B0F] p-4 space-y-2.5"
        >
          <div>
            <label
              htmlFor="owner-grant-pro-input"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300"
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pack.ui.ownerGrantProHeading}</span>
            </label>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              {pack.ui.ownerGrantProSubtitle}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              id="owner-grant-pro-input"
              type="text"
              inputMode="email"
              value={grantContact}
              onChange={(e) => {
                setGrantContact(e.target.value);
                if (grantFeedback) setGrantFeedback(null);
              }}
              placeholder={pack.ui.ownerGrantProPlaceholder}
              autoComplete="off"
              className="min-h-[42px] flex-1 min-w-0 rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isGrantingPro}
              className="min-h-[42px] shrink-0 rounded-xl bg-emerald-400 px-4 text-xs font-extrabold text-[#090B0F] hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
            >
              {isGrantingPro ? pack.ui.ownerGrantProLoading : pack.ui.ownerGrantProAction}
            </button>
          </div>
          {grantFeedback && (
            <p
              role={grantFeedback.kind === 'error' ? 'alert' : 'status'}
              className={`text-xs font-semibold ${
                grantFeedback.kind === 'error' ? 'text-red-400' : 'text-emerald-300'
              }`}
            >
              {grantFeedback.text}
            </p>
          )}
        </form>

        {/* Add / Generate New Friend VIP */}
        <form
          onSubmit={handleAddFriendVip}
          className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-4"
        >
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pack.ui.ownerAddVipHeading}</span>
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={friendName}
              onChange={(e) => {
                setFriendName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder={pack.ui.ownerFriendNamePlaceholder}
              className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#C6FF00] focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customCode}
                onChange={(e) => {
                  setCustomCode(normalizeVipCode(e.target.value));
                  if (formError) setFormError(null);
                }}
                placeholder={pack.ui.ownerCustomCodePlaceholder}
                autoCapitalize="characters"
                spellCheck={false}
                className="min-h-[42px] flex-1 min-w-0 rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-bold tracking-wide text-[#F2F5F8] placeholder:text-[#64748B] placeholder:font-normal focus:border-[#C6FF00] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAutoCode}
                className="min-h-[42px] shrink-0 rounded-xl border border-white/15 bg-[#171C26] px-2.5 text-[11px] font-bold text-[#CBD5E1] hover:text-[#C6FF00] cursor-pointer"
              >
                {pack.ui.ownerGenerateCodeHint}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 text-xs font-extrabold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{pack.ui.ownerAddButton}</span>
          </button>

          {formError && (
            <p className="mt-2 text-xs font-medium text-red-400" role="alert">
              {formError}
            </p>
          )}

          {lastAddedEntry && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/10 px-3 py-2 text-xs">
              <span className="font-semibold text-[#F2F5F8]">
                {lastAddedEntry.friendName} ·{' '}
                <code className="font-mono font-bold text-[#C6FF00]">{lastAddedEntry.code}</code>
              </span>
              <button
                type="button"
                onClick={() => void handleCopyInvite(lastAddedEntry)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#C6FF00] px-3 text-[11px] font-bold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
              >
                {copiedId === lastAddedEntry.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pack.ui.ownerCopiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pack.ui.ownerCopyWhatsappLink}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        {/* Active VIP Users & Codes List */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#CBD5E1]">
              <Users className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
              <span>
                {pack.ui.ownerActiveListHeading} ({entries.length})
              </span>
            </h3>
          </div>

          {entries.length === 0 ? (
            <p className="mt-2.5 rounded-2xl border border-white/10 bg-[#090B0F] p-4 text-xs text-[#94A3B8]">
              {pack.ui.ownerEmptyList}
            </p>
          ) : (
            <div className="mt-2.5 space-y-2">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#090B0F] p-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#F2F5F8] truncate">
                        {entry.friendName}
                      </span>
                      <span className="rounded-md border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        {pack.ui.ownerStatusActive}
                      </span>
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                          entry.lockedDeviceId
                            ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                            : 'border-white/15 bg-white/5 text-[#94A3B8]'
                        }`}
                      >
                        {entry.lockedDeviceId
                          ? `${pack.ui.vipDeviceBoundBadge} · ${formatShortDeviceId(entry.lockedDeviceId)}`
                          : pack.ui.vipDeviceUnclaimedBadge}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[#C6FF00]">
                      {entry.code}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {entry.lockedDeviceId && (
                      <button
                        type="button"
                        disabled={isUpdatingBlockList}
                        onClick={() => {
                          const targetDevice = entry.lockedDeviceId ?? '';
                          if (isDeviceBlocked(targetDevice, remoteConfig.blockedDevices)) {
                            void handleUnblockDeviceId(targetDevice);
                          } else {
                            void handleBlockDeviceId(formatShortDeviceId(targetDevice));
                          }
                        }}
                        className={`inline-flex min-h-[36px] items-center rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer ${
                          isDeviceBlocked(entry.lockedDeviceId, remoteConfig.blockedDevices)
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                            : 'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        }`}
                      >
                        {isDeviceBlocked(entry.lockedDeviceId, remoteConfig.blockedDevices)
                          ? pack.ui.ownerUnblockDeviceAction
                          : `🚫 ${pack.ui.ownerBlockDeviceAction}`}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCopyInvite(entry)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-[#171C26] px-2.5 text-[11px] font-semibold text-[#CBD5E1] hover:border-[#C6FF00]/50 hover:text-[#C6FF00] cursor-pointer"
                    >
                      {copiedId === entry.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                          <span className="text-[#C6FF00]">{pack.ui.ownerCopiedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{pack.ui.ownerCopyWhatsappLink}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveEntry(entry)}
                      className="inline-flex min-h-[36px] items-center rounded-xl border border-red-500/35 bg-red-500/15 px-2.5 text-[11px] font-bold text-red-300 hover:bg-red-500/25 cursor-pointer"
                    >
                      {pack.ui.ownerRemoveAction}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support & Payment Verification Tickets */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
              <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pack.ui.ownerTicketsHeading} ({tickets.length})
              </span>
            </h3>
            <button
              type="button"
              disabled={isLoadingTickets}
              onClick={() => {
                setIsLoadingTickets(true);
                void fetchSupportTicketsFromServer().then((list) => {
                  setIsLoadingTickets(false);
                  if (list) setTickets(list);
                });
              }}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-white/15 bg-[#171C26] px-2.5 text-[11px] font-semibold text-[#CBD5E1] hover:text-[#22D3EE] cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${isLoadingTickets ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{pack.ui.ownerSyncNowAction}</span>
            </button>
          </div>

          {tickets.length === 0 ? (
            <p className="mt-2.5 rounded-2xl border border-white/10 bg-[#090B0F] p-4 text-xs text-[#94A3B8]">
              {pack.ui.ownerTicketsEmpty}
            </p>
          ) : (
            <div className="mt-2.5 space-y-2.5">
              {tickets.map((ticket) => {
                const isApproved = ticket.status === 'approved';
                const isBusy = ticketActionId === ticket.id;
                return (
                  <div
                    key={ticket.id}
                    className="rounded-2xl border border-white/10 bg-[#090B0F] p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="text-xs font-bold text-[#F2F5F8]">
                          {ticket.contactDisplay ||
                            formatShortDeviceId(ticket.deviceId) ||
                            ticket.id}
                        </span>
                        <span className="rounded-md border border-white/15 bg-[#171C26] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#CBD5E1]">
                          {ticket.category}
                        </span>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                            isApproved
                              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                              : ticket.status === 'resolved'
                                ? 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300'
                                : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {isApproved
                            ? pack.ui.ownerTicketApprovedBadge
                            : ticket.status === 'resolved'
                              ? 'Resolved'
                              : pack.ui.ownerTicketPendingBadge}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#64748B]">
                        {ticket.createdAt.slice(0, 10)}
                      </span>
                    </div>

                    {ticket.message && (
                      <p className="text-xs text-[#CBD5E1]">{ticket.message}</p>
                    )}

                    {(ticket.utrOrTransactionId ||
                      ticket.paymentAmount ||
                      ticket.paymentDate ||
                      ticket.hasScreenshot) && (
                      <div className="flex flex-wrap gap-2 rounded-xl border border-[#22D3EE]/25 bg-[#10141D] px-2.5 py-2 text-[11px] text-[#CBD5E1]">
                        {ticket.utrOrTransactionId && (
                          <span>
                            <strong className="text-[#22D3EE]">UTR:</strong>{' '}
                            {ticket.utrOrTransactionId}
                          </span>
                        )}
                        {ticket.paymentAmount && (
                          <span>
                            <strong className="text-[#C6FF00]">Amt:</strong> {ticket.paymentAmount}
                          </span>
                        )}
                        {ticket.paymentDate && (
                          <span>
                            <strong className="text-[#94A3B8]">Date:</strong> {ticket.paymentDate}
                          </span>
                        )}
                        {ticket.hasScreenshot && (
                          <span className="text-[#94A3B8]">📷 Receipt attached</span>
                        )}
                      </div>
                    )}

                    {ticket.aiSummary && (
                      <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                        AI: {ticket.aiSummary}
                      </p>
                    )}

                    {ticket.issuedVipCode && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/10 px-3 py-1.5 text-xs">
                        <span className="font-mono font-bold text-[#C6FF00]">
                          VIP: {ticket.issuedVipCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyTicketVip(ticket)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-[#C6FF00] px-2.5 text-[11px] font-bold text-[#090B0F] cursor-pointer"
                        >
                          {copiedTicketCode === ticket.id ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>{pack.ui.ownerCopiedLabel}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>{pack.ui.ownerCopyWhatsappLink}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {!isApproved && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleApproveTicket(ticket)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3 text-[11px] font-extrabold text-[#090B0F] hover:bg-[#D5FF3D] disabled:opacity-60 cursor-pointer"
                        >
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{pack.ui.ownerApproveIssueVipAction}</span>
                        </button>
                        {ticket.status !== 'resolved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleResolveTicket(ticket.id)}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-white/15 bg-[#171C26] px-3 text-[11px] font-semibold text-[#CBD5E1] hover:text-[#F2F5F8] disabled:opacity-60 cursor-pointer"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {cloudToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 left-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-emerald-400/50 bg-emerald-950/95 px-4 py-2.5 text-center text-xs font-bold text-emerald-300 shadow-2xl backdrop-blur-md"
        >
          {cloudToast}
        </div>
      )}
    </div>
  );
}
