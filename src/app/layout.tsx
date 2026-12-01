import type { Metadata } from "next"
import type { ReactNode } from "react"
import "@/app/globals.css"
export const metadata: Metadata = { title: "DPM-101 Helpdesk" }
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="bg-bg text-fg">{children}</body></html>
}
