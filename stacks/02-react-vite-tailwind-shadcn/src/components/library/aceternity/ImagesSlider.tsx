import { useCallback, useEffect, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "../../../lib/utils"
export type SlideItem={src?:string;content?:ReactNode;alt?:string}
export function ImagesSlider({images,children,autoplay=true,interval=4800,className,overlayClassName}:{images:(string|SlideItem)[];children?:ReactNode;autoplay?:boolean;interval?:number;className?:string;overlayClassName?:string}){
 const slides:SlideItem[]=images.map(i=>typeof i==="string"?{src:i}:i); const [idx,setIdx]=useState(0); const [paused,setPaused]=useState(false)
 const go=useCallback((d:number)=>setIdx(v=>(v+d+slides.length)%slides.length),[slides.length])
 useEffect(()=>{if(!autoplay||paused) return; const id=setInterval(()=>go(1),interval); return()=>clearInterval(id)},[autoplay,paused,go,interval])
 useEffect(()=>{const on=(e:KeyboardEvent)=>{if(e.key==="ArrowRight") go(1); if(e.key==="ArrowLeft") go(-1)}; window.addEventListener("keydown",on); return()=>window.removeEventListener("keydown",on)},[go])
 if(!slides.length) return null
 return(<div tabIndex={0} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} className={cn("relative min-h-80 overflow-hidden rounded-[var(--radius-card)] bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",className)}>
  {slides.map((s,i)=>(<div key={i} aria-hidden={i!==idx} className="absolute inset-0 transition-[opacity,transform] duration-700" style={{opacity:i===idx?1:0,transform:i===idx?"scale(1)":"scale(1.04)",pointerEvents:i===idx?"auto":"none"}}>{s.content??(s.src?<img src={s.src} alt={s.alt??""} className="h-full w-full object-cover"/>:null)}</div>))}
  <div className={cn("relative z-10 flex min-h-80 flex-col justify-end p-5",overlayClassName)}>{children}</div>
  <div className="absolute bottom-4 right-4 z-20 flex gap-2"><button type="button" aria-label="Previous slide" onClick={()=>go(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-[var(--surface-blur)] hover:bg-background"><ChevronLeft className="h-4 w-4"/></button><button type="button" aria-label="Next slide" onClick={()=>go(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-[var(--surface-blur)] hover:bg-background"><ChevronRight className="h-4 w-4"/></button></div>
  <div className="absolute bottom-5 left-5 z-20 flex gap-1.5">{slides.map((_,i)=>(<button key={i} type="button" aria-label={`Go to slide ${i+1}`} onClick={()=>setIdx(i)} className={cn("h-1.5 rounded-full transition-opacity",i===idx?"w-6 bg-primary":"w-1.5 bg-foreground/30")}/>))}</div>
 </div>)}
