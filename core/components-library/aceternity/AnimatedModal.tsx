import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "../../../lib/utils"
const Ctx=createContext<{open:boolean;setOpen:(v:boolean)=>void}>({open:false,setOpen:()=>undefined})
export function Modal({children,open,onOpenChange}:{children:ReactNode;open?:boolean;onOpenChange?:(v:boolean)=>void}){
 const [internal,setInternal]=useState(false); const isOpen=open??internal; const setOpen=(v:boolean)=>{setInternal(v); onOpenChange?.(v)}
 return(<Ctx.Provider value={{open:isOpen,setOpen}}>{children}</Ctx.Provider>)}
export function ModalTrigger({children,className}:{children:ReactNode;className?:string}){const {setOpen}=useContext(Ctx); return(<span className={cn("inline-flex",className)} onClick={()=>setOpen(true)}>{children}</span>)}
export function ModalBody({children,className}:{children:ReactNode;className?:string}){
 const {open,setOpen}=useContext(Ctx)
 useEffect(()=>{if(!open) return; const on=(e:KeyboardEvent)=>{if(e.key==="Escape") setOpen(false)}; window.addEventListener("keydown",on); return()=>window.removeEventListener("keydown",on)},[open,setOpen])
 if(!open) return null
 return(<div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true"><style>{`@keyframes modal-in{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}} @media (prefers-reduced-motion: reduce){.modal-panel{animation:none!important}}`}</style><button type="button" aria-label="Close dialog" className="absolute inset-0 bg-background/80 backdrop-blur-[var(--surface-blur)]" onClick={()=>setOpen(false)}/><div className={cn("modal-panel relative max-h-[85vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-[var(--radius-card)] border border-border bg-card shadow-lg [animation:modal-in_.25s_ease-out]",className)}><button type="button" aria-label="Close" onClick={()=>setOpen(false)} className="absolute right-3 top-3 rounded-full bg-muted p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4"/></button>{children}</div></div>)}
export function ModalContent({children,className}:{children:ReactNode;className?:string}){return(<div className={cn("p-5",className)}>{children}</div>)}
export function ModalFooter({children,className}:{children:ReactNode;className?:string}){return(<div className={cn("flex flex-wrap justify-end gap-2 border-t border-border p-4",className)}>{children}</div>)}
