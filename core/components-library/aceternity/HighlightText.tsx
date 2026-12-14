import { useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
export function HighlightText({children,className}:{children:ReactNode;className?:string}){
 const ref=useRef<HTMLSpanElement>(null); const [on,setOn]=useState(false)
 useEffect(()=>{const el=ref.current; if(!el) return; const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting){setOn(true); ob.disconnect()}},{threshold:0.4}); ob.observe(el); return()=>ob.disconnect()},[])
 return(<span ref={ref} className={cn("relative inline-block px-0.5",className)}><span aria-hidden className={cn("absolute inset-0 origin-left rounded-[var(--radius-control)] bg-primary-subtle transition-transform duration-700 motion-reduce:transition-none",on?"scale-x-100":"scale-x-0")}/><span className="relative">{children}</span></span>)}
