"use client"

import {
  Bell,
  CalendarClock,
  Compass,
  FileBarChart,
  Gauge,
  Settings,
  SlidersHorizontal,
  UserRound,
  Users,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "@/hooks/use-session"
import { cn } from "@/lib/utils"

// Order follows the contract weight of each feature; Jelajah 3D, the only link out of the
// dashboard, sits beside the readings because it shows the hardware behind them.
// Icons name what each route holds, not a uniform library look.
export const LINKS = [
  { href: "/dashboard", label: "Kualitas Air", icon: Gauge },
  { href: "/jelajah", label: "Jelajah 3D", icon: Compass },
  { href: "/dashboard/control", label: "Kontrol Aktuator", icon: SlidersHorizontal },
  { href: "/dashboard/schedule", label: "Jadwal Pakan", icon: CalendarClock },
  { href: "/dashboard/alerts", label: "Peringatan", icon: Bell },
  { href: "/dashboard/reports", label: "Laporan", icon: FileBarChart },
  { href: "/dashboard/settings", label: "Pengaturan", icon: Settings },
  { href: "/dashboard/profile", label: "Profil", icon: UserRound },
] as const

// Menu admin: hanya dirender untuk role admin, di bawah pemisah "Admin".
// User biasa tidak melihat menu ini dan tidak bisa membuka halamannya
// (backend juga menolak dengan 403).
const ADMIN_LINKS = [
  { href: "/dashboard/admin/users", label: "Pengguna", icon: Users },
] as const

// /dashboard is a prefix of every other route, so it only matches exactly.
export function isActive(href: string, pathname: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href)
}

type NavLink = { href: string; label: string; icon: typeof Gauge }

export function NavLinks({
  unacknowledged,
  onNavigate,
}: {
  unacknowledged: number
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user.role === "admin"

  function linkItem({ href, label, icon: Icon }: NavLink) {
    const active = isActive(href, pathname)
    return (
      <li key={href}>
        <Link
          href={href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-crisp px-3 text-sm font-medium",
            active ? "bg-deep-current text-foam" : "text-ink hover:bg-bg-deep",
          )}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <span className="flex-1">{label}</span>
          {href === "/dashboard/alerts" && unacknowledged > 0 ? (
            <span
              className={cn(
                "rounded-crisp px-2 py-0.5 font-data text-xs",
                active ? "bg-foam text-ink" : "bg-alarm-coral-text text-white",
              )}
            >
              {unacknowledged}
              <span className="sr-only"> peringatan belum ditangani</span>
            </span>
          ) : null}
        </Link>
      </li>
    )
  }

  return (
    <ul className="space-y-1">
      {LINKS.map(linkItem)}
      {isAdmin ? (
        <>
          <li aria-hidden="true" className="pt-3">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[#86868b]">
              Admin
            </p>
          </li>
          {ADMIN_LINKS.map(linkItem)}
        </>
      ) : null}
    </ul>
  )
}
