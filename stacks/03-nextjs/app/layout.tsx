import type { Metadata } from "next"
import * as React from "react"
import "./globals.css"
import { DevGrab } from "@/components/DevGrab"
import { MotionProvider } from "@/components/MotionProvider"
export const metadata: Metadata = { title: "Northwind Ops — Revenue Operations", description: "Paid, pending and failed invoices for revenue teams." }
const themeScript = "(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark'}}catch(e){document.documentElement.dataset.theme='light'}})();"
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><MotionProvider>{children}</MotionProvider><DevGrab /></body></html>
}
