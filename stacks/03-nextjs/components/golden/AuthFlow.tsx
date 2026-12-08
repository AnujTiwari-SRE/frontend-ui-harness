"use client"
import * as React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
type Mode = "login" | "signup" | "forgot"
const schema = z.object({
  name: z.string().optional(),
  email: z.email("Enter a valid work email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})
type Values = z.infer<typeof schema>
const titles: Record<Mode, string> = { login: "Welcome back", signup: "Create your workspace", forgot: "Reset your password" }
export function AuthFlow() {
  const [mode, setMode] = React.useState<Mode>("login")
  const [done, setDone] = React.useState(false)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "" } })
  const errors = form.formState.errors
  const submit = async () => { await new Promise((r) => setTimeout(r, 500)); setDone(true) }
  if (done) return <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-12"><Card className="w-full"><CardContent className="flex flex-col items-center space-y-3 py-10 text-center"><CheckCircle2 className="h-10 w-10 text-success" aria-hidden="true" /><p className="text-lg font-medium text-foreground">{mode === "forgot" ? "Reset link sent" : mode === "signup" ? "Workspace created" : "Signed in"}</p><p className="text-sm text-muted-foreground">{mode === "forgot" ? "Check your inbox for a link that expires in 30 minutes." : "Your revenue dashboard is ready."}</p><Button onClick={() => { setDone(false); setMode("login") }}>Continue to dashboard</Button></CardContent></Card></main>
  return <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-12"><Card className="w-full"><CardHeader><CardTitle>{titles[mode]}</CardTitle><p className="text-sm text-muted-foreground">{mode === "login" ? "Sign in to RevenueDesk to see this month's billing." : mode === "signup" ? "Fourteen days free. No card required." : "We will email you a secure reset link."}</p></CardHeader>
  <CardContent><form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
    {mode === "signup" ? <div className="space-y-2"><Label htmlFor="auth-name">Full name</Label><Input id="auth-name" autoComplete="name" {...form.register("name")} /></div> : null}
    <div className="space-y-2"><Label htmlFor="auth-email">Work email</Label><Input id="auth-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "auth-email-error" : undefined} {...form.register("email")} />{errors.email ? <p id="auth-email-error" role="alert" className="text-sm text-destructive">{errors.email.message}</p> : null}</div>
    {mode !== "forgot" ? <div className="space-y-2"><Label htmlFor="auth-password">Password</Label><Input id="auth-password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} aria-invalid={!!errors.password} aria-describedby={errors.password ? "auth-password-error" : undefined} {...form.register("password")} />{errors.password ? <p id="auth-password-error" role="alert" className="text-sm text-destructive">{errors.password.message}</p> : null}</div> : null}
    <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Working..." : mode === "login" ? "Sign in" : mode === "signup" ? "Create workspace" : "Send reset link"}</Button>
  </form>
  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">{mode !== "signup" ? <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => setMode("signup")}>Create an account</button> : <span />}{mode === "login" ? <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => setMode("forgot")}>Forgot password?</button> : <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => setMode("login")}>Back to sign in</button>}</div>
  </CardContent></Card></main>
}
