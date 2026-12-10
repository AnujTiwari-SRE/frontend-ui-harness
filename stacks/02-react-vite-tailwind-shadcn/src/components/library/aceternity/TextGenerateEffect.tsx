import { useEffect, useRef, useState } from "react"
import { cn } from "../../../lib/utils"
export function TextGenerateEffect({words,children,className,stagger=90}:{words?:string;children?:string;className?:string;stagger?:number}){
 const text=words??children??""; const parts=text.split(" "); const [shown,setShown]=useState(0); const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{const el=ref.current; if(!el) return; if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setShown(parts.length); return} const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting){const id=setInterval(()=>setShown(v=>{if(v>=parts.length){clearInterval(id); return v} return v+1}),stagger); ob.disconnect()}},{threshold:0.2}); ob.observe(el); return()=>ob.disconnect()},[parts.length,stagger])
 return(<span ref={ref} className={cn("inline",className)}>{parts.map((w,i)=>(<span key={i} className="inline-block transition-[opacity,transform] duration-500" style={{opacity:i<shown?1:0.3,transform:i<shown?"translateY(0)":"translateY(4px)"}}>{w}{i<parts.length-1?"\u00A0":""}</span>))}</span>)}
