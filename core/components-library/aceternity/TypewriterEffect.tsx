import { useEffect, useState } from "react"
import { cn } from "../../../lib/utils"
export type TWWord={text:string;className?:string}
export function TypewriterEffect({words,className,cursorClassName}:{words:TWWord[];className?:string;cursorClassName?:string}){
 const full=words.map(w=>w.text).join(" "); const [count,setCount]=useState(0)
 useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setCount(full.length); return} const id=setInterval(()=>setCount(v=>{if(v>=full.length){clearInterval(id); return v} return v+1}),45); return()=>clearInterval(id)},[full])
 let remaining=count; const rendered=words.map((w,i)=>{const take=Math.max(0,Math.min(w.text.length,remaining)); remaining-=w.text.length+1; return(<span key={i} className={cn("inline-block",w.className)}>{w.text.slice(0,take)}{i<words.length-1&&take===w.text.length&&remaining>=-0?"\u00A0":""}</span>)})
 return(<span className={cn("inline-flex flex-wrap items-baseline",className)}>{rendered}<span aria-hidden className={cn("ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-primary",cursorClassName)}/></span>)}
export function TypewriterEffectSmooth({words,className}:{words:TWWord[];className?:string}){
 const [shown,setShown]=useState(0)
 useEffect(()=>{const id=setInterval(()=>setShown(v=>{if(v>=words.length){clearInterval(id); return v} return v+1}),260); return()=>clearInterval(id)},[words.length])
 return(<span className={cn("inline-flex flex-wrap gap-x-1.5",className)}><style>{`@keyframes tw-slide{from{opacity:.25;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>{words.map((w,i)=>(<span key={i} className={cn("inline-block",w.className)} style={{opacity:i<shown?1:0.25,animation:i<shown?"tw-slide .3s ease-out":"none"}}>{w.text}</span>))}<span aria-hidden className="ml-1 inline-block h-[1em] w-[2px] animate-pulse bg-primary"/></span>)}
