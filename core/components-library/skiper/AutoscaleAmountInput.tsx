import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";

export type AmountFormat = "US" | "EU" | "SPACE" | "CH" | "IN" | "NONE" | "STRING";
export type AutoscaleAmountInputProps = {
  label?: string; value?: string; onChange?: (value: string) => void;
  format?: AmountFormat; prefix?: string; suffix?: string; placeholder?: string;
  maxFontSize?: number; minFontSize?: number; disabled?: boolean; className?: string;
};

function group(intPart: string, format: AmountFormat): string {
  if (!intPart || format === "NONE" || format === "STRING") return intPart;
  if (format === "IN") {
    if (intPart.length <= 3) return intPart;
    const head = intPart.slice(0, -3), tail = intPart.slice(-3);
    return `${head.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${tail}`;
  }
  const sep = format === "EU" ? "." : format === "SPACE" ? " " : format === "CH" ? "'" : ",";
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

export function formatAmount(raw: string, format: AmountFormat): string {
  if (format === "STRING") return raw;
  const cleaned = raw.replace(/[^\d.]/g, "");
  const [intPart = "", ...rest] = cleaned.split(".");
  const decimal = rest.length ? `.${rest.join("")}` : "";
  const decimalOut = format === "EU" || format === "SPACE" ? decimal.replace(".", ",") : decimal;
  return group(intPart, format) + decimalOut;
}

/** Big amount field whose font shrinks as the value grows, with locale grouping. */
export function AutoscaleAmountInput({ label = "Amount", value, onChange, format = "US", prefix, suffix, placeholder = "0", maxFontSize = 56, minFontSize = 24, disabled, className }: AutoscaleAmountInputProps) {
  const [internal, setInternal] = useState("");
  const current = value ?? internal;
  const [fontSize, setFontSize] = useState(maxFontSize);
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current, measure = measureRef.current;
    if (!wrap || !measure) return;
    const fit = () => {
      const available = wrap.clientWidth - 8;
      measure.style.fontSize = `${maxFontSize}px`;
      const widthAtMax = measure.scrollWidth;
      const next = widthAtMax > available ? Math.max(minFontSize, Math.floor((maxFontSize * available) / widthAtMax)) : maxFontSize;
      setFontSize(next);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [current, prefix, suffix, maxFontSize, minFontSize]);

  const update = (next: string) => {
    const formatted = formatAmount(next, format);
    setInternal(formatted);
    onChange?.(formatted);
  };
  return (
    <div className={cn("w-full max-w-md", className)}>
      <label htmlFor="autoscale-amount" className="text-sm font-medium text-foreground">{label}</label>
      <div ref={wrapRef} className="relative mt-2 flex items-baseline gap-1 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card px-5 py-4 focus-within:ring-2 focus-within:ring-ring" style={{ boxShadow: "var(--shadow-sm)" }}>
        {prefix && <span aria-hidden className="shrink-0 font-semibold text-muted-foreground transition-[font-size] duration-150 motion-reduce:transition-none" style={{ fontSize }}>{prefix}</span>}
        <input id="autoscale-amount" inputMode={format === "STRING" ? "text" : "decimal"} autoComplete="off" disabled={disabled}
          value={current} placeholder={placeholder} onChange={(e) => update(e.target.value)}
          className="min-w-0 flex-1 bg-transparent font-semibold tabular-nums tracking-tight text-foreground outline-none transition-[font-size] duration-150 motion-reduce:transition-none placeholder:text-muted-foreground/50 disabled:opacity-50"
          style={{ fontSize }} />
        {suffix && <span aria-hidden className="shrink-0 font-medium text-muted-foreground transition-[font-size] duration-150 motion-reduce:transition-none" style={{ fontSize: Math.max(16, fontSize * 0.45) }}>{suffix}</span>}
        <span ref={measureRef} aria-hidden className="invisible absolute left-0 top-0 whitespace-nowrap font-semibold tabular-nums tracking-tight">
          {prefix}{current || placeholder}{suffix}
        </span>
      </div>
    </div>
  );
}
export default AutoscaleAmountInput;
