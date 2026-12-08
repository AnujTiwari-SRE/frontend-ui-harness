import type { Metadata } from "next"
import * as React from "react"
import "./globals.css"
import { DevGrab } from "@/components/DevGrab"
import { MotionProvider } from "@/components/MotionProvider"
import { ThemeProvider } from "@/lib/theme"
export const metadata: Metadata = { title: "Northwind Ops — Revenue Operations", description: "Paid, pending and failed invoices for revenue teams.", openGraph: { title: "Northwind Ops — Revenue Operations", description: "Paid, pending and failed invoices for revenue teams.", type: "website" } }
const themeScript = "(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark'}}catch(e){document.documentElement.dataset.theme='light'}})();"
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><MotionProvider><ThemeProvider>{children}</ThemeProvider></MotionProvider><DevGrab /></body></html>
}
