"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { AlertTriangle, Camera, CheckCircle2, Sparkles } from "lucide-react"
import { fieldProps } from "@/components/ui/a11y"
import { Field } from "@/components/ui/field"
import { button, control, panel, statusText } from "@/components/ui/styles"
import { useCreateObservation } from "@/hooks/use-observations"
import { ObservationInput } from "@/lib/api/schemas"
import { fieldErrors } from "@/lib/form"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

interface VisionDetection {
  class: string
  confidence: number
  box: [number, number, number, number]
}

interface VisionResult {
  domain: "melon" | "fish"
  detections_count?: number
  detected_fish_count?: number
  healthy_count?: number
  diseased_count?: number
  primary_status?: string
  primary_issues?: string[]
  severity: "healthy" | "moderate" | "warning" | "danger" | "high"
  detections: VisionDetection[]
  recommendations?: string[]
  water_quality_actions?: string[]
  logged_observation_id?: number
}

const DATE_HINT = "Tanggal UTC, tidak boleh melewati hari ini."
const MEASURE_HINT = "Boleh dikosongkan kalau tidak diukur."
const NOTES_HINT = "Isi minimal salah satu: berat, panjang, atau catatan."

// An empty measurement field means the sample was not measured; the API stores null.
function optionalNumber(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || value.trim() === "") return null
  return Number(value)
}

