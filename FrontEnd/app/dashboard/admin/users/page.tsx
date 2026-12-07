import { redirect } from "next/navigation"
import { ClaimDeviceForm } from "@/components/settings/claim-device-form"
import { heading, panel } from "@/components/ui/styles"
import { AdminUsersResponse } from "@/lib/api/schemas"
import { getSession, serverRequest } from "@/lib/api/server"

export const metadata = { title: "Pengguna | AquaSmart" }

const ROLE_LABEL = {
  admin: "Administrator",
  user: "Pengguna",
  viewer: "Viewer, akses baca",
} as const

// Halaman khusus admin: user biasa diarahkan kembali ke dashboard
// (backend juga menolak /api/admin/users dengan 403).
export default async function AdminUsersPage() {
  const session = await getSession()
  if (!session || session.user.role !== "admin") redirect("/dashboard")
  const { users } = await serverRequest("/api/admin/users", AdminUsersResponse)

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#86868b]">Admin</p>
        <h1 className={heading()}>Pengguna</h1>
        <p className="max-w-prose text-sm text-muted">
          Hanya admin yang melihat halaman ini. Akun yang baru daftar langsung jadi pengguna
          biasa dan belum punya alat; alat hanya bisa didaftarkan oleh admin, untuk dirinya
          sendiri atau untuk pengguna lain.
        </p>
      </header>

      <section aria-labelledby="daftar-pengguna" className="space-y-4">
        <h2 id="daftar-pengguna" className={heading({ level: "panel", tone: "ink" })}>
          Daftar pengguna
        </h2>
        <div className={panel()}>
          {users.length === 0 ? (
            <p className="text-sm text-muted">Belum ada pengguna.</p>
          ) : (
            <ul className="space-y-3">
              {users.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{u.name}</p>
                    <p className="text-xs text-muted">
                      @{u.username}
                      {u.phone ? ` · ${u.phone}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-ink">{ROLE_LABEL[u.role]}</p>
                    <p className="text-xs text-muted">{u.device_count} alat</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="daftar-alat" className="space-y-4">
        <h2 id="daftar-alat" className={heading({ level: "panel", tone: "ink" })}>
          Daftarkan alat
        </h2>
        <p className="max-w-prose text-sm text-muted">
          Serial alat harus sudah terdaftar di stok. Pilih pemiliknya, atau kosongkan supaya alat
          jadi milik admin sendiri.
        </p>
        <div className={panel()}>
          <ClaimDeviceForm
            owners={users
              .filter((u) => u.id !== session.user.id)
              .map(({ id, name, username }) => ({ id, name, username }))}
          />
        </div>
      </section>
    </div>
  )
}
