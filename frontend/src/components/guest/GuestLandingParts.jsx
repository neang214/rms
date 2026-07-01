import { Camera, X, UtensilsCrossed, QrCode, ClipboardList } from "lucide-react"
import { useLang } from "@/i18n/LanguageContext"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import Logo from "@/components/ui/Logo"

export function LandingContent({ onScan, lastToken, error, navigate }) {
  const { t } = useLang()
  return (
    <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col justify-between px-4 sm:px-6">
      <div className="flex justify-end py-4">
        <LanguageSwitcher langs={["en", "km"]} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[28px] p-8 sm:p-12 max-w-md w-full flex flex-col items-center">
          <Logo size={56} className="text-[var(--color-primary-dark)] dark:text-[var(--color-primary-light)] mb-7" />

          <h1 className="text-2xl font-normal text-[var(--color-text)] mb-2">{t("guest.welcome")}</h1>
          <p className="text-base text-[var(--color-text-secondary)] max-w-xs mb-8">
            {t("guest.scanPrompt")}
          </p>

          <button
            onClick={onScan}
            className="w-24 h-24 rounded-[28px] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] hover:shadow-lg active:scale-95 flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <Camera size={36} />
          </button>
          <p className="text-xs text-[var(--color-muted)] mt-3">{t("guest.tapToScan")}</p>

          {lastToken && (
            <button
              onClick={() => navigate(`/order/status?t=${lastToken}`)}
              className="mt-6 flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] border border-[var(--color-outline)] px-6 h-10 rounded-full hover:bg-[var(--color-primary-muted)] transition-colors cursor-pointer"
            >
              <ClipboardList size={15} /> {t("guest.trackMyOrder")}
            </button>
          )}

          {error && (
            <div className="mt-6 w-full bg-[var(--color-danger-muted)] text-[var(--color-danger)] text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="text-center pb-6 flex flex-col items-center gap-2">
        <p className="text-xs text-[var(--color-muted)] flex items-center justify-center gap-1.5">
          <UtensilsCrossed size={12} /> Powered by RMS
        </p>
        <a href="/login" className="text-[11px] text-[var(--color-muted)] underline underline-offset-2 hover:text-[var(--color-primary)]">
          {t("guest.staffLogin")}
        </a>
      </div>
    </div>
  )
}

export function ScannerOverlay({ scanning, elementId, onClose }) {
  const { t } = useLang()
  if (!scanning) return null
  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between p-4 max-w-2xl w-full mx-auto">
        <div className="flex items-center gap-2 text-white">
          <QrCode size={18} />
          <span className="text-sm font-medium">{t("guest.scanTitle")}</span>
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer">
          <X size={18} />
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <div id={elementId} className="w-full max-w-sm rounded-2xl overflow-hidden" />
      </div>
      <div className="p-6 text-center text-white/70 text-xs">
        {t("guest.scanHint")}
      </div>
    </div>
  )
} 