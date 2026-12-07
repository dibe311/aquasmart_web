"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { fieldProps } from "@/components/ui/a11y"
import { Field } from "@/components/ui/field"
import { button, control } from "@/components/ui/styles"
import { useClaimDevice } from "@/hooks/use-devices"
import { DeviceClaimInput } from "@/lib/api/schemas"
import { fieldErrors } from "@/lib/form"

const SERIAL_HINT = "Tertera pada label perangkat. Huruf kecil diubah otomatis jadi huruf besar."
const OWNER_HINT = "Kosongkan untuk mendaftarkan alat atas nama admin sendiri."

// owners: daftar pengguna yang bisa dipilih sebagai pemilik alat. Bila tidak
// diisi (form di Pengaturan), alat jadi milik admin yang mengklaim.
export function ClaimDeviceForm({
  owners,
}: {
  owners?: Array<{ id: number; name: string; username: string }>
}) {
  const router = useRouter()
  const claim = useClaimDevice()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [claimed, setClaimed] = useState<string>()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const ownerId = data.get("user_id")
    const parsed = DeviceClaimInput.safeParse({
      serial_number: data.get("serial_number"),
      ...(ownerId ? { user_id: Number(ownerId) } : {}),
    })
    setClaimed(undefined)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})
    claim.mutate(parsed.data, {
      onSuccess: ({ device }) => {
        const owner = owners?.find((u) => u.id === device.user_id)
        setClaimed(
          owner
            ? `${device.name} (${device.id}) didaftarkan untuk ${owner.name}.`
            : `${device.name} (${device.id}) masuk ke ruang budidaya ini.`,
        )
        form.reset()
        router.refresh()
      },
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field
        id="serial-number"
        label="Serial perangkat"
        hint={SERIAL_HINT}
        error={errors.serial_number}
      >
        <input
          name="serial_number"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${control({ font: "data" })}`}
          {...fieldProps("serial-number", { hint: SERIAL_HINT, error: errors.serial_number })}
        />
      </Field>

      {owners && owners.length > 0 ? (
        <Field id="claim-owner" label="Pemilik alat" hint={OWNER_HINT} error={errors.user_id}>
          <select
            name="user_id"
            className={`${control({ font: "data" })}`}
            {...fieldProps("claim-owner", { hint: OWNER_HINT, error: errors.user_id })}
          >
            <option value="">Saya sendiri (admin)</option>
            {owners.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} (@{u.username})
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <button type="submit" disabled={claim.isPending} className={button()}>
        {claim.isPending ? "Menghubungkan..." : "Hubungkan perangkat"}
      </button>

      {claim.isError ? (
        <p role="alert" className="text-sm text-alarm-coral-text">
          {claim.error.message}
        </p>
      ) : null}
      {claimed && !claim.isPending ? (
        <p role="status" className="text-sm text-ink">
          {claimed}
        </p>
      ) : null}
    </form>
  )
}