// today comes from the server render so the default and the max attribute match the
// UTC day the page was built with, instead of drifting with the browser clock.
export function ObservationForm({ deviceId, today }: { deviceId: string; today: string }) {
  const router = useRouter()
  const create = useCreateObservation()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<string>()
  const [visionDomain, setVisionDomain] = useState<"melon" | "fish">("melon")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [visionResult, setVisionResult] = useState<VisionResult | null>(null)
  const [visionError, setVisionError] = useState<string | null>(null)
  const [notesValue, setNotesValue] = useState("")

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
      setVisionResult(null)
      setVisionError(null)
    }
  }

  async function handleVisionScan() {
    if (!imageFile) return
    setIsScanning(true)
    setVisionError(null)
    try {
      const formData = new FormData()
      formData.append("image", imageFile)
      formData.append("device_id", deviceId)
      const res = await fetch(`/api/v1/vision/detect-${visionDomain}`, {
        method: "POST",
        body: formData,
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.error?.message || `Gagal menganalisis citra (${res.status})`)
      }
      const result = (await res.json()) as VisionResult
      setVisionResult(result)
      const recs = result.recommendations || result.water_quality_actions || []
      const status = result.primary_status || result.primary_issues?.join(", ") || "Terdeteksi"
      const generatedNote = `[Vision AI YOLOv11 - ${visionDomain === "melon" ? "Melon NFT" : "Ikan Kolam"}] Status: ${status}, Severity: ${result.severity}. Rekomendasi: ${recs.join("; ")}`
      setNotesValue((prev) => (prev ? `${prev}\n${generatedNote}` : generatedNote))
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses citra."
      setVisionError(msg)
    } finally {
      setIsScanning(false)
    }
  }
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const parsed = ObservationInput.safeParse({
      device_id: deviceId,
      observed_at: data.get("observed_at"),
      weight_g: optionalNumber(data.get("weight_g")),
      length_cm: optionalNumber(data.get("length_cm")),
      notes: String(data.get("notes") ?? ""),
    })
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})
    setSaved(undefined)
    create.mutate(parsed.data, {
      onSuccess: ({ observation }) => {
        setSaved(`Observasi ${formatDate(observation.observed_at)} tersimpan.`)
        form.reset()
        router.refresh()
      },
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* AI Vision Snapshot Card */}
      <div className={cn(panel(), "space-y-4 border-black/10 bg-black/[0.02]")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-deep-current" />
            <span className="font-semibold text-deep-current">Pemeriksaan AI Vision (YOLOv11)</span>
          </div>
          <div className="flex items-center rounded-full bg-black/5 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => { setVisionDomain("melon"); setVisionResult(null); }}
              className={cn("rounded-full px-3 py-1 transition-all", visionDomain === "melon" ? "bg-white font-semibold shadow-xs text-ink" : "text-muted hover:text-ink")}
            >
              Melon NFT
            </button>
            <button
              type="button"
              onClick={() => { setVisionDomain("fish"); setVisionResult(null); }}
              className={cn("rounded-full px-3 py-1 transition-all", visionDomain === "fish" ? "bg-white font-semibold shadow-xs text-ink" : "text-muted hover:text-ink")}
            >
              Ikan Kolam
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="vision-file-input" className="block text-xs font-medium text-muted">
              Foto daun melon atau kondisi fisik ikan kolam:
            </label>
            <input
              id="vision-file-input"
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-black/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink hover:file:bg-black/20"
            />
            {imageFile ? (
              <button
                type="button"
                onClick={handleVisionScan}
                disabled={isScanning}
                className={cn(button({ tone: "secondary", size: "compact" }), "mt-2 w-full sm:w-auto text-xs")}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isScanning ? "Memproses Model AI..." : "Pindai Diagnosis AI"}
              </button>
            ) : null}
          </div>

          {imagePreview ? (
            <div className="flex items-center gap-3 rounded-crisp border border-black/10 bg-white p-2">
              <img src={imagePreview} alt="Preview observasi" className="h-20 w-20 rounded-md object-cover border border-black/5" />
              <div className="text-xs text-muted space-y-1 overflow-hidden">
                <p className="font-medium text-ink truncate">{imageFile?.name}</p>
                <p>{imageFile ? `${(imageFile.size / 1024).toFixed(1)} KB` : ""}</p>
              </div>
            </div>
          ) : null}
        </div>

        {visionError ? (
          <div className="flex items-center gap-2 rounded-md bg-alarm-coral-text/10 p-2.5 text-xs text-alarm-coral-text">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{visionError}</span>
          </div>
        ) : null}

        {visionResult ? (
          <div className="space-y-2 rounded-crisp border border-clear-water-text/20 bg-clear-water-text/5 p-3 text-xs">
            <div className="flex items-center justify-between font-semibold">
              <div className="flex items-center gap-1.5 text-ink">
                <CheckCircle2 className="h-4 w-4 text-clear-water-text" />
                <span>Diagnosis: {visionResult.primary_status || visionResult.primary_issues?.join(", ") || "Terdeteksi"}</span>
              </div>
              <span className={statusText({ tone: visionResult.severity === "high" || visionResult.severity === "danger" ? "danger" : visionResult.severity === "moderate" || visionResult.severity === "warning" ? "warning" : "ok" })}>
                Tingkat: {visionResult.severity}
              </span>
            </div>
            <p className="text-muted">
              Objek terdeteksi: {visionResult.detections_count ?? visionResult.detected_fish_count} ({visionResult.domain === "melon" ? `${visionResult.detections?.length || 0} lesi/daun` : `${visionResult.healthy_count} sehat, ${visionResult.diseased_count} bergejala`})
            </p>
            {(visionResult.recommendations || visionResult.water_quality_actions)?.length ? (
              <ul className="list-inside list-disc text-muted space-y-0.5">
                {(visionResult.recommendations || visionResult.water_quality_actions)?.map((r: string, idx: number) => (
                  <li key={idx} className="truncate">{r}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          id="observation-date"
          label="Tanggal pengamatan"
          hint={DATE_HINT}
          error={errors.observed_at}
        >
          <input
            name="observed_at"
            type="date"
            max={today}
            defaultValue={today}
            className={control()}
            {...fieldProps("observation-date", { hint: DATE_HINT, error: errors.observed_at })}
          />
        </Field>

        <Field
          id="observation-weight"
          label="Berat sampel (gram)"
          hint={MEASURE_HINT}
          error={errors.weight_g}
        >
          <input
            name="weight_g"
            type="number"
            inputMode="decimal"
            step="0.1"
            min={0}
            className={control()}
            {...fieldProps("observation-weight", { hint: MEASURE_HINT, error: errors.weight_g })}
          />
        </Field>

        <Field
          id="observation-length"
          label="Panjang sampel (cm)"
          hint={MEASURE_HINT}
          error={errors.length_cm}
        >
          <input
            name="length_cm"
            type="number"
            inputMode="decimal"
            step="0.1"
            min={0}
            className={control()}
            {...fieldProps("observation-length", { hint: MEASURE_HINT, error: errors.length_cm })}
          />
        </Field>
      </div>

      <Field id="observation-notes" label="Catatan" hint={NOTES_HINT} error={errors.notes}>
        <textarea
          name="notes"
          rows={3}
          value={notesValue}
          onChange={(e) => setNotesValue(e.target.value)}
          className={cn(control(), "min-h-24 py-2")}
          {...fieldProps("observation-notes", { hint: NOTES_HINT, error: errors.notes })}
        />
      </Field>

      <button type="submit" disabled={create.isPending} className={button()}>
        {create.isPending ? "Menyimpan..." : "Simpan observasi"}
      </button>

      {create.isError ? (
        <p role="alert" className="text-sm text-alarm-coral-text">
          {create.error.message}
        </p>
      ) : null}
      {saved && !create.isPending ? (
        <p role="status" className="text-sm text-ink">
          {saved}
        </p>
      ) : null}
    </form>
  )
}
