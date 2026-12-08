export type CustomerRow = { id: string; customer: string; plan: string; status: "Paid" | "Pending" | "Failed"; amount: number }
export const rows: CustomerRow[] = [
  { id: "INV-2041", customer: "Aria Mehta — Bloom Studio", plan: "Growth", status: "Paid", amount: 48210 },
  { id: "INV-2040", customer: "Rohan Shah — NorthPeak Logistics", plan: "Scale", status: "Pending", amount: 96500 },
  { id: "INV-2039", customer: "Sara Iqbal — Fern and Co", plan: "Starter", status: "Failed", amount: 12400 },
  { id: "INV-2038", customer: "Dev Patel — KiranaKart", plan: "Growth", status: "Paid", amount: 51975 },
]
export const money = (n: number) => "Rs. " + n.toLocaleString("en-IN")

export const chartSeries = [
  { month: "Aug", revenue: 81200, expenses: 52300, profit: 28900 },
  { month: "Sep", revenue: 88450, expenses: 55120, profit: 33330 },
  { month: "Oct", revenue: 84900, expenses: 56840, profit: 28060 },
  { month: "Nov", revenue: 96780, expenses: 59210, profit: 37570 },
  { month: "Dec", revenue: 104320, expenses: 61480, profit: 42840 },
  { month: "Jan", revenue: 112640, expenses: 63920, profit: 48720 },
]
export const kpis = [
  { label: "Monthly recurring revenue", value: 112640, delta: "+8.1% vs Dec", tone: "success" as const },
  { label: "Invoices paid on time", value: 94, suffix: "%", delta: "+2 pts vs Dec", tone: "success" as const },
  { label: "Failed payments", value: 7, delta: "3 need a retry nudge", tone: "warning" as const },
  { label: "Median days to pay", value: 6, delta: "-1 day vs Dec", tone: "success" as const },
]
export type NotificationItem = { id: string; title: string; detail: string; time: string; unread: boolean; tone: "info" | "success" | "warning" | "destructive" }
export const notifications: NotificationItem[] = [
  { id: "n1", title: "Payment failed for Fern and Co", detail: "Invoice INV-2039 — card declined. A retry link was sent to Sara Iqbal.", time: "12 min ago", unread: true, tone: "destructive" },
  { id: "n2", title: "NorthPeak Logistics upgraded to Scale", detail: "Prorated charge of Rs. 96,500 applies from the next cycle.", time: "1 hr ago", unread: true, tone: "success" },
  { id: "n3", title: "Payout of Rs. 2,84,300 is on its way", detail: "Arrives in the HDFC current account by Thursday.", time: "3 hrs ago", unread: true, tone: "info" },
  { id: "n4", title: "Two invoices cross 7 days unpaid", detail: "INV-2031 and INV-2028 — send a reminder before Friday.", time: "Yesterday", unread: false, tone: "warning" },
]
export const siteNav = [
  { label: "Product", href: "#product" }, { label: "Pricing", href: "#pricing" }, { label: "Customers", href: "/customers" }, { label: "Changelog", href: "#changelog" },
]
export const footerLinkGroups = [
  { title: "Product", links: [{ label: "Overview", href: "#product" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }] },
  { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Security", href: "/security" }] },
]
