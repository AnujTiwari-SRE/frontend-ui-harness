"use client"
// HeroIllustration: theme-adaptive geometric artwork. Every colour is a CSS
// variable, so the illustration re-themes with the .dark class automatically.
// data-illustration marks it as artwork (not a UI icon) for lint purposes.
export function HeroIllustration({ className }: { className?: string }) {
  return <svg data-illustration="true" viewBox="0 0 480 360" role="img" aria-label="Illustration of a revenue dashboard with rising bars and a reconciled ledger" className={className}>
    <rect x="24" y="24" width="432" height="312" rx="16" style={{ fill: "var(--card)", stroke: "var(--border)" }} strokeWidth="1.5" />
    <rect x="24" y="24" width="432" height="44" rx="16" style={{ fill: "var(--surface)" }} />
    <circle cx="52" cy="46" r="6" style={{ fill: "var(--chart-2)" }} />
    <circle cx="76" cy="46" r="6" style={{ fill: "var(--chart-3)" }} />
    <circle cx="100" cy="46" r="6" style={{ fill: "var(--chart-1)" }} />
    <rect x="320" y="36" width="112" height="20" rx="10" style={{ fill: "var(--primary-subtle)", stroke: "var(--primary-border)" }} />
    <rect x="52" y="104" width="150" height="16" rx="8" style={{ fill: "var(--border)" }} />
    <rect x="52" y="132" width="96" height="12" rx="6" style={{ fill: "var(--border)" }} />
    <rect x="52" y="176" width="64" height="120" rx="8" style={{ fill: "var(--chart-1)" }} />
    <rect x="132" y="152" width="64" height="144" rx="8" style={{ fill: "var(--chart-2)" }} />
    <rect x="212" y="120" width="64" height="176" rx="8" style={{ fill: "var(--primary)" }} />
    <rect x="308" y="96" width="124" height="88" rx="12" style={{ fill: "var(--primary-subtle)", stroke: "var(--primary-border)" }} />
    <path d="M328 152 l20 20 l36 -40" fill="none" style={{ stroke: "var(--primary)" }} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="308" y="208" width="124" height="12" rx="6" style={{ fill: "var(--border)" }} />
    <rect x="308" y="232" width="88" height="12" rx="6" style={{ fill: "var(--border)" }} />
    <rect x="308" y="268" width="124" height="28" rx="14" style={{ fill: "var(--chart-3)" }} />
  </svg>
}
