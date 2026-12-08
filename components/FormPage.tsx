import Link from 'next/link'
import type { ReactNode } from 'react'
import { IconArrowLeft } from '@/components/icons'

/** Ram för formulärsidor: tillbaka-länk, rubrik och ett kort med innehållet. */
export function FormPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-muted transition-colors hover:text-ink">
        <IconArrowLeft width={18} height={18} />
        Mina bevakningar
      </Link>
      <h1 className="font-display text-[2.5rem] leading-none font-extrabold sm:text-5xl">{title}</h1>
      {intro && <p className="mt-2.5 max-w-xl leading-relaxed text-ink-soft">{intro}</p>}
      <div className="card mt-6 pb-0 sm:pb-5">{children}</div>
    </div>
  )
}
