import Link from 'next/link'
import type { ReactNode } from 'react'
import { saveWatch } from '@/app/actions/watches'
import { ActionForm } from '@/components/ActionForm'
import { PLACES } from '@/lib/places'
import type { Watch } from '@/lib/watches'

function Section({ id, title, help, first, children }: { id: string; title: ReactNode; help: string; first?: boolean; children: ReactNode }) {
  return (
    <div role="group" aria-labelledby={`${id}-title`} aria-describedby={`${id}-help`} className={`grid gap-x-8 gap-y-3 py-5 sm:grid-cols-[11rem_1fr] ${first ? 'pt-0' : 'border-t border-line'}`}>
      <div>
        <div id={`${id}-title`} className="font-display text-xl leading-tight font-bold">
          {title}
        </div>
        <p id={`${id}-help`} className="mt-1 text-sm leading-snug text-muted">
          {help}
        </p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function PlaceFields({ name, radiusName, place, radius }: { name: string; radiusName: string; place: string | null; radius: number | null }) {
  return (
    <div className="grid grid-cols-[1fr_6.5rem] gap-3">
      <div className="min-w-0">
        <label htmlFor={name}>Ort</label>
        <select id={name} name={name} defaultValue={place ?? ''} className="input">
          <option value="">Var som helst</option>
          {PLACES.map((p) => (
            <option key={p.label} value={p.label}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={radiusName}>Radie (km)</label>
        <input
          id={radiusName}
          name={radiusName}
          type="number"
          inputMode="numeric"
          min={1}
          max={500}
          defaultValue={radius ?? 20}
          className="input tnum"
        />
      </div>
    </div>
  )
}

export function WatchForm({ watch }: { watch?: Watch }) {
  return (
    <ActionForm
      action={saveWatch}
      submitLabel={watch ? 'Spara ändringar' : 'Skapa bevakning'}
      stickySubmit
      className="space-y-0"
      secondary={
        <Link href="/" className="btn min-w-24">
          Avbryt
        </Link>
      }
    >
      <input type="hidden" name="id" value={watch?.id ?? ''} />

      <Section id="s-name" first title={<label htmlFor="name" className="font-display text-xl font-bold text-ink">Namn</label>} help="Syns i listan och i mejlen.">
        <input
          id="name"
          name="name"
          required
          maxLength={80}
          defaultValue={watch?.name}
          placeholder="t.ex. Luleå söderut"
          aria-describedby="s-name-help"
          className="input mt-0"
        />
      </Section>

      <Section id="s-from" title="Från" help="Var bilen hämtas. Radien räknas fågelvägen från orten.">
        <PlaceFields name="from" radiusName="fromRadius" place={watch?.from_label ?? null} radius={watch?.from_radius_km ?? null} />
      </Section>

      <Section id="s-to" title="Till" help="Var bilen lämnas. Välj minst en av från- och till-ort.">
        <PlaceFields name="to" radiusName="toRadius" place={watch?.to_label ?? null} radius={watch?.to_radius_km ?? null} />
      </Section>

      <Section id="s-date" title="Datum" help="Valfritt. Lämna tomt för att bevaka alla dagar.">
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label htmlFor="dateFrom">Från datum</label>
            <input id="dateFrom" name="dateFrom" type="date" defaultValue={watch?.date_from ?? ''} className="input tnum" />
          </div>
          <div className="min-w-0">
            <label htmlFor="dateTo">Till datum</label>
            <input id="dateTo" name="dateTo" type="date" defaultValue={watch?.date_to ?? ''} className="input tnum" />
          </div>
        </div>
      </Section>

      <Section id="s-car" title="Bil" help="Valfritt. Bara resor där bilmodellen innehåller texten.">
        <label htmlFor="car">Bilmodell innehåller</label>
        <input id="car" name="car" maxLength={60} defaultValue={watch?.car_query ?? ''} placeholder="t.ex. Volvo" className="input" />
      </Section>

      <div className="pt-2" />
    </ActionForm>
  )
}
