"use client"
import * as React from "react"
import { CheckCircle2 } from "lucide-react"
import { AppShell } from "@/components/golden/AppShell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
const steps = ["Workspace", "Plan", "Invite the team"]
export function OnboardingWizard() {
  const [step, setStep] = React.useState(0)
  const [done, setDone] = React.useState(false)
  const [name, setName] = React.useState("")
  const [industry, setIndustry] = React.useState("Design studio")
  const [plan, setPlan] = React.useState("Growth")
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const next = () => {
    if (step === 0 && name.trim().length < 2) { setError("Give your workspace a name of at least 2 characters."); return }
    if (step === 2 && email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setError("Enter a valid email for the invitation, or leave it blank to skip."); return }
    setError("")
    if (step === 2) setDone(true); else setStep(step + 1)
  }
  if (done) return <AppShell title="Welcome aboard"><Card><CardContent className="flex flex-col items-center space-y-3 py-12 text-center"><CheckCircle2 className="h-10 w-10 text-success" aria-hidden="true" /><p className="text-lg font-medium text-foreground">{name} is ready</p><p className="max-w-md text-sm text-muted-foreground">Your workspace is on the {plan} plan for {industry.toLowerCase()} work.{email ? ` An invitation is on its way to ${email}.` : ""} Add your first customer to send the first invoice.</p><Button>Open the dashboard</Button></CardContent></Card></AppShell>
  return <AppShell title="Set up your workspace">
    <Card className="mx-auto w-full max-w-2xl"><CardHeader><CardTitle>Step {step + 1} of 3: {steps[step]}</CardTitle><Progress value={((step + 1) / 3) * 100} aria-label="Onboarding progress" className="mt-3" /><ol className="mt-3 flex gap-4 text-sm text-muted-foreground">{steps.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={i === step ? "font-medium text-foreground" : undefined}>{i + 1}. {s}</li>)}</ol></CardHeader>
    <CardContent><div className="space-y-4">
      {step === 0 ? <><div className="space-y-2"><Label htmlFor="ob-name">Workspace name</Label><Input id="ob-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "ob-error" : undefined} placeholder="For example, Northwind Studio" /></div><div className="space-y-2"><Label htmlFor="ob-industry">Industry</Label><Select value={industry} onValueChange={setIndustry}><SelectTrigger id="ob-industry" aria-label="Industry"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Design studio">Design studio</SelectItem><SelectItem value="Clinic">Clinic</SelectItem><SelectItem value="Agency">Agency</SelectItem><SelectItem value="Logistics">Logistics</SelectItem></SelectContent></Select></div></> : null}
      {step === 1 ? <RadioGroup value={plan} onValueChange={setPlan} aria-label="Choose a plan">{[["Starter", "Rs. 12,400 per year", "Up to 200 invoices a month, one branch."], ["Growth", "Rs. 48,210 per year", "Unlimited invoices, multi-branch ledgers."], ["Scale", "Rs. 96,500 per year", "Everything in Growth, plus a dedicated manager."]].map(([value, price, text]) => <label key={value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4"><RadioGroupItem value={value} className="mt-1" /><span><span className="block font-medium text-foreground">{value} - {price}</span><span className="block text-sm text-muted-foreground">{text}</span></span></label>)}</RadioGroup> : null}
      {step === 2 ? <div className="space-y-2"><Label htmlFor="ob-email">Teammate email (optional)</Label><Input id="ob-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "ob-error" : undefined} placeholder="For example, rohan@northwind.example" /><p className="text-sm text-muted-foreground">They receive an invitation with the {plan} plan permissions. You can invite more people later.</p></div> : null}
      {error ? <p id="ob-error" role="alert" className="text-sm text-destructive">{error}</p> : null}
      <div className="flex items-center justify-between pt-2"><Button variant="outline" disabled={step === 0} onClick={() => { setError(""); setStep(step - 1) }}>Back</Button><Button onClick={next}>{step === 2 ? "Finish setup" : "Continue"}</Button></div>
    </div></CardContent></Card>
  </AppShell>
}
