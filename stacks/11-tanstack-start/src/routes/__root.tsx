import * as React from "react"
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router"
import { MotionConfig } from "motion/react"
import { DevGrab } from "../components/DevGrab"
import { ThemeProvider } from "../lib/theme"
import { NotFoundState } from "../components/golden/NotFoundState"
import { RouteErrorFallback } from "../components/golden/RouteErrorBoundary"
import appCss from "../index.css?url"
const themeScript = "(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})();"
export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "Northwind Ops — Revenue Operations" }, { name: "description", content: "Paid, pending and failed invoices for revenue teams." }, { property: "og:title", content: "Northwind Ops — Revenue Operations" }, { property: "og:description", content: "Paid, pending and failed invoices for revenue teams." }, { property: "og:type", content: "website" }, { property: "og:url", content: "https://your-domain.example/" }],
    links: [{ rel: "stylesheet", href: appCss }, { rel: "canonical", href: "https://your-domain.example/" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "Northwind Ops", url: "https://your-domain.example/" }, { "@type": "Organization", name: "Northwind Ops", url: "https://your-domain.example/" }] }) }],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => <NotFoundState />,
  errorComponent: ({ error, reset }) => <RouteErrorFallback error={error instanceof Error ? error : new Error(String(error))} reset={reset} />,
})
function RootDocument({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><HeadContent /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body><MotionConfig reducedMotion="user"><ThemeProvider>{children}</ThemeProvider></MotionConfig><DevGrab /><Scripts /></body>
  </html>
}
