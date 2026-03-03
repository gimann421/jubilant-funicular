import { redirect } from "next/navigation"
import { auth } from "@auth"
import { SiteHeader } from "@/components/site-header"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  // Belt-and-suspenders: middleware handles edge redirects; this handles Node runtime
  if (!session) redirect("/")

  return (
    <>
      <SiteHeader />
      <div className="container mx-auto py-10 px-4">{children}</div>
    </>
  )
}
