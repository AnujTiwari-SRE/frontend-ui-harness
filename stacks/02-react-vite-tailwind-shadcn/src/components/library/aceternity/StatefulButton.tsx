import { useRef, useState, type ReactNode } from "react"
import { Check, Loader2 } from "lucide-react"
import { cn } from "../../../lib/utils"
type State="idle"|"loading"|"success"
export function StatefulButton({children,onClick,className}:{children:ReactNode;onClick:()=>Promise<void>;className?:string}){
 const [state,setState]=useState<State>("idle"); const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const run=async()=>{if(state!=="idle")return; setState("loading"); try{await onClick(); setState("success")}catch{setState("idle"); return} timer.current=setTimeout(()=>setState("idle"),1600)}
 return(<><button type="button" onClick={run} disabled={state==="loading"} className={cn("inline-flex items-center gap-2 rounded-[var(--radius-control)] border px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",state==="success"?"border-success-border bg-success-subtle text-success":"border-primary-border bg-primary text-primary-foreground",className)}>{state==="loading"?<Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none"/>:state==="success"?<Check className="h-4 w-4"/>:null}{state==="success"?"Done":children}</button><span aria-live="polite" className="sr-only">{state==="loading"?"Working":state==="success"?"Completed":""}</span></>)}
