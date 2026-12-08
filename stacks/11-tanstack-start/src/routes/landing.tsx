import { createFileRoute } from "@tanstack/react-router"
import { LandingPage } from "../components/golden/LandingPage"
export const Route = createFileRoute("/landing")({ component: LandingPage })
