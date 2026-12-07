import Link from "next/link"
import { CurrentPage } from "@/components/app-shell/current-page"
import { LogoutButton } from "@/components/app-shell/logout-button"
import { MobileMenu } from "@/components/app-shell/mobile-menu"
import { NavLinks } from "@/components/app-shell/nav-links"
import { SessionSeed } from "@/components/app-shell/session-seed"
import { Brand } from "@/components/studio/brand"
import { brandLink } from "@/components/ui/styles"
import { AlertsResponse } from "@/lib/api/schemas"
import { requireSession, serverRequest } from "@/lib/api/server"

const ROLE_LABEL = { admin: "Administrator", user: "Pengguna", viewer: "Viewer (Akses Baca)" } as const

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession("/dashboard")
  const { unacknowledged_count } = await serverRequest("/api/alerts?limit=1", AlertsResponse)

  return (
    <div className="studio-dashboard min-h-screen bg-[#f5f5f7] text-[#1d1d1f] lg:grid lg:grid-cols-[17rem_1fr]">
      <a href="#konten" className="skip-link">
        Lewati ke konten
      </a>
      <SessionSeed session={session} />

      {/* Mobile Top Navigation */}
      <header className="relative flex items-center justify-between gap-3 border-b border-black/[0.08] bg-white/80 backdrop-blur-xl px-5 py-3.5 lg:hidden">
        <Link href="/dashboard" className={brandLink}>
          AquaSmart
        </Link>
        <MobileMenu unacknowledged={unacknowledged_count} />
      </header>

      {/* Apple Studio Sidebar (Light Mode) */}
      <aside className="studio-sidebar hidden border-r border-black/[0.08] bg-[#fbfbfd] lg:flex lg:flex-col justify-between">
        <div>
          <div className="border-b border-black/[0.08] p-5">
            <Brand href="/dashboard" />
            <p className="mt-2 text-xs font-mono text-[#86868b]">Node Control & Observability</p>
          </div>
          <nav aria-label="Navigasi utama" className="p-3">
            <NavLinks unacknowledged={unacknowledged_count} />
          </nav>
        </div>

        <div className="space-y-3 border-t border-black/[0.08] p-4 bg-black/[0.01]">
          <div className="px-2">
            <p className="text-sm font-semibold text-[#1d1d1f]">{session.user.name}</p>
            <p className="text-xs text-[#86868b]">{ROLE_LABEL[session.user.role]}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Dashboard Viewport */}
      <main id="konten" tabIndex={-1} className="min-w-0 px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="dashboard-topline flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.08] pb-5 mb-8">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-black/[0.08] text-xs font-medium text-[#1d1d1f] shadow-sm">
            <span className="size-2 rounded-full bg-[#059669] animate-pulse" />
            <span className="text-[#86868b]">Workspace</span>
            <span className="text-[#1d1d1f] font-semibold"><CurrentPage /></span>
          </div>

          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-black/[0.03] border border-black/[0.06] text-xs font-mono text-[#86868b]">
            <span className="text-[#0071e3] font-semibold">● Real-time Sync (1s)</span>
            <span>•</span>
            <span>Hardware Lease Active</span>
          </div>
        </div>

        <div className="mx-auto max-w-content">{children}</div>
      </main>
    </div>
  )
}
