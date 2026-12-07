"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { button } from "@/components/ui/styles"
import { useControlActuator } from "@/hooks/use-control"

// Tombol sekali jalan: menyuruh perangkat mengecek update firmware sekarang,
// tanpa menunggu jadwal otomatis jam 03:00. Hanya dirender untuk admin
// (halaman kontrol yang memutuskan).
export function CheckUpdateButton({ deviceId }: { deviceId: string }) {
  const router = useRouter()
  const check = useControlActuator(deviceId)
  const [sent, setSent] = useState(false)

  function send() {
    setSent(false)
    check.mutate(
      { actuator: "ota_check", value: true, request_id: crypto.randomUUID() },
      {
        onSuccess: () => {
          setSent(true)
          router.refresh()
        },
      },
    )
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={send}
        disabled={check.isPending}
        className={button({ tone: "primary", className: "w-full" })}
      >
        {check.isPending ? "Memeriksa update..." : "Cek Update"}
      </button>
      {sent && !check.isError ? (
        <p className="text-sm text-muted">
          Perintah cek update tercatat. Statusnya ada di riwayat perintah di bawah.
        </p>
      ) : null}
      {check.isError ? (
        <p role="alert" className="text-sm text-alarm-coral-text">
          {check.error.message}
        </p>
      ) : null}
    </div>
  )
}
