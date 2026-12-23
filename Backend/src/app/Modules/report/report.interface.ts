// Shapes of the data the report module builds (receipt PDF, monthly PDF, insights JSON)

export interface IReceiptData {
    bookingId: string
    transactionId: string
    paidAt?: Date
    method?: string        // e.g. "VISA-City Bank", from the SSLCommerz validation answer
    playerName: string
    playerEmail: string
    playerPhone?: string
    turfName: string
    turfAddress: string
    ownerName: string
    ownerPhone?: string
    date: string           // "2026-12-24"
    startHour: number
    endHour: number
    amount: number
}

export interface IMonthlyRow {
    date: string
    startHour: number
    endHour: number
    turfName: string
    playerName: string
    status: string
    paymentStatus: string
    amount: number
}

export interface IMonthlyReportData {
    month: string          // "2026-12"
    ownerName: string
    rows: IMonthlyRow[]
    totalBookings: number
    paidBookings: number
    revenue: number        // sum of PAID bookings only
    countByStatus: Record<string, number>
}

export interface IOwnerInsights {
    totals: {
        revenue: number          // money from PAID bookings
        orders: number           // every booking request
        paidOrders: number
        pendingOrders: number    // waiting for the owner
        averageOrder: number     // revenue / paidOrders
        thisMonthRevenue: number
        lastMonthRevenue: number
    }
    monthly: { month: string; revenue: number; orders: number }[]          // oldest first
    byTurf: { turfId: string; name: string; revenue: number; orders: number }[]
    byStatus: Record<string, number>
    busiestHour: { startHour: number; orders: number } | null
}
