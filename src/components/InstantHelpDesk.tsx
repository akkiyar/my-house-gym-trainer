import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ImagePlus,
  LifeBuoy,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { CloudProPassRecord, LanguageCode, SupportTicketRecord } from '../types/workout';
import {
  getOrCreateDeviceId,
  normalizeContactInput,
  restoreProPassViaApi,
} from '../utils/proSecurity';
import {
  loadRegisteredContact,
  performSafeAutoRepairAndRefresh,
  saveRegisteredContact,
} from '../utils/storage';

interface InstantHelpDeskProps {
  language: LanguageCode;
  registeredContact?: string | null;
  onProRestored?: (pass: CloudProPassRecord) => void;
}

interface SupportDiagnosisResponse {
  ok?: boolean;
  reply?: string;
  category?: string;
  canRestorePro?: boolean;
  matchedContact?: string | null;
  suggestAutoRepair?: boolean;
  repairHint?: string | null;
  ticket?: SupportTicketRecord | null;
  error?: string;
}

async function compressImageToJpegBase64(
  file: File,
): Promise<{ base64: string; mimeType: 'image/jpeg'; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.onload = () => {
      const srcUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!srcUrl) {
        reject(new Error('EMPTY_IMAGE'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('DECODE_FAILED'));
      img.onload = () => {
        const maxSide = 1024;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 1) * scale));
        const height = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('CANVAS_UNAVAILABLE'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] ?? '';
        resolve({ base64, mimeType: 'image/jpeg', dataUrl });
      };
      img.src = srcUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function InstantHelpDesk({
  language,
  registeredContact = null,
  onProRestored,
}: InstantHelpDeskProps) {
  const pack = LANGUAGE_PACKS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [contact, setContact] = useState<string>(
    () => registeredContact || loadRegisteredContact() || '',
  );
  const [message, setMessage] = useState('');
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: 'image/jpeg';
    previewUrl: string;
  } | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<{
    userText: string;
    reply: string;
    canRestorePro: boolean;
    matchedContact: string | null;
    suggestAutoRepair: boolean;
    repairHint: string | null;
    ticket: SupportTicketRecord | null;
  } | null>(null);

  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setImageError('Please select a PNG, JPG, or WEBP screenshot.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setImageError('Image file is too large (max 12MB).');
      return;
    }
    try {
      const compressed = await compressImageToJpegBase64(file);
      setImageData({
        base64: compressed.base64,
        mimeType: compressed.mimeType,
        previewUrl: compressed.dataUrl,
      });
    } catch {
      setImageError('Could not read the selected image. Try another screenshot.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmedMessage = message.trim();
    if (!trimmedMessage && !imageData) return;

    const parsedContact = normalizeContactInput(contact);
    if (parsedContact) {
      saveRegisteredContact(parsedContact.normalized);
    }

    setIsSubmitting(true);
    setRestoreStatus(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'diagnose',
          language,
          contact: parsedContact?.normalized ?? contact.trim(),
          deviceId: getOrCreateDeviceId(),
          message: trimmedMessage || 'Please check this uploaded screenshot.',
          ...(imageData
            ? {
                imageBase64: imageData.base64,
                imageMimeType: imageData.mimeType,
              }
            : {}),
        }),
      });

      const data = (await res.json()) as SupportDiagnosisResponse;
      const fallbackReply =
        typeof data.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : language === 'hi'
            ? 'सहायता अनुरोध प्राप्त हुआ। नीचे दिए विकल्पों का उपयोग करें या myhousegymtrainer.akg.help@gmail.com पर लिखें।'
            : 'Support check completed. Use the quick actions below or email myhousegymtrainer.akg.help@gmail.com if needed.';

      setDiagnosis({
        userText: trimmedMessage || pack.ui.helpDeskUploadScreenshot,
        reply: fallbackReply,
        canRestorePro: Boolean(data.canRestorePro),
        matchedContact:
          typeof data.matchedContact === 'string'
            ? data.matchedContact
            : (parsedContact?.normalized ?? null),
        suggestAutoRepair: Boolean(data.suggestAutoRepair),
        repairHint: typeof data.repairHint === 'string' ? data.repairHint : null,
        ticket: data.ticket ?? null,
      });
      setMessage('');
      setImageData(null);
    } catch {
      setDiagnosis({
        userText: trimmedMessage || pack.ui.helpDeskUploadScreenshot,
        reply: pack.ui.askCoachConnectionError,
        canRestorePro: false,
        matchedContact: parsedContact?.normalized ?? null,
        suggestAutoRepair: false,
        repairHint: null,
        ticket: null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOneTapRestorePro = async () => {
    const targetContact = diagnosis?.matchedContact || contact;
    const parsed = normalizeContactInput(targetContact);
    if (!parsed || isRestoring) return;

    setIsRestoring(true);
    setRestoreStatus(null);
    const res = await restoreProPassViaApi(parsed.normalized);
    setIsRestoring(false);

    if (res.restored) {
      onProRestored?.(res.pass);
      setRestoreStatus(
        pack.ui.restoreProSuccessTemplate.replace('{contact}', res.pass.contactDisplay),
      );
      return;
    }

    setRestoreStatus(
      res.reason === 'EXPIRED' ? pack.ui.restoreProExpired : pack.ui.restoreProNotFound,
    );
  };

  return (
    <div className="rounded-2xl border border-[#22D3EE]/35 bg-[#090B0F] p-4 space-y-3.5">
      <div className="flex items-start gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/15 text-[#22D3EE]">
          <LifeBuoy className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#F2F5F8]">{pack.ui.helpDeskTitle}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
            {pack.ui.helpDeskSubtitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <input
          type="text"
          inputMode="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder={pack.ui.helpDeskContactPlaceholder}
          className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#10141D] px-3 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
        />

        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={pack.ui.helpDeskIssuePlaceholder}
          className="w-full rounded-xl border border-white/15 bg-[#10141D] p-3 text-xs font-medium leading-relaxed text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#22D3EE] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleImagePick(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#171C26] px-3 text-xs font-semibold text-[#CBD5E1] hover:border-[#22D3EE]/50 hover:text-[#22D3EE] cursor-pointer"
          >
            <ImagePlus className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            <span>{pack.ui.helpDeskUploadScreenshot}</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting || (!message.trim() && !imageData)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 text-xs font-extrabold text-[#090B0F] hover:bg-[#D5FF3D] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{pack.ui.helpDeskSubmitAction}</span>
          </button>
        </div>

        {imageError && (
          <p className="text-[11px] font-semibold text-red-400" role="alert">
            {imageError}
          </p>
        )}

        {imageData && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#10141D] p-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={imageData.previewUrl}
                alt="Uploaded screenshot preview"
                className="h-12 w-12 rounded-lg object-cover border border-white/10"
              />
              <span className="text-xs font-medium text-[#CBD5E1] truncate">
                Screenshot ready for AI inspection
              </span>
            </div>
            <button
              type="button"
              onClick={() => setImageData(null)}
              aria-label="Remove screenshot"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#94A3B8] hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </form>

      {diagnosis && (
        <div className="space-y-3 border-t border-white/10 pt-3">
          <div className="rounded-xl border border-white/10 bg-[#10141D] p-3 text-xs text-[#94A3B8]">
            <span className="font-bold text-[#CBD5E1]">{pack.ui.askCoachYouLabel}:</span>{' '}
            {diagnosis.userText}
          </div>

          <div className="rounded-xl border border-[#22D3EE]/35 bg-[#101B28] p-3.5 space-y-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Support Diagnosis</span>
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#F2F5F8]">
              {diagnosis.reply}
            </p>

            {diagnosis.repairHint && (
              <p className="text-[11px] text-[#CBD5E1]">💡 {diagnosis.repairHint}</p>
            )}

            {/* Contextual 1-Tap Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              {diagnosis.canRestorePro && (
                <button
                  type="button"
                  disabled={isRestoring}
                  onClick={() => void handleOneTapRestorePro()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 text-xs font-extrabold text-[#090B0F] hover:bg-[#D5FF3D] disabled:opacity-60 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pack.ui.helpDeskRestoreProNow}</span>
                </button>
              )}

              {diagnosis.suggestAutoRepair && (
                <button
                  type="button"
                  onClick={() => performSafeAutoRepairAndRefresh()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-3.5 text-xs font-extrabold text-[#22D3EE] hover:bg-[#22D3EE]/25 cursor-pointer"
                >
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pack.ui.helpDeskAutoRepairAction}</span>
                </button>
              )}
            </div>

            {restoreStatus && (
              <p className="text-xs font-semibold text-emerald-300" role="status">
                {restoreStatus}
              </p>
            )}

            {diagnosis.ticket && (
              <div className="rounded-xl border border-white/10 bg-[#090B0F] px-3 py-2 text-[11px] text-[#CBD5E1] space-y-1">
                <p className="font-bold text-[#C6FF00]">
                  ✓ {pack.ui.helpDeskTicketSavedPrefix}: {diagnosis.ticket.id}
                </p>
                {(diagnosis.ticket.utrOrTransactionId ||
                  diagnosis.ticket.paymentAmount ||
                  diagnosis.ticket.paymentDate) && (
                  <p className="text-[#94A3B8]">
                    {diagnosis.ticket.utrOrTransactionId
                      ? `UTR: ${diagnosis.ticket.utrOrTransactionId} · `
                      : ''}
                    {diagnosis.ticket.paymentAmount
                      ? `Amount: ${diagnosis.ticket.paymentAmount} · `
                      : ''}
                    {diagnosis.ticket.paymentDate ? `Date: ${diagnosis.ticket.paymentDate}` : ''}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
