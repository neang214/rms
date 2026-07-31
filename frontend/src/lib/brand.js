// Brand shown in the UI, receipts and reports.
// Set VITE_RESTAURANT_NAME (and optionally VITE_RESTAURANT_ADDRESS) in frontend/.env to use your own.
export const BRAND = {
  name: import.meta.env.VITE_RESTAURANT_NAME || "RMS",
  tagline: "Restaurant Management System",
  address: import.meta.env.VITE_RESTAURANT_ADDRESS || "",
}
