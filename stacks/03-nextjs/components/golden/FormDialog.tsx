"use client"
import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
const schema = z.object({
  name: z.string().min(2, "Enter the customer name (at least 2 characters) so the invoice is addressed correctly."),
  email: z.email("Enter a work email so the invite reaches the customer."),
  plan: z.enum(["Starter", "Growth", "Scale"]),
  notes: z.string().max(280, "Keep notes under 280 characters.").optional(),
  invite: z.boolean(), draft: z.boolean(),
})
type FormValues = z.infer<typeof schema>
export function FormDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", plan: "Growth", notes: "", invite: true, draft: true } })
  const { errors, isSubmitting } = form.formState
  const submit = async (values: FormValues) => { await new Promise(r => setTimeout(r, 500)); onClose(); form.reset(); toast.success("Customer added", { description: values.invite ? values.name + " will receive an invite at " + values.email + " on the " + values.plan + " plan." : values.name + " was added on the " + values.plan + " plan without an invite." }) }
  const fieldError = (id: string, message?: string) => message ? <p id={id} role="alert" className="text-sm text-destructive">{message}</p> : null
  return <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
    <DialogContent><DialogHeader><DialogTitle>Add a customer</DialogTitle><DialogDescription>The customer is added to billing immediately. Invites and drafts are optional.</DialogDescription></DialogHeader>
    <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
      <div className="space-y-2"><Label htmlFor="cust-name">Customer name</Label><Input id="cust-name" {...form.register("name")} placeholder="Bloom Studio" aria-invalid={!!errors.name} aria-describedby="cust-name-error" />{fieldError("cust-name-error", errors.name?.message)}</div>
      <div className="space-y-2"><Label htmlFor="cust-email">Work email</Label><Input id="cust-email" type="email" {...form.register("email")} placeholder="aria@bloomstudio.in" aria-invalid={!!errors.email} aria-describedby="cust-email-error" />{fieldError("cust-email-error", errors.email?.message)}</div>
      <div className="space-y-2"><Label htmlFor="cust-plan">Plan</Label><Controller control={form.control} name="plan" render={({ field }) => (<Select value={field.value} onValueChange={field.onChange}><SelectTrigger id="cust-plan" aria-label="Plan"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Starter">Starter — Rs. 12,400 per year</SelectItem><SelectItem value="Growth">Growth — Rs. 48,210 per year</SelectItem><SelectItem value="Scale">Scale — Rs. 96,500 per year</SelectItem></SelectContent></Select>)} /></div>
      <div className="space-y-2"><Label htmlFor="cust-notes">Internal notes</Label><Textarea id="cust-notes" {...form.register("notes")} placeholder="Referred by the Jaipur founders meetup; prefers UPI payments." aria-invalid={!!errors.notes} aria-describedby="cust-notes-error" />{fieldError("cust-notes-error", errors.notes?.message)}</div>
      <div className="flex items-center justify-between gap-4"><Label htmlFor="cust-invite">Send invite email</Label><Controller control={form.control} name="invite" render={({ field }) => (<Switch id="cust-invite" checked={field.value} onCheckedChange={field.onChange} />)} /></div>
      <div className="flex items-center gap-2"><Controller control={form.control} name="draft" render={({ field }) => (<Checkbox id="cust-draft" checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />)} /><Label htmlFor="cust-draft">Create the first invoice draft</Label></div>
      <DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button></DialogClose><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Adding customer..." : "Add customer"}</Button></DialogFooter>
    </form></DialogContent></Dialog>
}
