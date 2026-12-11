import type { Thresholds } from "@/lib/api/schemas"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import { limitText, PARAMETERS, type ParameterKey, withinLimits } from "@/lib/water-quality"

// v1.5.0: ph boleh null (bacaan hasil konversi telemetri tanpa sensor pH).
// Kartu sudah menanganinya (nilai null -> "--" / "Belum dapat dinilai").
type Reading = { ph: number | null; temperature: number; turbidity: number }

export function ParameterCard({
  parameterKey,
  reading,
  thresholds,
}: {
  parameterKey: ParameterKey
  reading: Reading | null
  thresholds: Thresholds
}) {
  const parameter = PARAMETERS.find((p) => p.key === parameterKey)
  if (!parameter) return null
  const value = reading ? reading[parameterKey] : null
  const ok = value === null ? null : withinLimits(parameterKey, value, thresholds)

  return (
    <article
      aria-labelledby={`param-${parameterKey}`}
      data-status={ok === null ? "none" : ok ? "ok" : "out"}
      className={cn(
        "sensor-card rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300",
        ok === false
          ? "border-[#ef4444]/60 bg-[#fff5f5] shadow-sm"
          : "border-black/[0.08] bg-white hover:shadow-md",
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 id={`param-${parameterKey}`} className="text-sm font-semibold text-[#1d1d1f]">
            {parameter.label}
          </h3>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold flex items-center gap-1.5",
              ok === null
                ? "bg-black/[0.04] text-[#86868b]"
                : ok
                  ? "bg-[#059669]/10 text-[#059669] border border-[#059669]/20"
                  : "bg-[#e11d48]/10 text-[#e11d48] border border-[#e11d48]/20",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                ok === null ? "bg-[#86868b]" : ok ? "bg-[#059669] animate-pulse" : "bg-[#e11d48]",
              )}
            />
            {ok === null ? "Pending" : ok ? "Nominal" : "Perhatian"}
          </span>
        </div>

        {value === null ? (
          <p className="mt-4 text-xl text-[#86868b] font-mono">--</p>
        ) : (
          <p className="mt-2 font-data text-5xl font-bold tracking-tight text-[#1d1d1f]">
            {formatNumber(value, parameter.decimals)}
            <span className="ml-2 text-base font-sans font-normal text-[#86868b]">
              {parameter.unit}
            </span>
          </p>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-black/[0.06]">
        <p
          className={cn(
            "text-xs font-semibold tracking-wide",
            ok === null ? "text-[#86868b]" : ok ? "text-[#059669]" : "text-[#e11d48]",
          )}
        >
          {ok === null ? "Belum dapat dinilai" : ok ? parameter.okLabel : parameter.outLabel}
        </p>
        <p className="mt-1 text-xs font-mono text-[#86868b]">{limitText(parameterKey, thresholds)}</p>
      </div>
    </article>
  )
}
