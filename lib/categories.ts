export const CATEGORIES = [
  'Vehicles & Parts', 'Phones & Electronics', 'Computers', 'Furniture', 'Home & Garden',
  'Hardware & Tools', 'Clothing & Accessories', 'Business & Industrial', 'Sports & Toys', 'Other',
]

export const LOCATIONS = [
  'Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Kwekwe', 'Kadoma', 'Masvingo', 'Chinhoyi',
  'Marondera', 'Rusape', 'Victoria Falls', 'Other',
]

export function timeLeft(end: string) {
  const ms = new Date(end).getTime() - Date.now()
  if (ms <= 0) return 'Ended'
  const d = Math.floor(ms / 86_400_000)
  const h = Math.floor((ms % 86_400_000) / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  return d ? `${d}d ${h}h left` : h ? `${h}h ${m}m left` : `${m}m left`
}
