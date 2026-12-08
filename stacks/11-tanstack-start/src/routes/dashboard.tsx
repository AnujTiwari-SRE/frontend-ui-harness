import { createFileRoute } from "@tanstack/react-router"
import { DashboardPage } from "../components/golden/DashboardPage"
export const Route = createFileRoute("/dashboard")({ component: DashboardPage })
