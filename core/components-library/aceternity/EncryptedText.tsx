import { useEffect, useRef, useState } from "react"
import { cn } from "../../../lib/utils"
export function EncryptedText({text,charset="!<>-_\\/[]{}=+*^?#________",className,interval=45}:{text:string;charset?:string;className?:string;interval?:number}){
 const [out,setOut]=useState(text); const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{const el=ref.current; if(!el) return; if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setOut(text); return}
  let frame=0; let id:ReturnType<typeof setInterval>|null=null
  const start=()=>{id=setInterval(()=>{frame++; const resolved=Math.floor(frame/3); setOut(text.split("").map((c,i)=>i<resolved||c===" " ? c : charset[Math.floor(Math.random()*charset.length)]).join("")); if(resolved>=text.length&&id){clearInterval(id); setOut(text)}},interval)}
  const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting){start(); ob.disconnect()}},{threshold:0.3}); ob.observe(el); return()=>{ob.disconnect(); if(id) clearInterval(id)}},[text,charset,interval])
 return(<span ref={ref} className={cn("font-mono",className)}>{out}</span>)}
