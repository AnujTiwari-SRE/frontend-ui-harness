import type { ReactNode } from "react"
import { cn } from "../../../lib/utils"
export function Spotlight({children,fill="center",className}:{children?:ReactNode;fill?:"left"|"right"|"center";className?:string}){
 const pos=fill==="left"?"left-[-10%]":fill==="right"?"right-[-10%]":"left-1/2 -translate-x-1/2"
 return(<div className={cn("relative overflow-hidden",className)}><style>{`@keyframes spot-in{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}} @media (prefers-reduced-motion: reduce){.spot-cone{animation:none!important}}`}</style><div aria-hidden className={cn("spot-cone pointer-events-none absolute -top-32 h-[480px] w-[640px] max-w-full rounded-full [animation:spot-in_1.2s_ease-out]",pos)} style={{background:"radial-gradient(closest-side, color-mix(in oklch, var(--primary) 22%, transparent), transparent)"}}/><div className="relative">{children}</div></div>)}
