export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number, decimals = 2): string {
  return n % 1 === 0 ? n.toString() : n.toFixed(decimals).replace(/\.?0+$/, "");
}

export function stockStatus(
  current: number,
  minimum: number
): "ok" | "mid" | "low" {
  if (current <= minimum) return "low";
  if (current <= minimum * 2) return "mid";
  return "ok";
}

export function stockStatusLabel(status: "ok" | "mid" | "low"): string {
  if (status === "ok") return "AMAN";
  if (status === "mid") return "SEDANG";
  return "KRITIS";
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}
