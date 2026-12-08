import { createFileRoute } from "@tanstack/react-router"
import { AuthFlow } from "../components/golden/AuthFlow"
export const Route = createFileRoute("/auth")({ component: AuthFlow })
