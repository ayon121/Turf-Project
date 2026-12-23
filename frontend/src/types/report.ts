// Same shape as the backend IOwnerInsights (Backend/src/app/Modules/report/report.interface.ts)
export interface IOwnerInsights {
  totals: {
    revenue: number;
    orders: number;
    paidOrders: number;
    pendingOrders: number;
    averageOrder: number;
    thisMonthRevenue: number;
    lastMonthRevenue: number;
  };
  monthly: { month: string; revenue: number; orders: number }[];
  byTurf: { turfId: string; name: string; revenue: number; orders: number }[];
  byStatus: Record<string, number>;
  busiestHour: { startHour: number; orders: number } | null;
}
