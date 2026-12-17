export const STEP = 30            
export const DAY_END = 21 * 60    
export const toMinutes = (t) => {
  const m = /(\d+):(\d+)\s*(am|pm)/i.exec(t || '')
  if (!m) return null
  let h = Number(m[1]) % 12
  if (m[3].toLowerCase() === 'pm') h += 12
  return h * 60 + Number(m[2])
}
export const toLabel = (mins) => {
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const period = h24 >= 12 ? 'pm' : 'am'
  const h12 = h24 % 12 || 12
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
}

export const blockCount = (duration) => Math.max(1, Math.ceil(duration / STEP))
export const blocksFor = (slotTime, duration) => {
  const start = toMinutes(slotTime)
  if (start === null) return []
  return Array.from({ length: blockCount(duration) }, (_, i) => toLabel(start + i * STEP))
}