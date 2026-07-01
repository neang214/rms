import { useState, useEffect, useRef, useCallback } from "react"
import { LogOut } from "lucide-react"
import { useMenuItemStore } from "../../context/menuItemContext"
import { useMenuCategoryStore } from "../../context/menuCategoryContext"
import { useTableStore } from "../../context/tableContext"
import { useOrderStore } from "../../context/orderContext"
import { useOrderItemStore } from "../../context/orderItemContext"
import { authContext } from "../../context/authContext"
import { useSocketTable, useSocketEvent } from "../../services/socket"
import { usePageTitle } from "../../hooks/usePageTitle"
import {
  GuestMenuControls, GuestMenuGrid, CartBar, ConfirmOrderDialog,
} from "@/components/guest/GuestOrderParts"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { useLang } from "@/i18n/LanguageContext"
import { menuItemMatchesSearch } from "@/lib/utils"

const KHR_RATE = 4100
const IDLE_MS = 2 * 60 * 1000 // back to the table screen after 2 minutes of no touch

export default function KioskOrder() {
  usePageTitle("Order")
  const { t } = useLang()
  const { logout } = authContext()

  const { items, fetchItems } = useMenuItemStore()
  const { categories, fetchCategories } = useMenuCategoryStore()
  const { tables, fetchTables } = useTableStore()
  const { createOrder, getActiveOrderByTable, updateOrderDetails } = useOrderStore()
  const { addItem } = useOrderItemStore()

  const [table, setTable] = useState(null)
  const [activeCat, setActiveCat] = useState("All")
  const [search, setSearch] = useState("")
  const [cart, setCart] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [queueNumber, setQueueNumber] = useState(null)
  const [partySize, setPartySize] = useState("")
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [liveOrderStatus, setLiveOrderStatus] = useState(null)
  const idleTimer = useRef(null)

  useSocketTable(table?.table_id)
  useSocketEvent("order:status_changed", (d) => { if (d?.status) setLiveOrderStatus(d.status) })

  const resetToStart = useCallback(() => {
    setTable(null); setCart({}); setSearch(""); setActiveCat("All")
    setPartySize(""); setNote(""); setConfirmOpen(false); setSubmitted(false)
    setErrorMsg(""); setLiveOrderStatus(null); setQueueNumber(null)
    fetchTables().catch(() => {})
  }, [fetchTables])

  useEffect(() => {
    fetchItems(); fetchCategories(); fetchTables().catch(() => {})
  }, [])

  // Privacy: clear the screen after a period with no touch, so the next
  // customer never sees the previous customer's cart or order.
  useEffect(() => {
    const arm = () => {
      clearTimeout(idleTimer.current)
      if (table) idleTimer.current = setTimeout(resetToStart, IDLE_MS)
    }
    arm()
    const events = ["pointerdown", "keydown", "touchstart"]
    events.forEach(e => window.addEventListener(e, arm))
    return () => {
      clearTimeout(idleTimer.current)
      events.forEach(e => window.removeEventListener(e, arm))
    }
  }, [table, resetToStart])

  const pickTable = async (tbl) => {
    setTable(tbl)
    try {
      const existing = await getActiveOrderByTable(tbl.table_id)
      if (existing) setLiveOrderStatus(existing.status)
    } catch { /* no active order */ }
  }

  if (!table) {
    return (
      <div className="min-h-screen w-full bg-[var(--color-background)] p-6 flex flex-col items-center">
        <div className="w-full max-w-4xl flex items-center justify-between mb-6">
          <LanguageSwitcher langs={["en", "km"]} showIcon={false} />
          <button onClick={logout} className="text-xs text-[var(--color-muted)] flex items-center gap-1 cursor-pointer">
            <LogOut size={13} /> Logout
          </button>
        </div>
        <h1 className="font-display font-bold text-3xl text-[var(--color-primary)] mb-1">{t("kiosk.pickTable")}</h1>
        <p className="text-[var(--color-muted)] mb-8">{t("kiosk.pickTableSub")}</p>
        <div className="w-full max-w-4xl grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
          {tables.map(tbl => (
            <button
              key={tbl.table_id}
              onClick={() => pickTable(tbl)}
              className="aspect-square rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)] active:scale-95 transition flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-3xl font-bold text-[var(--color-primary)]">{tbl.table_number}</span>
              {!tbl.is_available && <span className="text-[11px] text-[var(--color-warning)] mt-1">{t("kiosk.busy")}</span>}
            </button>
          ))}
        </div>
      </div>
    )
  }

  const availableItems = items.filter(i => i.available)
  const filtered = availableItems.filter(i => {
    const matchesCat = activeCat === "All" || i.category_id === activeCat
    const catName = categories.find(c => c.category_id === i.category_id)?.category_name
    return matchesCat && menuItemMatchesSearch(i, search, catName)
  })

  const addToCart = (id) => setCart(c => ({ ...c, [id]: { qty: (c[id]?.qty || 0) + 1, note: c[id]?.note || "" } }))
  const removeFromCart = (id) => setCart(c => {
    const n = { ...c }
    if ((n[id]?.qty || 0) <= 1) delete n[id]
    else n[id] = { ...n[id], qty: n[id].qty - 1 }
    return n
  })
  const setItemNote = (id, text) => setCart(c => (c[id] ? { ...c, [id]: { ...c[id], note: text } } : c))

  const cartItems = Object.entries(cart).map(([id, { qty, note: n }]) => ({
    ...items.find(i => i.menu_item_id === +id), qty, note: n,
  }))
  const total = cartItems.reduce((s, i) => s + Number(i.price) * i.qty, 0)
  const totalKHR = Math.round(total * KHR_RATE)
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)

  const handleConfirm = async () => {
    setSubmitting(true); setErrorMsg("")
    try {
      let orderId
      const existing = await getActiveOrderByTable(table.table_id)
      if (existing) {
        orderId = existing.order_id
        setQueueNumber(existing.queue_number ?? null)
        if (partySize || note) {
          try { await updateOrderDetails(orderId, { party_size: partySize || undefined, note: note || undefined }) } catch { /* optional */ }
        }
      } else {
        try {
          const order = await createOrder({
            table_id: table.table_id,
            party_size: partySize || undefined, note: note || undefined,
          })
          orderId = order.order_id
          setQueueNumber(order.queue_number ?? null)
        } catch (createErr) {
          const fallbackId = createErr?.response?.data?.order_id
          if (!fallbackId) throw createErr
          orderId = fallbackId
        }
      }
      for (const item of cartItems) {
        await addItem({
          order_id: orderId, menu_item_id: item.menu_item_id,
          quantity: item.qty, note: item.note || undefined,
        })
      }
      setSubmitted(true)
      setTimeout(resetToStart, 3000)
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || t("guest.submitError"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[var(--color-background)] pb-28">
      <header className="sticky top-0 z-20 bg-[var(--color-surface)]/95 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <LanguageSwitcher langs={["en", "km"]} showIcon={false} />
          <div className="flex items-center gap-3">
            {liveOrderStatus && <span className="text-xs font-medium text-[var(--color-muted)]">{liveOrderStatus}</span>}
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">{t("guest.yourTable")}</div>
              <div className="font-bold text-base text-[var(--color-primary)] leading-tight">{table.table_number}</div>
            </div>
            <button onClick={resetToStart} className="text-xs font-medium text-[var(--color-primary)] border border-[var(--color-primary)]/30 px-3 py-2 rounded-xl cursor-pointer">
              {t("kiosk.changeTable")}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-5 space-y-5">
        <GuestMenuControls search={search} setSearch={setSearch}
          categories={categories} activeCat={activeCat} setActiveCat={setActiveCat} />
        <GuestMenuGrid items={filtered} cart={cart} onAdd={addToCart} onRemove={removeFromCart} />
      </main>

      <CartBar total={total} totalKHR={totalKHR} cartCount={cartCount}
        onOrder={() => { setConfirmOpen(true); setErrorMsg("") }} />

      <ConfirmOrderDialog
        open={confirmOpen} table={table} cartItems={cartItems} onItemNoteChange={setItemNote}
        onIncrease={addToCart} onDecrease={removeFromCart}
        total={total} totalKHR={totalKHR} errorMsg={errorMsg}
        submitting={submitting} submitted={submitted} queueNumber={queueNumber}
        partySize={partySize} onPartySizeChange={setPartySize}
        note={note} onNoteChange={setNote}
        onCancel={() => setConfirmOpen(false)} onConfirm={handleConfirm}
      />
    </div>
  )
}
