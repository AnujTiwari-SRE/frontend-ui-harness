import { createFileRoute } from "@tanstack/react-router"
import { SettingsPage } from "../components/golden/SettingsPage"
export const Route = createFileRoute("/settings")({ component: SettingsPage })
