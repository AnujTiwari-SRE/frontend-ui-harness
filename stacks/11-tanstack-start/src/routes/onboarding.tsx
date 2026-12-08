import { createFileRoute } from "@tanstack/react-router"
import { OnboardingWizard } from "../components/golden/OnboardingWizard"
export const Route = createFileRoute("/onboarding")({ component: OnboardingWizard })
