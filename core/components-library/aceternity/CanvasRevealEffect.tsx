import { useEffect, useRef } from "react"
import { cn } from "../../../lib/utils"
export function CanvasRevealEffect({className,dotSize=3,gap=18}:{className?:string;dotSize?:number;gap?:number}){
 const canvasRef=useRef<HTMLCanvasElement>(null); const wrapRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{const canvas=canvasRef.current; const wrap=wrapRef.current; if(!canvas||!wrap) return; const ctx=canvas.getContext("2d"); if(!ctx) return
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches; const dpr=Math.min(window.devicePixelRatio||1,2)
  const styles=getComputedStyle(document.documentElement); const c1=(styles.getPropertyValue("--primary")||"").trim(); const c2=(styles.getPropertyValue("--chart-2")||"").trim()
  let w=0,h=0,raf=0; const mouse={x:-9999,y:-9999}
  const resize=()=>{const r=wrap.getBoundingClientRect(); w=r.width; h=r.height; canvas.width=w*dpr; canvas.height=h*dpr; canvas.style.width=`${w}px`; canvas.style.height=`${h}px`; ctx.setTransform(dpr,0,0,dpr,0,0)}
  const draw=()=>{ctx.clearRect(0,0,w,h); for(let x=gap/2;x<w;x+=gap){for(let y=gap/2;y<h;y+=gap){const d=Math.hypot(x-mouse.x,y-mouse.y); const t=Math.max(0,1-d/160); ctx.globalAlpha=0.18+t*0.82; ctx.fillStyle=t>0.45&&c2?c2:(c1||"currentColor"); ctx.beginPath(); ctx.arc(x,y,dotSize/2+t*1.6,0,Math.PI*2); ctx.fill()}} ctx.globalAlpha=1}
  const onMove=(e:MouseEvent)=>{const r=wrap.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; if(reduced) draw()}
  let visible=true; const loop=()=>{if(visible&&!reduced) draw(); raf=requestAnimationFrame(loop)}
  const ob=new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:0.02}); ob.observe(wrap)
  resize(); draw(); if(!reduced) raf=requestAnimationFrame(loop)
  window.addEventListener("resize",resize); wrap.addEventListener("mousemove",onMove); wrap.addEventListener("mouseleave",()=>{mouse.x=-9999; mouse.y=-9999})
  return()=>{cancelAnimationFrame(raf); ob.disconnect(); window.removeEventListener("resize",resize); wrap.removeEventListener("mousemove",onMove)}},[dotSize,gap])
 return(<div ref={wrapRef} className={cn("relative min-h-48 overflow-hidden",className)}><canvas ref={canvasRef} aria-hidden className="block"/></div>)}
