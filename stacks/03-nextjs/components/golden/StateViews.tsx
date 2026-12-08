import { Inbox, TriangleAlert } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
export function LoadingState() { return <div className="space-y-3" aria-label="Loading invoices"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-2/3" /></div> }
export function EmptyState({ onAction }: { onAction: () => void }) { return <Card><CardContent className="flex flex-col items-center space-y-3 py-10 text-center"><Inbox className="h-8 w-8 text-muted-foreground" aria-hidden="true" /><p className="font-medium text-foreground">No invoices match this view</p><p className="max-w-sm text-sm text-muted-foreground">Invoices appear here after a customer is added and a plan is assigned.</p><Button onClick={onAction}>Add a customer</Button></CardContent></Card> }
export function ErrorState({ onRetry }: { onRetry: () => void }) { return <Card className="border-destructive"><CardContent className="flex flex-col items-center space-y-3 py-10 text-center"><TriangleAlert className="h-8 w-8 text-destructive" aria-hidden="true" /><p className="font-medium text-foreground">Invoices could not be loaded</p><p className="max-w-sm text-sm text-muted-foreground">The billing service did not respond. Your data is unchanged.</p><Button variant="outline" onClick={onRetry}>Try again</Button></CardContent></Card> }
export const StateViews = { Loading: LoadingState, Empty: EmptyState, Error: ErrorState }
