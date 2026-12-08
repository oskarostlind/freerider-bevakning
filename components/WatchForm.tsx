import Link from 'next/link'
import { saveWatch } from '@/app/actions/watches'
import { ActionForm } from '@/components/ActionForm'
import { PLACES } from '@/lib/places'
import type { Watch } from '@/lib/watches'

function PlaceSelect({ name, label, value }: { name: string; label: string; value: string | null }) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? ''} className="input">
        <option value="">Var som helst</option>
        {PLACES.map((p) => (
          <option key={p.label} value={p.label}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function RadiusInput({ name, value }: { name: string; value: number | null }) {
  return (
    <div>
      <label htmlFor={name}>Radie (km)</label>
      <input id={name} name={name} type="number" inputMode="numeric" min={1} max={500} defaultValue={value ?? 20} className="input" />
    </div>
  )
}

export function WatchForm({ watch }: { watch?: Watch }) {
  return (
    <div className="space-y-4">
      <ActionForm action={saveWatch} submitLabel={watch ? 'Spara ändringar' : 'Skapa bevakning'}>
        <input type="hidden" name="id" value={watch?.id ?? ''} />
        <div>
          <label htmlFor="name">Namn</label>
          <input id="name" name="name" required maxLength={80} defaultValue={watch?.name} placeholder="t.ex. Luleå söderut" className="input" />
        </div>

        <fieldset className="grid grid-cols-[1fr_6rem] gap-3">
          <PlaceSelect name="from" label="Från" value={watch?.from_label ?? null} />
          <RadiusInput name="fromRadius" value={watch?.from_radius_km ?? null} />
          <PlaceSelect name="to" label="Till" value={watch?.to_label ?? null} />
          <RadiusInput name="toRadius" value={watch?.to_radius_km ?? null} />
        </fieldset>
        <p className="-mt-2 text-xs text-neutral-500">Välj minst en av från- och till-ort.</p>

        <fieldset className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="dateFrom">Från datum</label>
            <input id="dateFrom" name="dateFrom" type="date" defaultValue={watch?.date_from ?? ''} className="input" />
          </div>
          <div>
            <label htmlFor="dateTo">Till datum</label>
            <input id="dateTo" name="dateTo" type="date" defaultValue={watch?.date_to ?? ''} className="input" />
          </div>
        </fieldset>

        <div>
          <label htmlFor="car">Bilmodell innehåller (valfritt)</label>
          <input id="car" name="car" maxLength={60} defaultValue={watch?.car_query ?? ''} placeholder="t.ex. Volvo" className="input" />
        </div>
      </ActionForm>
      <Link href="/" className="block text-center text-sm text-neutral-600 hover:underline">
        Avbryt
      </Link>
    </div>
  )
}
