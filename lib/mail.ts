import 'server-only'
import { Resend } from 'resend'
import { appUrl, env } from './env'
import { HERTZ_BOOK_URL, bookingUrl, type Route } from './hertz'
import { formatTime } from './time'

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

type Mail = { to: string; subject: string; html: string; text: string }

let resend: Resend | null = null

export async function sendMail(mail: Mail): Promise<void> {
  resend ??= new Resend(env('RESEND_API_KEY'))
  const { error } = await resend.emails.send({ from: env('MAIL_FROM'), ...mail })
  if (error) throw new Error(`Resend: ${error.name}`)
}

const layout = (body: string) =>
  `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5;color:#111;max-width:560px">${body}<p style="color:#666;font-size:13px;margin-top:24px">Freerider-bevakning</p></div>`

const button = (href: string, label: string) =>
  `<p><a href="${escapeHtml(href)}" style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">${escapeHtml(label)}</a></p>`

export function registerMail(to: string, token: string): Mail {
  const link = `${appUrl()}/registrera/slutfor?token=${encodeURIComponent(token)}`
  return {
    to,
    subject: 'Skapa ditt konto på Freerider-bevakning',
    html: layout(
      `<p>Hej!</p><p>Klicka på knappen för att välja lösenord och skapa ditt konto. Länken gäller i 24 timmar.</p>${button(link, 'Skapa konto')}<p style="color:#666;font-size:13px">Har du inte bett om detta kan du ignorera mejlet.</p>`,
    ),
    text: `Hej!\n\nÖppna länken för att välja lösenord och skapa ditt konto (gäller i 24 timmar):\n${link}\n\nHar du inte bett om detta kan du ignorera mejlet.`,
  }
}

export function resetMail(to: string, token: string): Mail {
  const link = `${appUrl()}/aterstall?token=${encodeURIComponent(token)}`
  return {
    to,
    subject: 'Återställ ditt lösenord',
    html: layout(
      `<p>Hej!</p><p>Klicka på knappen för att välja ett nytt lösenord. Länken gäller i en timme och kan bara användas en gång.</p>${button(link, 'Välj nytt lösenord')}<p style="color:#666;font-size:13px">Har du inte bett om detta kan du ignorera mejlet.</p>`,
    ),
    text: `Hej!\n\nÖppna länken för att välja ett nytt lösenord (gäller i en timme, kan bara användas en gång):\n${link}\n\nHar du inte bett om detta kan du ignorera mejlet.`,
  }
}

export function routeSummary(r: Route): string {
  const from = r.from.name || r.from.city || '?'
  const to = r.to.name || r.to.city || '?'
  return `${from} → ${to}${r.carModel ? `, ${r.carModel}` : ''}, ${formatTime(r.availableAt)} – ${formatTime(r.latestReturn)}`
}

export function matchesMail(to: string, matched: { watchName: string; route: Route }[]): Mail {
  const app = appUrl()
  // Samma resa kan träffa flera bevakningar – visa den en gång med alla bevakningsnamn.
  const byRoute = new Map<string, { watchName: string; route: Route }>()
  for (const m of matched) {
    const seen = byRoute.get(m.route.id)
    if (seen) seen.watchName += `, ${m.watchName}`
    else byRoute.set(m.route.id, { ...m })
  }
  const items = [...byRoute.values()]
  const htmlItems = items
    .map(({ watchName, route: r }) => {
      const from = r.from.name || r.from.city || '?'
      const dest = r.to.name || r.to.city || '?'
      return `<li style="margin-bottom:14px"><strong>${escapeHtml(from)} → ${escapeHtml(dest)}</strong><br>
${r.carModel ? `${escapeHtml(r.carModel)}<br>` : ''}Hämtas från ${escapeHtml(formatTime(r.availableAt))}, åter senast ${escapeHtml(formatTime(r.latestReturn))}<br>
<span style="color:#666">Bevakning: ${escapeHtml(watchName)}</span><br>
<a href="${escapeHtml(bookingUrl(r))}">Boka den här resan</a></li>`
    })
    .join('')
  const textItems = items.map(({ watchName, route }) => `- ${routeSummary(route)} (bevakning: ${watchName})\n  Boka: ${bookingUrl(route)}`).join('\n')
  const n = items.length
  return {
    to,
    subject: n === 1 ? `Ny Freerider-resa: ${routeSummary(items[0].route)}` : `${n} nya Freerider-resor matchar dina bevakningar`,
    html: layout(
      `<p>${n === 1 ? 'En ny resa' : `${n} nya resor`} matchar dina bevakningar:</p><ul style="padding-left:18px">${htmlItems}</ul>${button(items.length === 1 ? bookingUrl(items[0].route) : HERTZ_BOOK_URL, 'Boka hos Hertz')}<p><a href="${escapeHtml(app)}">Visa dina bevakningar</a></p>`,
    ),
    text: `${n === 1 ? 'En ny resa' : `${n} nya resor`} matchar dina bevakningar:\n\n${textItems}\n\nBoka hos Hertz: ${HERTZ_BOOK_URL}\nDina bevakningar: ${app}`,
  }
}
