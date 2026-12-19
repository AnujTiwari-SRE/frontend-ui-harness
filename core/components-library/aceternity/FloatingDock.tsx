import { useState, type ReactNode } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "../../../lib/utils"
export type DockItem={title:string;icon:ReactNode;href?:string}
export function FloatingDock({items,className}:{items:DockItem[];className?:string}){
 const [hovered,setHovered]=useState<number|null>(null); const [open,setOpen]=useState(false)
 const scale=(i:number)=>hovered===null?"scale-100":i===hovered?"scale-125":Math.abs(i-hovered)===1?"scale-110":"scale-100"
 return(<>
  <div className={cn("fixed bottom-6 left-1/2 z-40 hidden -translate-x-1/2 items-end gap-2 rounded-[var(--radius-card)] border border-border bg-card/90 p-2 shadow-lg backdrop-blur-[var(--surface-blur)] md:flex",className)} onMouseLeave={()=>setHovered(null)}>
   {items.map((it,i)=>(<a key={it.title} href={it.href??"#"} aria-label={it.title} onMouseEnter={()=>setHovered(i)} className={cn("group relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-muted text-foreground transition-transform duration-200",scale(i))}>{it.icon}<span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-[var(--radius-control)] border border-border bg-popover px-2 py-1 text-xs text-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{it.title}</span></a>))}
  </div>
  <div className={cn("fixed bottom-4 left-1/2 z-40 -translate-x-1/2 md:hidden",className)}>
   {open&&(<div className="mb-2 flex gap-2 rounded-[var(--radius-card)] border border-border bg-card p-2 shadow-lg">{items.map(it=>(<a key={it.title} href={it.href??"#"} aria-label={it.title} className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-muted">{it.icon}</a>))}</div>)}
   <div className="flex items-center gap-2 rounded-full border border-border bg-card/90 p-2 shadow-lg backdrop-blur-[var(--surface-blur)]">{items.slice(0,4).map(it=>(<a key={it.title} href={it.href??"#"} aria-label={it.title} className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">{it.icon}</a>))}<button type="button" aria-label="More actions" onClick={()=>setOpen(v=>!v)} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">{open?<X className="h-4 w-4"/>:<Menu className="h-4 w-4"/>}</button></div>
  </div></>)}
