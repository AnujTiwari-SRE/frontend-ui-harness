import { createContext, useContext, useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
const Ctx=createContext<{active:string|null;setActive:(v:string|null)=>void}>({active:null,setActive:()=>undefined})
export function HoveredLink({href,children,className}:{href:string;children:ReactNode;className?:string}){return(<a href={href} className={cn("block text-sm text-muted-foreground hover:text-foreground",className)}>{children}</a>)}
export function MenuItem({item,children}:{item:string;children?:ReactNode}){
 const {active,setActive}=useContext(Ctx); const open=active===item
 return(<div className="relative" onMouseEnter={()=>setActive(item)} onFocus={()=>setActive(item)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)) setActive(null)}}>
  <button type="button" aria-expanded={open} className="rounded-[var(--radius-control)] px-3 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item}</button>
  {open&&children&&(<div className="absolute left-1/2 top-full z-40 w-80 -translate-x-1/2 pt-2"><div className="rounded-[var(--radius-card)] border border-border bg-popover p-4 shadow-lg opacity-100">{children}</div></div>)}
 </div>)}
export function NavbarMenu({children,className}:{children:ReactNode;className?:string}){
 const [active,setActive]=useState<string|null>(null)
 return(<Ctx.Provider value={{active,setActive}}><nav onMouseLeave={()=>setActive(null)} className={cn("relative flex items-center gap-1 rounded-full border border-border bg-card px-2 py-1 shadow-sm",className)}>{children}</nav></Ctx.Provider>)}
