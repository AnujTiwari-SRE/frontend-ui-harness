import { useRef, useState, type MouseEvent } from "react"
import { cn } from "../../../lib/utils"
export function TextHoverEffect({text,className}:{text:string;className?:string}){
 const ref=useRef<HTMLDivElement>(null); const [pos,setPos]=useState({x:50,y:50}); const [on,setOn]=useState(false)
 const onMove=(e:MouseEvent<HTMLDivElement>)=>{if(!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return; const r=ref.current?.getBoundingClientRect(); if(!r) return; setPos({x:((e.clientX-r.left)/r.width)*100,y:((e.clientY-r.top)/r.height)*100})}
 const mask=`radial-gradient(circle 120px at ${pos.x}% ${pos.y}%, black 0%, transparent 100%)`
 return(<div ref={ref} onMouseMove={onMove} onMouseEnter={()=>{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(true)}} onMouseLeave={()=>setOn(false)} className={cn("relative select-none text-center text-6xl font-bold tracking-tight sm:text-7xl",className)} aria-label={text}><span className="text-muted-foreground/40">{text}</span><span aria-hidden className="absolute inset-0 text-primary transition-opacity duration-300 motion-reduce:transition-none" style={{opacity:on?1:0,WebkitMaskImage:mask,maskImage:mask}}>{text}</span></div>)}
