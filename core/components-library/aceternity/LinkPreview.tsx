import { useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
export function LinkPreview({href,children,preview,className,onPreload}:{href:string;children:ReactNode;preview:ReactNode;className?:string;onPreload?:()=>void}){
 const [open,setOpen]=useState(false)
 return(<span className={cn("relative inline-block",className)} onMouseEnter={()=>{setOpen(true); onPreload?.()}} onMouseLeave={()=>setOpen(false)}>
  <a href={href} onFocus={()=>{setOpen(true); onPreload?.()}} onBlur={()=>setOpen(false)} className="text-primary underline decoration-primary-border underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{children}</a>
  {open&&(<span className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 block w-64 -translate-x-1/2 rounded-[var(--radius-card)] border border-border bg-popover p-4 shadow-lg [animation:lp-in_.18s_ease-out]"><style>{`@keyframes lp-in{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}} @media (prefers-reduced-motion: reduce){@keyframes lp-in{from{opacity:1}to{opacity:1}}}`}</style>{preview}</span>)}
 </span>)}
