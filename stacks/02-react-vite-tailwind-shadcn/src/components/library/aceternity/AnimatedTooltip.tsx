import { useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
export type TooltipItem={id:number|string;name:string;designation:string;avatar:ReactNode}
export function AnimatedTooltip({items,className}:{items:TooltipItem[];className?:string}){
 const [hovered,setHovered]=useState<number|string|null>(null)
 return(<div className={cn("flex items-center",className)}>{items.map(it=>(<div key={it.id} className="group relative -ml-2 first:ml-0" onMouseEnter={()=>setHovered(it.id)} onMouseLeave={()=>setHovered(null)}>
  {hovered===it.id&&(<div className="absolute -top-16 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-card)] border border-border bg-popover px-3 py-2 text-center shadow-lg [animation:tip-in_.2s_ease-out]"><style>{`@keyframes tip-in{from{opacity:0;transform:translateY(6px) rotate(-3deg) scale(.95)}to{opacity:1;transform:translateY(0) rotate(0deg) scale(1)}} @media (prefers-reduced-motion: reduce){@keyframes tip-in{from{opacity:1}to{opacity:1}}}`}</style><p className="text-sm font-medium text-foreground">{it.name}</p><p className="text-xs text-muted-foreground">{it.designation}</p></div>)}
  <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-background bg-muted transition-transform duration-200 motion-reduce:transition-none group-hover:z-10 group-hover:scale-110">{it.avatar}</div></div>))}</div>)}
