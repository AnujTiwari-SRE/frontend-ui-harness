import { createFileRoute } from "@tanstack/react-router"
import { ListDetailPage } from "../components/golden/ListDetailPage"
export const Route = createFileRoute("/customers")({ component: ListDetailPage })
