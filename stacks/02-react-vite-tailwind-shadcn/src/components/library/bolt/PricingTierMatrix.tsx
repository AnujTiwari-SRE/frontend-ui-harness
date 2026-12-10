import * as React from "react"
import { Check, Sparkles } from "lucide-react"
import { cn } from "../../../lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select"
import { SegmentedPillTabs } from "./SegmentedPillTabs"

export interface PricingTier {
  name: string
  monthly: number
  annual: number
  blurb: string
  features: string[]
  flagship?: boolean
}

export interface Currency {
  code: string
  symbol: string
  rate: number
}

export interface PricingTierMatrixProps {
  tiers: PricingTier[]
  currencies?: Currency[]
  defaultCurrency?: string
  defaultBilling?: "monthly" | "annual"
  onChoose?: (tier: PricingTier, billing: "monthly" | "annual") => void
  className?: string
}

const defaultCurrencies: Currency[] = [
  { code: "USD", symbol: "$", rate: 1 },
  { code: "EUR", symbol: "€", rate: 0.92 },
  { code: "GBP", symbol: "£", rate: 0.79 },
  { code: "INR", symbol: "₹", rate: 83 },
]

export function PricingTierMatrix({
  tiers,
  currencies = defaultCurrencies,
  defaultCurrency,
  defaultBilling = "monthly",
  onChoose,
  className,
}: PricingTierMatrixProps) {
  const [billing, setBilling] = React.useState<"monthly" | "annual">(
    defaultBilling
  )
  const [currencyCode, setCurrencyCode] = React.useState(
    defaultCurrency ?? currencies[0]?.code ?? "USD"
  )
  const currency =
    currencies.find((c) => c.code === currencyCode) ?? currencies[0]

  const priceFor = (tier: PricingTier) => {
    const base = billing === "monthly" ? tier.monthly : tier.annual
    if (!currency) return `${base}`
    return `${currency.symbol}${Math.round(base * currency.rate).toLocaleString()}`
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <SegmentedPillTabs
          ariaLabel="Billing period"
          value={billing}
          onValueChange={(v) => setBilling(v as "monthly" | "annual")}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "annual", label: "Annual" },
          ]}
        />
        {currencies.length > 1 ? (
          <Select value={currencyCode} onValueChange={setCurrencyCode}>
            <SelectTrigger aria-label="Currency" className="h-9 w-28 font-mono text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  {c.code} {c.symbol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tiers.map((tier) => (
          <article
            key={tier.name}
            className={cn(
              "relative flex flex-col overflow-hidden rounded-xl border bg-card p-5 shadow-sm",
              tier.flagship
                ? "border-primary-border shadow-md"
                : "border-border"
            )}
          >
            {tier.flagship ? (
              <>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-primary"
                />
                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-sm border border-primary-border bg-primary-subtle px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-primary">
                  <Sparkles className="h-3 w-3" aria-hidden />
                  Most picked
                </span>
              </>
            ) : null}
            <h3 className="text-base font-semibold text-foreground">
              {tier.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{tier.blurb}</p>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                {priceFor(tier)}
              </span>
              <span className="text-sm text-muted-foreground">
                / {billing === "monthly" ? "month" : "mo, billed yearly"}
              </span>
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {tier.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onChoose?.(tier, billing)}
              className={cn(
                "mt-6 h-10 rounded-md text-sm font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                tier.flagship
                  ? "bg-primary text-primary-foreground hover:opacity-90"
                  : "border border-border-strong bg-surface text-foreground hover:bg-accent"
              )}
            >
              Choose {tier.name}
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}

export default PricingTierMatrix
