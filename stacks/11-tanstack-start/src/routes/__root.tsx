import * as React from "react"
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router"
import { MotionConfig } from "motion/react"
import { DevGrab } from "../components/DevGrab"
import appCss from "../index.css?url"
const themeScript = "(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark'}}catch(e){document.documentElement.dataset.theme='light'}})();"
export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "Northwind Ops — Revenue Operations" }],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
})
function RootDocument({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><HeadContent /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body><MotionConfig reducedMotion="user">{children}</MotionConfig><DevGrab /><Scripts /></body>
  </html>
}
