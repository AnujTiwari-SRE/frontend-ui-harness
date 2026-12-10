import { useEffect, useState, type ReactNode } from "react"
import { cn } from "../../../lib/utils"
const SPOTS=[{x:"-8%",y:"-30%"},{x:"22%",y:"-55%"},{x:"58%",y:"-35%"},{x:"92%",y:"-50%"},{x:"40%",y:"55%"},{x:"78%",y:"45%"}]
export function CoverSparkleText({children,className}:{children:ReactNode;className?:string}){
 const [tick,setTick]=useState(0); const [active,setActive]=useState(true)
 useEffect(()=>{const id=setInterval(()=>setTick(v=>v+1),1400); return()=>clearInterval(id)},[])
 return(<span className={cn("relative inline-block",className)} onMouseEnter={()=>setActive(true)}>{SPOTS.map((s,i)=>(<svg key={`${tick}-${i}`} data-illustration aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute h-3.5 w-3.5 [animation:spark-pop_.9s_ease-out_forwards]" style={{left:s.x,top:s.y,opacity:active?undefined:0}} fill="var(--primary)"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"/></svg>))}<style>{`@keyframes spark-pop{0%{opacity:0;transform:scale(.3) rotate(0deg)}40%{opacity:1}100%{opacity:0;transform:scale(1.15) rotate(35deg)}} @media (prefers-reduced-motion: reduce){svg[data-illustration]{animation:none!important;opacity:.6}}`}</style><span className="relative">{children}</span></span>)}
