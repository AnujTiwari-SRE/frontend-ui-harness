import { useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
export type NavItem={name:string;link:string;icon?:ReactNode}
export function FloatingNavbar({navItems,children,threshold=80,className}:{navItems:NavItem[];children?:ReactNode;threshold?:number;className?:string}){
 const [visible,setVisible]=useState(false); const last=useRef(0)
 useEffect(()=>{const on=()=>{const y=window.scrollY; setVisible(y>threshold&&y<last.current||y<=threshold&&y>10); if(y<=threshold) setVisible(y>10); last.current=y}; window.addEventListener("scroll",on,{passive:true}); on(); return()=>window.removeEventListener("scroll",on)},[threshold])
 return(<header className={cn("fixed inset-x-0 top-4 z-40 mx-auto w-fit max-w-[calc(100%-2rem)] transition-transform duration-300",visible?"translate-y-0":"-translate-y-[120%]",className)}><nav className="flex items-center gap-4 rounded-full border border-border bg-background/80 px-4 py-2 shadow-md backdrop-blur-[var(--surface-blur)]">{children}<div className="flex items-center gap-1">{navItems.map(it=>(<a key={it.name} href={it.link} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{it.icon}<span>{it.name}</span></a>))}</div></nav></header>)}
