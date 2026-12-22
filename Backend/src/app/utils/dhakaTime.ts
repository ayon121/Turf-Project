// The turfs are in Bangladesh, so "today" and "now" mean Bangladesh time (UTC+6, no daylight saving),
// no matter where the server runs (Render runs in UTC).
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000

// { date: "2026-12-22", hour: 15 }
export const getDhakaNow = () => {
    const dhaka = new Date(Date.now() + DHAKA_OFFSET_MS)
    return {
        date: dhaka.toISOString().slice(0, 10),
        hour: dhaka.getUTCHours(),
    }
}

// addDays("2026-12-30", 3) -> "2027-01-02"
export const addDays = (date: string, days: number) => {
    const d = new Date(`${date}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + days)
    return d.toISOString().slice(0, 10)
}

// rejects dates like "2026-02-30" that match the YYYY-MM-DD pattern but do not exist
export const isRealDate = (date: string) => {
    const d = new Date(`${date}T00:00:00Z`)
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date
}

// has this slot already started? (it is in the past, or it is running right now)
export const hasSlotStarted = (date: string, startHour: number) => {
    const now = getDhakaNow()
    return date < now.date || (date === now.date && startHour <= now.hour)
}

// is this slot over? (the owner can only mark a booking COMPLETED after that)
export const isSlotOver = (date: string, endHour: number) => {
    const now = getDhakaNow()
    return date < now.date || (date === now.date && endHour <= now.hour)
}
