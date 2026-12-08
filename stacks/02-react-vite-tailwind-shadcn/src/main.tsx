import React from "react"
import { createRoot } from "react-dom/client"
import { MotionConfig } from "motion/react"
import App from "./App"
import { ThemeProvider } from "./lib/theme"
import "./index.css"
// Dev-only click-to-source (react-grab): stripped from production builds.
if (import.meta.env.DEV) { void import("react-grab") }
createRoot(document.getElementById("root") as HTMLElement).render(<React.StrictMode><MotionConfig reducedMotion="user"><ThemeProvider><App /></ThemeProvider></MotionConfig></React.StrictMode>)
