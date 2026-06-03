import { stockStatus, stockStatusLabel } from "@/lib/utils";

interface StockBadgeProps {
  current: number;
  minimum: number;
  unit: string;
}

export function StockBadge({ current, minimum }: StockBadgeProps) {
  const status = stockStatus(current, minimum);
  const label = stockStatusLabel(status);

  const colors = {
    ok:  { color: "var(--stock-ok)",  bg: "var(--stock-ok-bg)"  },
    mid: { color: "var(--stock-mid)", bg: "var(--stock-mid-bg)" },
    low: { color: "var(--stock-low)", bg: "var(--stock-low-bg)" },
  };

  const { color, bg } = colors[status];

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-600 tracking-widest"
      style={{ color, background: bg, fontFamily: "var(--font-syne)" }}
    >
      {status === "low" && (
        <span
          className="live-dot w-1 h-1 rounded-full flex-shrink-0"
          style={{ background: color }}
        />
      )}
      {label}
    </span>
  );
}

interface StockNumberProps {
  value: number;
  unit: string;
  minimum?: number;
}

export function StockNumber({ value, unit, minimum }: StockNumberProps) {
  const status = minimum !== undefined ? stockStatus(value, minimum) : "ok";
  const color =
    status === "low"
      ? "var(--stock-low)"
      : status === "mid"
        ? "var(--stock-mid)"
        : "var(--text-data)";

  return (
    <span className="num" style={{ color }}>
      {value % 1 === 0 ? value : value.toFixed(2)} {unit}
    </span>
  );
}
