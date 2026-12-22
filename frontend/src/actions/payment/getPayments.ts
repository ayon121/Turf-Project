import "server-only";

import { ApiResponse } from "@/types/user";
import { IPayment } from "@/types/payment";
import { PageMeta } from "@/types/turf";
import { authFetch } from "../auth/auth.service";

type PaymentList = { data: IPayment[]; meta?: PageMeta; error?: string };

// /payment/my-payments (player, own only) or /payment (admin, all). The backend checks the role.
const getPaymentList = async (path: string, query: Record<string, string>): Promise<PaymentList> => {
  try {
    const res = await authFetch(`${path}?${new URLSearchParams(query).toString()}`);
    const result: ApiResponse<IPayment[]> = await res.json();

    if (!res.ok || !result.success) {
      return { data: [], error: result.message || "Could not load payments" };
    }
    return { data: result.data, meta: result.meta };
  } catch {
    return { data: [], error: "Cannot reach the server. Please try again." };
  }
};

export const getMyPayments = (query: Record<string, string>) => getPaymentList("/payment/my-payments", query);
export const getAllPayments = (query: Record<string, string>) => getPaymentList("/payment", query);
