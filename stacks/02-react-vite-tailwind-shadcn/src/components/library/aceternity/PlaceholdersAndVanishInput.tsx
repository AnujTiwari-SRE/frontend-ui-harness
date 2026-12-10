import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "../../../lib/utils"
export function PlaceholdersAndVanishInput({placeholders,onSubmit,onChange,className}:{placeholders:string[];onSubmit:(v:string)=>void;onChange?:(v:string)=>void;className?:string}){
 const [value,setValue]=useState(""); const [pIdx,setPIdx]=useState(0); const [vanishing,setVanishing]=useState(false); const inputRef=useRef<HTMLInputElement>(null)
 useEffect(()=>{const id=setInterval(()=>setPIdx(v=>(v+1)%placeholders.length),2600); return()=>clearInterval(id)},[placeholders.length])
 const submit=(e:FormEvent)=>{e.preventDefault(); if(!value||vanishing) return; setVanishing(true); setTimeout(()=>{onSubmit(value); setValue(""); setVanishing(false); inputRef.current?.focus()},650)}
 return(<form onSubmit={submit} className={cn("relative flex items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-ring",className)}>
  <div className="relative min-w-0 flex-1"><input ref={inputRef} value={value} onChange={e=>{setValue(e.target.value); onChange?.(e.target.value)}} aria-label="Input" className="w-full bg-transparent px-3 py-2 text-sm text-foreground outline-none"/>
  {!value&&!vanishing&&(<span key={pIdx} aria-hidden className="pointer-events-none absolute inset-0 flex items-center px-3 text-sm text-muted-foreground [animation:ph-in_.4s_ease-out]"><style>{`@keyframes ph-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}} @keyframes vanish-up{to{opacity:0;transform:translateY(-14px)}}`}</style>{placeholders[pIdx]}</span>)}
  {vanishing&&(<span aria-hidden className="pointer-events-none absolute inset-0 flex items-center px-3 text-sm text-foreground">{value.split("").map((c,i)=>(<span key={i} className="inline-block" style={{animation:`vanish-up .5s ease-out ${i*22}ms forwards`}}>{c===" "?"\u00A0":c}</span>))}</span>)}
  </div>
  <button type="submit" aria-label="Submit" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowRight className="h-4 w-4"/></button></form>)}
