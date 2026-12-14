import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SwapAsset = { symbol: string; name: string; priceUsd: number; balance: number };
export type TokenSwapCardProps = { assets: SwapAsset[]; onSwap?: (from: SwapAsset, to: SwapAsset, amount: number, received: number) => void; className?: string };

function AssetPicker({ asset, assets, onPick, label }: { asset: SwapAsset; assets: SwapAsset[]; onPick: (a: SwapAsset) => void; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label} asset: ${asset.symbol}`} onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{asset.symbol.slice(0, 1)}</span>
        {asset.symbol}<ChevronDown aria-hidden className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
      {open && (
        <ul role="listbox" aria-label={`${label} assets`} className="absolute right-0 z-20 mt-2 w-48 rounded-[var(--radius-card)] border border-border bg-popover p-1.5 text-popover-foreground" style={{ boxShadow: "var(--shadow-lg)" }}>
          {assets.map((a) => (
            <li key={a.symbol}><button type="button" role="option" aria-selected={a.symbol === asset.symbol} onClick={() => { onPick(a); setOpen(false); }}
              className="flex w-full items-center justify-between rounded-[var(--radius-control)] px-3 py-2 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="font-medium">{a.symbol}</span><span className="text-xs text-muted-foreground">{a.name}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TokenSwapCard({ assets, onSwap, className }: TokenSwapCardProps) {
  const [from, setFrom] = useState(assets[0]);
  const [to, setTo] = useState(assets[1] ?? assets[0]);
  const [amount, setAmount] = useState("");
  const numeric = Number.parseFloat(amount) || 0;
  const received = useMemo(() => (to.priceUsd > 0 ? (numeric * from.priceUsd) / to.priceUsd : 0), [numeric, from, to]);
  const overBalance = numeric > from.balance;
  const swapSides = () => { setFrom(to); setTo(from); setAmount(received ? String(Number(received.toFixed(6))) : ""); };
  const panel = "rounded-[var(--radius-card)] border border-border bg-surface p-4";
  return (
    <section aria-label="Token swap" className={cn("w-full max-w-md rounded-[var(--radius-card)] border border-border bg-card p-4", className)} style={{ boxShadow: "var(--shadow-md)" }}>
      <h2 className="px-1 pb-3 font-semibold text-foreground">Swap</h2>
      <div className={panel}>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="swap-amount" className="text-xs text-muted-foreground">You pay</label>
          <AssetPicker label="Pay" asset={from} assets={assets} onPick={setFrom} />
        </div>
        <input id="swap-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="0.0" aria-describedby="swap-balance"
          className="mt-2 w-full bg-transparent text-3xl font-semibold text-foreground outline-none placeholder:text-muted-foreground" />
        <p id="swap-balance" className={cn("mt-1 text-xs", overBalance ? "text-destructive" : "text-muted-foreground")}>
          {overBalance ? `Exceeds balance of ${from.balance} ${from.symbol}` : `Balance: ${from.balance} ${from.symbol} · ≈ $${(numeric * from.priceUsd).toFixed(2)}`}
        </p>
      </div>
      <div className="relative z-10 -my-3 flex justify-center">
        <button type="button" onClick={swapSides} aria-label="Swap direction" className="rounded-full border border-border bg-card p-2 text-foreground transition-transform hover:rotate-180 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowDownUp aria-hidden className="h-4 w-4" />
        </button>
      </div>
      <div className={panel}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">You receive</span>
          <AssetPicker label="Receive" asset={to} assets={assets} onPick={setTo} />
        </div>
        <p className="mt-2 text-3xl font-semibold text-foreground" aria-live="polite">{received ? received.toFixed(6).replace(/0+$/, "").replace(/\.$/, "") : "0.0"}</p>
        <p className="mt-1 text-xs text-muted-foreground">1 {from.symbol} ≈ {to.priceUsd ? (from.priceUsd / to.priceUsd).toFixed(6) : "0"} {to.symbol}</p>
      </div>
      <button type="button" disabled={numeric <= 0 || overBalance || from.symbol === to.symbol} onClick={() => onSwap?.(from, to, numeric, received)}
        className="mt-4 w-full rounded-[var(--radius-control)] bg-primary px-4 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {from.symbol === to.symbol ? "Pick two different assets" : overBalance ? "Insufficient balance" : numeric <= 0 ? "Enter an amount" : "Review swap"}
      </button>
    </section>
  );
}
export default TokenSwapCard;
