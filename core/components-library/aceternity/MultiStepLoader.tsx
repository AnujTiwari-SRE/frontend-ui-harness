import { useEffect, useState } from "react"
import { Check, Loader2 } from "lucide-react"
import { cn } from "../../../lib/utils"
export function MultiStepLoader({loadingStates,duration=1400,visible,onComplete}:{loadingStates:{text:string}[];duration?:number;visible:boolean;onComplete?:()=>void}){
 const [idx,setIdx]=useState(0)
 useEffect(()=>{if(!visible){setIdx(0);return} const id=setInterval(()=>{setIdx(v=>{if(v>=loadingStates.length-1){clearInterval(id); onComplete?.(); return v} return v+1})},duration); return()=>clearInterval(id)},[visible,duration,loadingStates.length,onComplete])
 if(!visible) return null
 return(<div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-[var(--surface-blur)]" role="status" aria-live="polite"><div className="w-full max-w-sm space-y-3 rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-lg">{loadingStates.map((s,i)=>(<div key={s.text} className={cn("flex items-center gap-3 text-sm",i===idx?"text-foreground":i<idx?"text-muted-foreground":"text-muted-foreground/60")}><span className={cn("flex h-6 w-6 items-center justify-center rounded-full border",i<idx?"border-success-border bg-success-subtle text-success":i===idx?"border-primary-border bg-primary-subtle text-primary":"border-border bg-muted")}>{i<idx?<Check className="h-3.5 w-3.5"/>:i===idx?<Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"/>:<span className="h-1.5 w-1.5 rounded-full bg-muted-foreground"/>}</span><span className="min-w-0">{s.text}</span></div>))}</div></div>)}
