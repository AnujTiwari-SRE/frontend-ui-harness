"use client"
import type { ReactNode } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { useIsMobile } from "@/hooks/use-mobile"

// ResponsiveDialog: one overlay, two native shapes — Dialog on desktop
// (>= 768px), bottom Drawer with safe-area padding on mobile (< 768px).
// Use for modal forms and detail inspectors instead of squeezing a desktop
// modal onto a phone.
export function ResponsiveDialog({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: ReactNode }) {
  const isMobile = useIsMobile()
  if (isMobile) {
    return <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DrawerHeader><DrawerTitle>{title}</DrawerTitle>{description ? <DrawerDescription>{description}</DrawerDescription> : null}</DrawerHeader>
        <div className="space-y-4 px-4 pb-4">{children}</div>
      </DrawerContent>
    </Drawer>
  }
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader><DialogTitle>{title}</DialogTitle>{description ? <DialogDescription>{description}</DialogDescription> : null}</DialogHeader>
      <div className="space-y-4">{children}</div>
    </DialogContent>
  </Dialog>
}
