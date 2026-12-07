"use client"

import { useQuery } from "@tanstack/react-query"
import { heading, panel } from "@/components/ui/styles"
import { apiRequest, devicePath } from "@/lib/api/client"
import { type TelemetryRecord, TelemetryResponse } from "@/lib/api/schemas"
import { formatDateTime, formatNumber } from "@/lib/format"
import { assessTelemetry } from "@/lib/telemetry-validity"

export function TelemetryPanel({
  deviceId,
  record: initialRecord,
}: {
  deviceId: string
  record: TelemetryRecord | null
}) {
  const { data, isError, dataUpdatedAt } = useQuery({
    queryKey: ["telemetry-live", deviceId],
    queryFn: ({ signal }) =>
      apiRequest(devicePath(deviceId, "/telemetry?limit=1"), TelemetryResponse, { signal }),
    initialData: { telemetry: initialRecord ? [initialRecord] : [], notice: "" },
    staleTime: 0,
    refetchInterval: 1000,
    refetchOnWindowFocus: true,
  })
  const record = data.telemetry[0] ?? null
  const assessment = record ? assessTelemetry(record, Math.max(Date.now(), dataUpdatedAt)) : null

  return (
    <section aria-labelledby="telemetri" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 id="telemetri" className={heading({ level: "panel", tone: "ink" })}>
            Pembacaan Langsung ESP32
          </h2>
          <p className="text-xs font-mono text-[#86868b] mt-1">
            Interval sampling: 1s • Resolusi 12-bit ADC1
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#0071e3]/10 border border-[#0071e3]/20 text-xs font-mono text-[#0071e3]">
          <span className="size-2 rounded-full bg-[#0071e3] animate-ping" />
          <span>Active Polling</span>
        </div>
      </div>

      {isError ? (
        <p role="status" className="rounded-2xl border border-[#ef4444]/30 bg-[#fff5f5] p-4 text-xs font-mono text-[#e11d48]">
          Pembaruan sensor terputus. Mencoba rekoneksi otomatis...
        </p>
      ) : null}

      {!record ? (
        <div className="rounded-3xl border border-black/[0.08] bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-[#86868b]">
            Menunggu sinyal telemetri dari node ESP32. Pastikan firmware terhubung ke WiFi.
          </p>
        </div>
      ) : assessment ? (
        <>
          <div role="status" className="rounded-2xl border border-[#d97706]/30 bg-[#fffbeb] p-4 text-xs text-[#d97706] font-mono flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#d97706]" />
            <span>{assessment.message}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <RawReading
              id="telemetri-suhu"
              label="Suhu Air"
              value={assessment.temperature}
              emptyLabel={
                record.temperature_status === "ok" ? assessment.blocked : "Sensor tidak terbaca"
              }
              decimals={1}
              unit="°C"
              note={
                assessment.immersed && record.temperature_status === "ok"
                  ? "DS18B20 OneWire terverifikasi"
                  : record.temperature_status === "ok"
                    ? "Sensor mendeteksi suhu udara/permukaan"
                    : "Sensor belum terhubung"
              }
              detail={
                record.temperature_status === "disconnected"
                  ? "Periksa kabel DATA GPIO4 & pull-up 4.7kΩ"
                  : null
              }
            />
            <RawReading
              id="telemetri-kekeruhan"
              label="Kekeruhan Mentah"
              value={assessment.turbidity}
              emptyLabel={assessment.blocked}
              decimals={1}
              unit="%"
              note={
                assessment.immersed
                  ? "Pemetaan tegangan divider 10k/15k"
                  : assessment.reason
              }
              detail={null}
            />
            <RawReading
              id="telemetri-tds"
              label="TDS"
              value={assessment.tds}
              emptyLabel={assessment.tdsStatus}
              decimals={0}
              unit="ppm"
              note={assessment.tdsNote}
              detail={null}
            />
            <RawReading
              id="telemetri-level"
              label="Level Air Tandon"
              value={assessment.level}
              emptyLabel={assessment.blocked}
              decimals={0}
              unit="%"
              note={
                assessment.water === "present" || assessment.water === "empty"
                  ? "Pantulan ultrasonik HC-SR04 terkalibrasi"
                  : assessment.message
              }
              detail={null}
            />
          </div>

          <p className="text-xs font-mono text-[#86868b]">
            Timestamp paket: {formatDateTime(record.received_at)} • Curvature: DFRobot 25°C • Session ID: {record.source_session}
          </p>

          <details className="rounded-2xl border border-black/[0.08] bg-white p-5 text-xs font-mono shadow-sm">
            <summary className="cursor-pointer font-semibold text-[#1d1d1f] hover:text-[#0071e3] transition-colors">
              Inspeksi Diagnostik Hardware (Raw Signal Registers)
            </summary>
            <p className="my-3 text-[#86868b]">
              Sinyal listrik mentah sebelum kompensasi level dan algoritma konversi kanonis.
            </p>
            <dl className="grid gap-3 sm:grid-cols-2 mt-4 pt-4 border-t border-black/[0.06]">
              {[
                ["Suhu Sensor (DS18B20)", record.temperature, "°C"],
                ["Tegangan Sinyal TDS", record.tds_mv, "mV"],
                ["Tegangan Kekeruhan", record.turbidity_mv, "mV"],
                ["Pemetaan Kekeruhan", record.turbidity_mapping_percent, "%"],
                ["Jarak Ultrasonik (HC-SR04)", record.water_distance_cm, "cm"],
                ["Tinggi Referensi Wadah", record.tank_height_cm, "cm"],
              ].map(([label, value, unit]) => (
                <div key={String(label)} className="p-3 rounded-xl bg-[#f8f8fa] border border-black/[0.04]">
                  <dt className="text-[#86868b]">{label}</dt>
                  <dd className="font-data text-[#1d1d1f] font-semibold text-sm mt-1">
                    {typeof value === "number"
                      ? `${formatNumber(value, 1)} ${unit}`
                      : "Tidak terbaca"}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      ) : null}
    </section>
  )
}

function RawReading({
  id,
  label,
  value,
  decimals,
  unit,
  note,
  detail,
  emptyLabel = "Belum ada data",
}: {
  id: string
  label: string
  value: number | null
  decimals: number
  unit: string
  note: string
  detail: string | null
  emptyLabel?: string
}) {
  return (
    <article
      aria-labelledby={id}
      className="sensor-card rounded-3xl border border-black/[0.08] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between">
          <h3 id={id} className="text-sm font-semibold text-[#1d1d1f]">
            {label}
          </h3>
          <span className="size-2 rounded-full bg-[#0071e3] inline-block shadow-[0_0_8px_rgba(0,113,227,0.4)]" />
        </div>
        {value === null ? (
          <p className="mt-3 text-lg font-mono text-[#86868b]">{emptyLabel}</p>
        ) : (
          <p className="mt-3 font-data text-4xl font-bold tracking-tight text-[#1d1d1f]">
            {formatNumber(value, decimals)}
            <span className="ml-2 text-base font-sans font-normal text-[#86868b]">{unit}</span>
          </p>
        )}
      </div>
      <div className="mt-4 pt-3 border-t border-black/[0.06]">
        <p className="text-xs font-semibold text-[#86868b]">{note}</p>
        {detail ? <p className="mt-1 text-xs text-[#d97706]">{detail}</p> : null}
      </div>
    </article>
  )
}
