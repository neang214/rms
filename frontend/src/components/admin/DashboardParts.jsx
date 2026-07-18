import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui"
import { useLang } from "@/i18n/LanguageContext"
import { menuItemName } from "@/lib/utils"

const KHR_RATE = 4100
const TH = "h-9 px-4 bg-transparent border-b border-[var(--color-border)]"
const TD = "px-4 py-2 tabular-nums"
const ZEBRA = "even:bg-[var(--color-background)]/60"

function Section({ title, sub, children }) {
  return (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)]">
      <div className="px-4 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-background)] min-h-[3.75rem]">
        <h2 className="font-bold text-sm text-[var(--color-text)]">{title}</h2>
        {sub && <p className="text-xs text-[var(--color-muted)] mt-0.5">{sub}</p>}
      </div>
      {children}
    </section>
  )
}

export function RevenueStats({ dailyRevenue, weeklyRevenue, monthlyRevenue }) {
  const { t } = useLang()
  const cells = [
    { label: t("dashboard.todayRevenue"), sub: t("dashboard.todaySub"), value: Number(dailyRevenue?.total || 0) },
    { label: t("dashboard.weeklyRevenue"), sub: t("dashboard.weeklySub"), value: Number(weeklyRevenue?.total || 0) },
    { label: t("dashboard.monthlyRevenue"), sub: t("dashboard.monthlySub"), value: Number(monthlyRevenue?.total || 0) },
  ]
  return (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)] grid grid-cols-1 sm:grid-cols-3 sm:divide-x divide-y sm:divide-y-0 divide-[var(--color-border)]">
      {cells.map(c => (
        <div key={c.label} className="px-5 py-4">
          <div className="text-sm font-semibold text-[var(--color-text-secondary)]">{c.label}</div>
          <div className="mt-2 text-3xl font-bold text-[var(--color-text)] tabular-nums">${c.value.toFixed(2)}</div>
          <div className="mt-1 text-sm text-[var(--color-text-secondary)] tabular-nums">៛{Math.round(c.value * KHR_RATE).toLocaleString()}</div>
          <div className="mt-2 pt-2 border-t border-[var(--color-border)] text-xs text-[var(--color-muted)]">{c.sub}</div>
        </div>
      ))}
    </section>
  )
}

export function TopSellingTable({ topSellingItems = [] }) {
  const { t, lang } = useLang()
  const items = topSellingItems.slice(0, 5)
  return (
    <Section title={t("dashboard.topSelling")} sub={t("dashboard.topSellingSub")}>
      {items.length === 0 ? (
        <div className="text-center text-sm text-[var(--color-muted)] py-8">{t("dashboard.noSales")}</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={TH + " w-14"}>{t("dashboard.rank")}</TableHead>
              <TableHead className={TH}>{t("dashboard.itemName")}</TableHead>
              <TableHead className={TH + " text-right"}>{t("dashboard.soldCol")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, i) => (
              <TableRow key={i} className={ZEBRA}>
                <TableCell className={TD + " text-[var(--color-muted)]"}>{i + 1}</TableCell>
                <TableCell className={TD}>{menuItemName(item, lang)}</TableCell>
                <TableCell className={TD + " text-right font-semibold"}>{Number(item.total_quantity) || 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  )
}

function formatHourRange(hourNum) {
  const fmt = (h) => {
    const normalized = ((h % 24) + 24) % 24
    const suffix = normalized >= 12 ? "PM" : "AM"
    const hr12 = normalized % 12 === 0 ? 12 : normalized % 12
    return `${hr12}:00 ${suffix}`
  }
  const h = Number(hourNum)
  return `${fmt(h)} – ${fmt(h + 1)}`
}

export function PeakHoursCard({ peakHours = [] }) {
  const { t } = useLang()
  // Highest order count first; show only the 5 busiest hours
  const rows = [...peakHours]
    .filter(p => Number(p.total_orders) > 0)
    .sort((a, b) => Number(b.total_orders) - Number(a.total_orders))
    .slice(0, 5)
  return (
    <Section title={t("dashboard.peakHours")} sub={t("dashboard.peakHoursSub")}>
      {rows.length === 0 ? (
        <div className="text-center text-sm text-[var(--color-muted)] py-8">{t("dashboard.noSales")}</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={TH + " w-14"}>{t("dashboard.rank")}</TableHead>
              <TableHead className={TH}>{t("dashboard.timeRange")}</TableHead>
              <TableHead className={TH + " text-right"}>{t("dashboard.ordersCol")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow key={row.hour} className={ZEBRA}>
                <TableCell className={TD + " text-[var(--color-muted)]"}>{i + 1}</TableCell>
                <TableCell className={TD}>{formatHourRange(row.hour)}</TableCell>
                <TableCell className={TD + " text-right font-semibold"}>{Number(row.total_orders) || 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  )
}
