import { useEffect, useState } from "react"
import { cn } from "../../../lib/utils"
export function FlipWords({words,interval=2200,className}:{words:string[];interval?:number;className?:string}){
 const [idx,setIdx]=useState(0); const [reduced,setReduced]=useState(false)
 useEffect(()=>{setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); const id=setInterval(()=>setIdx(v=>(v+1)%words.length),interval); return()=>clearInterval(id)},[words.length,interval])
 if(!words.length) return null
 return(<span className={cn("relative inline-block min-w-0",className)}><style>{`@keyframes flip-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style><span key={idx} className={reduced?"inline-block":"inline-block [animation:flip-in_.35s_ease-out]"}>{words[idx]}</span></span>)}
