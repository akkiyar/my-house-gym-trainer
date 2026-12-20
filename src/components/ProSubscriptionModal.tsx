import { useEffect, useState, type FormEvent, type MouseEvent } from 'react';
import { Check, Copy, Crown, KeyRound, Mail, RefreshCw, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import {
  BillingCycle,
  CurrencyCode,
  LanguageCode,
  PaidPlanTier,
  SubscriptionModalContext,
  SubscriptionTier,
} from '../types/workout';
import {
  getDefaultCurrencyForLanguage,
  getProPricing,
} from '../utils/payment';
import {
  activateFriendVipViaApi,
  formatShortDeviceId,
  getOrCreateDeviceId,
  isOwnerMasterCode,
  normalizeContactInput,
  normalizeVipCode,
  restoreProPassViaApi,
  unlinkCurrentDeviceFromVipApi,
} from '../utils/proSecurity';
import { loadRegisteredContact, saveRegisteredContact } from '../utils/storage';
import {
  DEFAULT_PAYMENT_CHECKOUT_URL,
  getSafeCheckoutUrl,
  isDeviceBlocked,
  loadRemoteConfig,
} from '../utils/remoteConfig';

interface ProSubscriptionModalProps {
  isOpen: boolean;
  language: LanguageCode;
  isPro: boolean;
  isOwner?: boolean;
  activeTier: SubscriptionTier;
  activeBillingCycle: BillingCycle;
  autoDebit: boolean;
  registeredContact?: string | null;
  activatedVipCode?: string | null;
  expiresAt?: string | null;
  modalContext: SubscriptionModalContext;
  paymentCheckoutUrl?: string;
  onUnlockPro: (
    unlocked: boolean,
    billingCycle?: BillingCycle,
    autoDebit?: boolean,
    tier?: PaidPlanTier,
    vipCode?: string | null,
    registeredContact?: string | null,
    expiresAt?: string | null,
  ) => void;
  onUpdateBillingCycle: (cycle: BillingCycle) => void;
  onUpdateTier: (tier: PaidPlanTier) => void;
  onToggleAutoDebit: (enabled: boolean) => void;
  onVipCodeActivated?: (code: string) => void;
  onOwnerMasterActivated?: () => void;
  onOpenOwnerPanel?: () => void;
  onClose: () => void;
}

function getDefaultTierForModal(
  isPro: boolean,
  activeTier: SubscriptionTier,
  modalContext: SubscriptionModalContext,
): PaidPlanTier {
  if (modalContext === 'yoga') {
    if (isPro && activeTier === 'vip_bundle') return 'vip_bundle';
    return 'yoga_premium';
  }
  if (modalContext === 'womens' || modalContext === 'express') {
    if (isPro && activeTier !== 'free') return activeTier;
    return 'vip_bundle';
  }
  if (isPro && activeTier !== 'free') {
    return activeTier;
  }
  return 'gym_pro';
}

export function ProSubscriptionModal({
  isOpen,
  language,
  isPro,
  isOwner = false,
  activeTier,
  activeBillingCycle,
  autoDebit,
  registeredContact = null,
  activatedVipCode = null,
  expiresAt = null,
  modalContext,
  paymentCheckoutUrl = DEFAULT_PAYMENT_CHECKOUT_URL,
  onUnlockPro,
  onUpdateBillingCycle,
  onUpdateTier,
  onToggleAutoDebit,
  onVipCodeActivated,
  onOwnerMasterActivated,
  onOpenOwnerPanel,
  onClose,
}: ProSubscriptionModalProps) {
  const [selectedTier, setSelectedTier] = useState<PaidPlanTier>(() =>
    getDefaultTierForModal(isPro, activeTier, modalContext),
  );
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>(activeBillingCycle);
  const [currencyOverride, setCurrencyOverride] = useState<CurrencyCode>(() =>
    getDefaultCurrencyForLanguage(language),
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const [proContact, setProContact] = useState<string>(
    () => registeredContact || loadRegisteredContact() || '',
  );
  const [proContactError, setProContactError] = useState<string | null>(null);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [restoreContact, setRestoreContact] = useState<string>(
    () => registeredContact || loadRegisteredContact() || '',
  );
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [vipCode, setVipCode] = useState('');
  const [vipContact, setVipContact] = useState<string>(
    () => registeredContact || loadRegisteredContact() || '',
  );
  const [vipContactError, setVipContactError] = useState<string | null>(null);
  const [vipError, setVipError] = useState<string | null>(null);
  const [isActivatingVip, setIsActivatingVip] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [copiedDeviceId, setCopiedDeviceId] = useState(false);

  const shortDeviceId = formatShortDeviceId(getOrCreateDeviceId());

  useEffect(() => {
    setCurrencyOverride(getDefaultCurrencyForLanguage(language));
  }, [language]);

  useEffect(() => {
    if (isOpen) {
      setSelectedCycle(activeBillingCycle);
      setSelectedTier(getDefaultTierForModal(isPro, activeTier, modalContext));
      const saved = registeredContact || loadRegisteredContact() || '';
      if (saved) {
        setProContact(saved);
        setRestoreContact(saved);
        setVipContact(saved);
      }
    }
  }, [activeBillingCycle, isPro, activeTier, modalContext, registeredContact, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setStatusMessage((prev) => (prev !== null ? null : prev));
      setCheckoutNotice(null);
      setProContactError(null);
      setIsRestoreOpen(false);
      setIsRestoring(false);
      setRestoreFeedback(null);
      setVipCode('');
      setVipContactError(null);
      setVipError(null);
      setIsActivatingVip(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const safeCheckoutUrl =
    getSafeCheckoutUrl(paymentCheckoutUrl) ?? getSafeCheckoutUrl(DEFAULT_PAYMENT_CHECKOUT_URL);
  const monthlyPricing = getProPricing(language, 'monthly', currencyOverride, selectedTier);
  const yearlyPricing = getProPricing(language, 'yearly', currencyOverride, selectedTier);
  const activePricing = selectedCycle === 'yearly' ? yearlyPricing : monthlyPricing;

  const hasAnyActivePaid = isPro && activeTier !== 'free';
  const isSelectedTierAlreadyOwned =
    hasAnyActivePaid && (activeTier === selectedTier || activeTier === 'vip_bundle');

  const tierTitleMap: Record<PaidPlanTier, string> = {
    gym_pro: pack.ui.tierGymProTitle,
    yoga_premium: pack.ui.tierYogaPremiumTitle,
    vip_bundle: pack.ui.tierVipBundleTitle,
  };

  const tierDescMap: Record<PaidPlanTier, string> = {
    gym_pro: pack.ui.tierGymProDesc,
    yoga_premium: pack.ui.tierYogaPremiumDesc,
    vip_bundle: pack.ui.tierVipBundleDesc,
  };

  const visibleTiers: PaidPlanTier[] =
    hasAnyActivePaid || modalContext === 'womens' || modalContext === 'express'
      ? ['gym_pro', 'yoga_premium', 'vip_bundle']
      : modalContext === 'yoga'
        ? ['yoga_premium', 'vip_bundle']
        : ['gym_pro', 'vip_bundle'];

  const featureBullets =
    selectedTier === 'yoga_premium'
      ? [pack.ui.yogaFeature1, pack.ui.yogaFeature2, pack.ui.yogaFeature3]
      : selectedTier === 'vip_bundle'
        ? [
            pack.ui.vipFeature1,
            pack.ui.vipFeature2,
            pack.ui.womensVipBundleHighlight,
            pack.ui.expressVipBundleHighlight,
            pack.ui.vipFeature3,
          ]
        : [pack.ui.proFeature1, pack.ui.proFeature2, pack.ui.proFeature3];

  const handleSelectTier = (tier: PaidPlanTier) => {
    setSelectedTier(tier);
    setStatusMessage(null);
  };

  const handleSelectPlanCard = (cycle: BillingCycle) => {
    setSelectedCycle(cycle);
    if (isSelectedTierAlreadyOwned) {
      onUpdateBillingCycle(cycle);
      const planLabel = cycle === 'yearly' ? pack.ui.proYearlyLabel : pack.ui.proMonthlyLabel;
      setStatusMessage(
        pack.ui.mySubPlanSwitchedMsg.replace('{plan}', `${tierTitleMap[selectedTier]} (${planLabel})`),
      );
    }
  };

  const handleSwitchAutoDebit = () => {
    const next = !autoDebit;
    onToggleAutoDebit(next);
    if (hasAnyActivePaid) {
      setStatusMessage(
        next ? pack.ui.mySubAutoDebitUpdatedOn : pack.ui.mySubAutoDebitUpdatedOff,
      );
    }
  };

  const handleSubscribeWithoutLink = () => {
    setStatusMessage(null);
    setCheckoutNotice(pack.ui.paymentLinkUnavailableMsg);
  };

  const handleExternalCheckoutClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const trimmed = proContact.trim();
    if (trimmed) {
      const parsedContact = normalizeContactInput(trimmed);
      if (!parsedContact) {
        e.preventDefault();
        setProContactError(pack.ui.proContactRequiredError);
        return;
      }
      saveRegisteredContact(parsedContact.normalized);
    }
    setProContactError(null);
    setCheckoutNotice(null);
    setStatusMessage(pack.ui.paymentLinkOpenedNotice);
  };

  const handleCancelSubscription = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    await unlinkCurrentDeviceFromVipApi(activatedVipCode, registeredContact);
    setProContact('');
    setRestoreContact('');
    setVipCode('');
    setStatusMessage(null);
    setCheckoutNotice(null);
    setIsCancelling(false);
    onUnlockPro(false);
  };

  const handleCopyDeviceId = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shortDeviceId);
      }
      setCopiedDeviceId(true);
      window.setTimeout(() => setCopiedDeviceId(false), 2000);
    } catch {
      setCopiedDeviceId(true);
    }
  };

  const handleRestoreProSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isRestoring) return;
    const parsed = normalizeContactInput(restoreContact);
    if (!parsed) {
      setRestoreFeedback({
        kind: 'error',
        text: pack.ui.proContactRequiredError,
      });
      return;
    }
    if (isDeviceBlocked(getOrCreateDeviceId(), loadRemoteConfig().blockedDevices)) {
      setRestoreFeedback({
        kind: 'error',
        text: pack.ui.accountRestrictedNotice,
      });
      return;
    }

    setIsRestoring(true);
    setRestoreFeedback(null);
    const res = await restoreProPassViaApi(parsed.normalized);
    setIsRestoring(false);

    if (res.restored) {
      onUnlockPro(
        true,
        res.pass.billingCycle,
        autoDebit,
        res.pass.tier,
        res.pass.vipCode ?? null,
        res.pass.contactDisplay,
        res.pass.expiresAt,
      );
      setProContact(res.pass.contactDisplay);
      setRestoreFeedback({
        kind: 'ok',
        text: pack.ui.restoreProSuccessTemplate.replace('{contact}', res.pass.contactDisplay),
      });
      return;
    }

    const reasonText =
      res.reason === 'EXPIRED'
        ? pack.ui.restoreProExpired
        : res.reason === 'NETWORK_ERROR'
          ? pack.ui.restoreProError
          : pack.ui.restoreProNotFound;

    setRestoreFeedback({
      kind: 'error',
      text: reasonText,
    });
  };

  const handleActivateVipCode = async (e: FormEvent) => {
    e.preventDefault();
    if (isActivatingVip) return;
    const normalized = normalizeVipCode(vipCode);
    if (isOwnerMasterCode(normalized)) {
      setVipCode('');
      setVipError(null);
      setVipContactError(null);
      setProContactError(null);
      onOwnerMasterActivated?.();
      onClose();
      return;
    }

    if (isDeviceBlocked(getOrCreateDeviceId(), loadRemoteConfig().blockedDevices)) {
      setVipError(pack.ui.accountRestrictedNotice);
      return;
    }

    const parsedContact = normalizeContactInput(vipContact);
    if (!parsedContact) {
      setVipContactError(pack.ui.vipCodeContactRequiredMsg);
      setVipError(pack.ui.vipCodeContactRequiredMsg);
      return;
    }

    setIsActivatingVip(true);
    setVipError(null);
    setVipContactError(null);
    setProContactError(null);
    const result = await activateFriendVipViaApi(normalized, parsedContact.normalized);
    setIsActivatingVip(false);

    if (result.allowed) {
      setVipCode('');
      setVipError(null);
      setVipContactError(null);
      setProContactError(null);
      setProContact(parsedContact.normalized);
      setRestoreContact(parsedContact.normalized);
      onUnlockPro(
        true,
        result.billingCycle,
        autoDebit,
        'vip_bundle',
        result.code,
        parsedContact.normalized,
        result.expiresAt,
      );
      onVipCodeActivated?.(result.code);
      onClose();
      return;
    }

    setVipError(
      result.reason === 'CONTACT_REQUIRED'
        ? pack.ui.vipCodeContactRequiredMsg
        : result.reason === 'EXPIRED'
          ? pack.ui.restoreProExpired
          : result.reason === 'DEVICE_LOCKED'
            ? pack.ui.vipCodeDeviceLockedMsg
            : result.reason === 'NETWORK_ERROR'
              ? pack.ui.vipCodeVerifyNetworkError
              : pack.ui.vipCodeInvalidMsg,
    );
  };

  const modalTitle = hasAnyActivePaid
    ? pack.ui.mySubModalTitle
    : modalContext === 'yoga'
      ? pack.ui.tierYogaPremiumTitle
      : modalContext === 'womens'
        ? pack.ui.womensModalTitle
        : modalContext === 'express'
          ? pack.ui.expressModalTitle
          : pack.ui.proModalTitle;

  const modalSubtitle = hasAnyActivePaid
    ? pack.ui.mySubModalSubtitle
    : modalContext === 'yoga'
      ? pack.ui.yogaStageLockedDesc
      : modalContext === 'womens'
        ? pack.ui.womensModalSubtitle
        : modalContext === 'express'
          ? pack.ui.expressModalSubtitle
          : pack.ui.proModalSubtitle;

  const activeTierPricing =
    activeTier !== 'free'
      ? getProPricing(language, activeBillingCycle, currencyOverride, activeTier)
      : activePricing;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
    >
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-400">
              <Crown className="h-5 w-5 fill-amber-400/30" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="pro-modal-title"
                className="font-display text-xl sm:text-2xl font-bold leading-tight text-[#F2F5F8] break-words"
              >
                {modalTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#9CA3AF]">{modalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Plan Banner ("My Subscription" summary) */}
        {hasAnyActivePaid && (
          <div className="mt-4 rounded-2xl border border-[#C6FF00]/35 bg-[#090B0F] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#9CA3AF]">
                  {pack.ui.mySubActivePlanLabel}
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-[#F2F5F8]">
                  {tierTitleMap[activeTier]}
                  <span aria-hidden="true"> · </span>
                  <span className="text-xs font-semibold text-[#CBD5E1]">
                    {activeBillingCycle === 'yearly'
                      ? pack.ui.proYearlyLabel
                      : pack.ui.proMonthlyLabel}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#C6FF00] tabular-nums">
                    {activeTierPricing.amountDisplay}
                  </span>
                  <span className="text-xs font-normal text-[#9CA3AF]">
                    {' '}
                    {activeBillingCycle === 'yearly'
                      ? pack.ui.proYearlyPeriod
                      : pack.ui.proCurrencyPeriod}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 shrink-0">
                <ShieldCheck className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
                <span>{pack.ui.proActive}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-[#94A3B8]">
              {pack.ui.proAutoDebitTitle}:{' '}
              <span className={autoDebit ? 'font-bold text-[#C6FF00]' : 'font-bold text-amber-300'}>
                {autoDebit ? pack.ui.proAutoDebitOnStatus : pack.ui.proAutoDebitOffStatus}
              </span>
            </p>
            {(registeredContact || expiresAt) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-2 text-[11px] text-[#CBD5E1]">
                {registeredContact && (
                  <span>
                    <span className="text-[#94A3B8]">Cloud Backup:</span>{' '}
                    <span className="font-semibold text-[#22D3EE]">{registeredContact}</span>
                  </span>
                )}
                {expiresAt && (
                  <span>
                    <span className="text-[#94A3B8]">Valid Till:</span>{' '}
                    <span className="font-semibold text-emerald-300">
                      {expiresAt.slice(0, 10)}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Membership Tier Selector + Currency Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#CBD5E1]">
            {pack.ui.subChoosePlanTierLabel}
          </p>

          <div
            role="group"
            aria-label="Currency selector"
            className="inline-flex items-center rounded-xl border border-white/10 bg-[#090B0F] p-1"
          >
            <button
              type="button"
              onClick={() => setCurrencyOverride('INR')}
              aria-pressed={currencyOverride === 'INR'}
              className={`min-h-[32px] rounded-lg px-2.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                currencyOverride === 'INR'
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
              }`}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrencyOverride('USD')}
              aria-pressed={currencyOverride === 'USD'}
              className={`min-h-[32px] rounded-lg px-2.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                currencyOverride === 'USD'
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
              }`}
            >
              $ USD
            </button>
          </div>
        </div>

        {/* Plan Tiers Grid (Shows Yoga Times Premium + All-Access VIP Bundle or Gym Pro + VIP Bundle) */}
        <div
          className={`mt-2.5 grid grid-cols-1 gap-2.5 ${
            visibleTiers.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          {visibleTiers.map((tier) => {
            const isActiveTierCard = selectedTier === tier;
            const tierMo = getProPricing(language, 'monthly', currencyOverride, tier);
            const tierYr = getProPricing(language, 'yearly', currencyOverride, tier);
            const isVip = tier === 'vip_bundle';
            const isYoga = tier === 'yoga_premium';

            return (
              <button
                key={tier}
                type="button"
                onClick={() => handleSelectTier(tier)}
                aria-pressed={isActiveTierCard}
                className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  isActiveTierCard
                    ? isYoga
                      ? 'border-[#22D3EE] bg-[#10212D]'
                      : 'border-[#C6FF00] bg-[#161D2B]'
                    : 'border-white/10 bg-[#090B0F] hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-[#F2F5F8] break-words">
                      {tierTitleMap[tier]}
                    </span>
                    {isVip && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300 whitespace-nowrap shrink-0">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{pack.ui.tierVipBundleBadge}</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#94A3B8]">
                    {tierDescMap[tier]}
                  </p>
                  {isVip && (
                    <div className="mt-1.5 space-y-0.5 text-[11px] font-semibold leading-snug">
                      <p className="text-rose-300">✦ {pack.ui.womensVipBundleHighlight}</p>
                      <p className="text-amber-300">✦ {pack.ui.expressVipBundleHighlight}</p>
                    </div>
                  )}
                </div>

                <div className="mt-2.5 border-t border-white/10 pt-2 text-[11px] tabular-nums">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[#CBD5E1]">
                    <span>{pack.ui.proMonthlyLabel}:</span>
                    <span className="font-bold text-[#F2F5F8]">
                      {tierMo.amountDisplay} {pack.ui.proCurrencyPeriod}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-emerald-300">
                    <span>{pack.ui.proYearlyLabel}:</span>
                    <span className="font-bold">
                      {tierYr.amountDisplay} {pack.ui.proYearlyPeriod} · {pack.ui.subSave30Short}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Monthly vs Annual (30% Savings) Detailed Cards for Selected Tier */}
        <div
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label={isPro ? pack.ui.mySubSwitchPlanHeading : pack.ui.proModalTitle}
        >
          {/* Monthly Plan */}
          <button
            type="button"
            onClick={() => handleSelectPlanCard('monthly')}
            aria-pressed={selectedCycle === 'monthly'}
            className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              selectedCycle === 'monthly'
                ? 'border-[#C6FF00] bg-[#161D2B]'
                : 'border-white/10 bg-[#090B0F] hover:border-white/25'
            }`}
          >
            <div>
              <span className="text-xs font-semibold text-[#CBD5E1]">
                {tierTitleMap[selectedTier]} · {pack.ui.proMonthlyLabel}
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-extrabold text-[#F2F5F8] tabular-nums">
                  {monthlyPricing.amountDisplay}
                </span>
                <span className="text-xs text-[#9CA3AF]">{pack.ui.proCurrencyPeriod}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#94A3B8]">{pack.ui.proBilledMonthly}</p>
          </button>

          {/* Annual Plan (Highlighted with BEST VALUE • SAVE 30%) */}
          <button
            type="button"
            onClick={() => handleSelectPlanCard('yearly')}
            aria-pressed={selectedCycle === 'yearly'}
            className={`flex flex-col justify-between overflow-hidden rounded-2xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              selectedCycle === 'yearly'
                ? 'border-[#C6FF00] bg-[#161D2B]'
                : 'border-[#C6FF00]/40 bg-[#090B0F] hover:border-[#C6FF00]'
            }`}
          >
            <div className="w-full bg-[#C6FF00] px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-[#090B0F]">
              {pack.ui.proYearlySaveBadge}
            </div>
            <div className="flex flex-1 flex-col justify-between p-4 pt-3">
              <div>
                <span className="text-xs font-semibold text-[#F2F5F8]">
                  {tierTitleMap[selectedTier]} · {pack.ui.proYearlyLabel}
                </span>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-display text-2xl font-extrabold text-[#C6FF00] tabular-nums">
                    {yearlyPricing.amountDisplay}
                  </span>
                  <span className="text-xs text-[#9CA3AF]">{pack.ui.proYearlyPeriod}</span>
                  <span className="text-xs font-medium text-[#64748B] line-through tabular-nums">
                    {yearlyPricing.originalYearlyDisplay}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-xs font-semibold text-emerald-300 tabular-nums">
                {pack.ui.proEquivalentMonthlyFormat.replace(
                  '{price}',
                  yearlyPricing.monthlyEquivalentDisplay,
                )}
              </p>
            </div>
          </button>
        </div>

        {/* Auto-Debit / Auto-Renewal Toggle */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <RefreshCw
                className={`h-4 w-4 shrink-0 ${autoDebit ? 'text-[#C6FF00]' : 'text-[#64748B]'}`}
                aria-hidden="true"
              />
              <span id="auto-debit-label" className="text-sm font-bold text-[#F2F5F8]">
                {pack.ui.proAutoDebitTitle}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-xs font-bold ${
                  autoDebit ? 'text-[#C6FF00]' : 'text-[#94A3B8]'
                }`}
              >
                {autoDebit ? pack.ui.proAutoDebitOnStatus : pack.ui.proAutoDebitOffStatus}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={autoDebit}
                aria-labelledby="auto-debit-label"
                onClick={handleSwitchAutoDebit}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  autoDebit
                    ? 'border-[#C6FF00] bg-[#C6FF00]/25'
                    : 'border-white/15 bg-[#171C26]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform ${
                    autoDebit
                      ? 'translate-x-6 bg-[#C6FF00]'
                      : 'translate-x-1 bg-[#94A3B8]'
                  }`}
                />
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
            {autoDebit ? pack.ui.proAutoDebitNote : pack.ui.proAutoDebitOffNote}
          </p>
        </div>

        {/* Selected Tier Features */}
        <ul className="mt-4 space-y-2 text-sm text-[#E2E8F0]">
          {featureBullets.map((feat, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {statusMessage && (
          <p className="mt-4 rounded-xl border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3.5 py-2.5 text-xs font-medium text-[#C6FF00]">
            {statusMessage}
          </p>
        )}

        {checkoutNotice && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-200"
          >
            {checkoutNotice}
          </p>
        )}

        {/* Cloud Pro Backup Email / 10-Digit Mobile Field */}
        {!isSelectedTierAlreadyOwned && (
          <div className="mt-4 rounded-2xl border border-[#22D3EE]/30 bg-[#090B0F] p-3.5">
            <label
              htmlFor="pro-contact-input"
              className="flex items-center gap-1.5 text-xs font-bold text-[#F2F5F8]"
            >
              <Mail className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
              <span>{pack.ui.proContactLabel}</span>
            </label>
            <input
              id="pro-contact-input"
              type="text"
              inputMode="email"
              value={proContact}
              onChange={(e) => {
                setProContact(e.target.value);
                if (proContactError) setProContactError(null);
                if (vipError === pack.ui.vipCodeContactRequiredMsg) setVipError(null);
              }}
              placeholder={pack.ui.proContactPlaceholder}
              autoComplete="email"
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] leading-snug text-[#94A3B8]">
              {pack.ui.proContactHint}
            </p>
            {proContactError && (
              <p className="mt-1.5 text-[11px] font-semibold text-red-400" role="alert">
                {proContactError}
              </p>
            )}
          </div>
        )}

        {/* Primary & Secondary Actions */}
        <div className="mt-4 space-y-2.5">
          {!isSelectedTierAlreadyOwned ? (
            safeCheckoutUrl ? (
              <a
                href={safeCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleExternalCheckoutClick}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 sm:px-5 py-2.5 text-center text-sm font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
              >
                <Crown className="h-4 w-4 shrink-0 text-[#090B0F]" aria-hidden="true" />
                <span>
                  {`${pack.ui.subscribeNow} · ${tierTitleMap[selectedTier]} (${activePricing.amountDisplay})`}
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleSubscribeWithoutLink}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 sm:px-5 py-2.5 text-center text-sm font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
              >
                <Crown className="h-4 w-4 shrink-0 text-[#090B0F]" aria-hidden="true" />
                <span>
                  {`${pack.ui.subscribeNow} · ${tierTitleMap[selectedTier]} (${activePricing.amountDisplay})`}
                </span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => void handleCancelSubscription()}
              disabled={isCancelling}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-center text-xs font-semibold leading-snug text-red-300 hover:bg-red-500/20 disabled:opacity-60 cursor-pointer"
            >
              <span>{pack.ui.mySubCancelAction}</span>
            </button>
          )}
        </div>

        {/* Already Paid? Restore Pro Recovery Panel */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-3.5">
          <button
            type="button"
            onClick={() => {
              setIsRestoreOpen((prev) => !prev);
              setRestoreFeedback(null);
            }}
            aria-expanded={isRestoreOpen}
            className="flex min-h-[38px] w-full items-center justify-between gap-2 text-left text-xs font-bold text-[#22D3EE] hover:text-[#4EE0F6] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pack.ui.restoreProButton}</span>
            </span>
            <span className="text-[11px] font-semibold text-[#94A3B8]">
              {isRestoreOpen ? '▲' : '▼'}
            </span>
          </button>
          <p className="mt-1 text-[11px] leading-relaxed text-[#94A3B8]">
            {pack.ui.restoreProRazorpayNote}
          </p>

          {isRestoreOpen && (
            <form onSubmit={handleRestoreProSubmit} className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
              <p className="text-xs font-bold text-[#F2F5F8]">{pack.ui.restoreProHeading}</p>
              <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                {pack.ui.restoreProSubtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  inputMode="email"
                  value={restoreContact}
                  onChange={(e) => {
                    setRestoreContact(e.target.value);
                    if (restoreFeedback) setRestoreFeedback(null);
                  }}
                  placeholder={pack.ui.proContactPlaceholder}
                  className="min-h-[40px] flex-1 min-w-0 rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isRestoring}
                  className="min-h-[40px] shrink-0 rounded-xl bg-[#22D3EE] px-4 text-xs font-extrabold text-[#090B0F] hover:bg-[#4EE0F6] disabled:opacity-60 cursor-pointer"
                >
                  {isRestoring ? pack.ui.restoreProLoading : pack.ui.restoreProAction}
                </button>
              </div>
              {restoreFeedback && (
                <p
                  role={restoreFeedback.kind === 'error' ? 'alert' : 'status'}
                  className={`text-xs font-semibold ${
                    restoreFeedback.kind === 'error' ? 'text-red-400' : 'text-emerald-300'
                  }`}
                >
                  {restoreFeedback.text}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Device ID Badge + Compact VIP Code Unlock Section */}
        <div className="mt-4 border-t border-white/10 pt-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090B0F] px-3 py-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-[#94A3B8]">
                {pack.ui.mySubDeviceIdLabel}:
              </span>
              <code className="font-mono font-bold text-[#22D3EE] truncate">
                {shortDeviceId}
              </code>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyDeviceId()}
              className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-[#171C26] px-2 text-[10px] font-bold text-[#CBD5E1] hover:border-[#22D3EE]/50 hover:text-[#22D3EE] cursor-pointer"
            >
              {copiedDeviceId ? (
                <>
                  <Check className="h-3 w-3 text-[#C6FF00]" aria-hidden="true" />
                  <span className="text-[#C6FF00]">{pack.ui.mySubDeviceIdCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{shortDeviceId}</span>
                </>
              )}
            </button>
          </div>

          <form
            onSubmit={handleActivateVipCode}
            className="rounded-2xl border border-amber-400/25 bg-[#090B0F] p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#F2F5F8]">
                <KeyRound className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>{pack.ui.vipCodeSectionLabel} (30-Day Pass)</span>
              </div>
              {isOwner && onOpenOwnerPanel && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOwnerPanel();
                  }}
                  className="inline-flex min-h-[28px] items-center rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 text-[11px] font-bold text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                >
                  {pack.ui.ownerOpenPanelButton}
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="vip-contact-input"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                <span>{pack.ui.vipCodeContactInputLabel}</span>
              </label>
              <input
                id="vip-contact-input"
                type="text"
                inputMode="email"
                value={vipContact}
                onChange={(e) => {
                  setVipContact(e.target.value);
                  if (vipContactError) setVipContactError(null);
                  if (vipError === pack.ui.vipCodeContactRequiredMsg) setVipError(null);
                }}
                placeholder={pack.ui.proContactPlaceholder}
                autoComplete="email"
                className="mt-1.5 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-amber-400 focus:outline-none"
              />
              {vipContactError && vipContactError !== vipError && (
                <p className="mt-1 text-[11px] font-semibold text-red-400" role="alert">
                  {vipContactError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="vip-code-input"
                className="block text-[11px] font-semibold text-[#94A3B8]"
              >
                {pack.ui.vipCodeSectionLabel}
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="vip-code-input"
                  type="text"
                  value={vipCode}
                  onChange={(e) => {
                    setVipCode(e.target.value);
                    if (vipError) setVipError(null);
                  }}
                  placeholder={pack.ui.vipCodePlaceholder}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  className="min-h-[40px] flex-1 min-w-0 rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#C6FF00] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isActivatingVip}
                  className="min-h-[40px] shrink-0 rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-3.5 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25 disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
                >
                  {pack.ui.vipCodeActivateAction}
                </button>
              </div>
            </div>

            {vipError && (
              <p className="text-[11px] font-medium text-red-400" role="alert">
                {vipError}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
