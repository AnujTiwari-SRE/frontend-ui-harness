import { useEffect, useState, type ReactNode } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "../../../lib/utils"
export function ResizableNavbar({children,className}:{children:ReactNode;className?:string}){return(<div className={cn("fixed inset-x-0 top-0 z-40",className)}>{children}</div>)}
export function NavBody({children,className}:{children:ReactNode;className?:string}){
 const [scrolled,setScrolled]=useState(false)
 useEffect(()=>{const on=()=>setScrolled(window.scrollY>48); window.addEventListener("scroll",on,{passive:true}); on(); return()=>window.removeEventListener("scroll",on)},[])
 return(<div className={cn("relative mx-auto flex items-center justify-between gap-4 px-4 py-3",scrolled?"max-w-3xl":"max-w-5xl")}><div aria-hidden className={cn("absolute inset-0 rounded-[var(--radius-card)] border bg-card shadow-md backdrop-blur-[var(--surface-blur)] transition-opacity duration-300",scrolled?"border-border opacity-100":"border-transparent opacity-0")}/><div className="relative flex w-full items-center justify-between gap-4">{children}</div></div>)}
export function NavItems({items,className}:{items:{name:string;link:string}[];className?:string}){
 const [hovered,setHovered]=useState<string|null>(null)
 return(<div className={cn("hidden items-center gap-1 lg:flex",className)} onMouseLeave={()=>setHovered(null)}>{items.map(it=>(<a key={it.name} href={it.link} onMouseEnter={()=>setHovered(it.name)} className="relative rounded-[var(--radius-control)] px-3 py-2 text-sm text-muted-foreground hover:text-foreground">{hovered===it.name&&(<span aria-hidden className="absolute inset-0 rounded-[var(--radius-control)] bg-muted"/>)}<span className="relative">{it.name}</span></a>))}</div>)}
export function MobileNav({children,className}:{children:ReactNode;className?:string}){
 const [open,setOpen]=useState(false)
 return(<div className={cn("lg:hidden",className)}><button type="button" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-muted text-foreground">{open?<X className="h-5 w-5"/>:<Menu className="h-5 w-5"/>}</button>{open&&(<div className="absolute inset-x-4 top-full mt-2 rounded-[var(--radius-card)] border border-border bg-card p-4 shadow-lg">{children}</div>)}</div>)}
