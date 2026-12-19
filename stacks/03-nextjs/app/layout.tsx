import type { Metadata } from "next"
import * as React from "react"
import "./globals.css"
import { DevGrab } from "@/components/DevGrab"
import { MotionProvider } from "@/components/MotionProvider"
import { ThemeProvider } from "@/lib/theme"
export const metadata: Metadata = { metadataBase: new URL("https://your-domain.example"), title: "Northwind Ops — Revenue Operations", description: "Paid, pending and failed invoices for revenue teams.", alternates: { canonical: "/" }, openGraph: { title: "Northwind Ops — Revenue Operations", description: "Paid, pending and failed invoices for revenue teams.", type: "website", url: "/" } }
const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "Northwind Ops", url: "https://your-domain.example/" }, { "@type": "Organization", name: "Northwind Ops", url: "https://your-domain.example/" }] })
const themeScript = "(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})();"
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /></head><body><MotionProvider><ThemeProvider>{children}</ThemeProvider></MotionProvider><DevGrab /></body></html>
}
