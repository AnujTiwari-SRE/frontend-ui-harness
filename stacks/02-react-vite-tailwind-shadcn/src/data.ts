export type CustomerRow = { id: string; customer: string; plan: string; status: "Paid" | "Pending" | "Failed"; amount: number }
export const rows: CustomerRow[] = [
  { id: "INV-2041", customer: "Aria Mehta — Bloom Studio", plan: "Growth", status: "Paid", amount: 48210 },
  { id: "INV-2040", customer: "Rohan Shah — NorthPeak Logistics", plan: "Scale", status: "Pending", amount: 96500 },
  { id: "INV-2039", customer: "Sara Iqbal — Fern and Co", plan: "Starter", status: "Failed", amount: 12400 },
  { id: "INV-2038", customer: "Dev Patel — KiranaKart", plan: "Growth", status: "Paid", amount: 51975 },
]
export const money = (n: number) => "Rs. " + n.toLocaleString("en-IN")
