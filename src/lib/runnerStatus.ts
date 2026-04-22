import { Runner } from "@/lib/types";

export type PaymentStatus = "paid" | "unpaid";

export function getPaymentStatus(runner: Runner): PaymentStatus {
  return runner.is_active ? "paid" : "unpaid";
}
