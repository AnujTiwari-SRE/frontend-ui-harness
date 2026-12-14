import { useRef, useState, type MouseEvent, type ReactNode } from "react"
import { MousePointer2 } from "lucide-react"
import { cn } from "../../../lib/utils"
export function FollowingPointer({children,title,className}:{children:ReactNode;title?:string;className?:string}){
 const ref=useRef<HTMLDivElement>(null); const [pos,setPos]=useState({x:0,y:0}); const [show,setShow]=useState(false)
 const onMove=(e:MouseEvent<HTMLDivElement>)=>{if(!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return; const r=ref.current?.getBoundingClientRect(); if(!r) return; setPos({x:e.clientX-r.left,y:e.clientY-r.top})}
 return(<div ref={ref} onMouseMove={onMove} onMouseEnter={()=>{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShow(true)}} onMouseLeave={()=>setShow(false)} className={cn("group relative overflow-hidden",className)}>{children}{show&&(<div aria-hidden className="pointer-events-none absolute left-0 top-0 z-30 flex items-center gap-1.5 transition-transform duration-75 motion-reduce:transition-none" style={{transform:`translate(${pos.x+12}px, ${pos.y+12}px)`}}><MousePointer2 className="h-4 w-4 text-primary" fill="var(--primary)"/>{title&&(<span className="rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground shadow-md">{title}</span>)}</div>)}</div>)}
