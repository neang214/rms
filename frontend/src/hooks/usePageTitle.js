import { useEffect } from "react"
import { BRAND } from "@/lib/brand"

const BASE_TITLE = BRAND.name

export function usePageTitle(pageName) {
  useEffect(() => {
    const previous = document.title
    document.title = pageName ? `${pageName} — ${BASE_TITLE}` : BASE_TITLE
    return () => {
      document.title = previous
    }
  }, [pageName])
}
