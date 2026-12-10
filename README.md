# Freerider-bevakning

Inbjudna användare loggar in och skapar bevakningar för Hertz Freerider-resor i Sverige (t.ex. från/till Luleå och Boden). När en ny resa som matchar dyker upp kommer ett mejl, och startsidan visar de resor som matchar just nu.

## Arkitektur

1. **Next.js (App Router) på Vercel** – sidor, Server Actions och API-routes, allt i Node-runtime.
2. **Neon Postgres** via `@neondatabase/serverless` (HTTP) – tabellerna i `db/schema.sql` (redan skapade, inga migreringar).
3. **Inloggning** med e-post + lösenord (bcrypt), JWT-session i httpOnly-cookie, registrering endast via inbjudan och mejlad länk.
4. **Hertz-flödet** läses live på startsidan (cachas 5 min) och matchas mot bevakningarna i `lib/match.ts`.
5. **Upstash QStash** anropar `POST /api/poll` var 30:e minut från ett schema (`freerider-poll`). Schemats body är bevakningsmotorns state.
6. **`/api/poll`** verifierar QStash-signaturen, hämtar flödet och – bara om det finns nya resor – matchar, sparar i `notifications` (varje resa mejlas en gång per bevakning) och mejlar via Resend. Neon rörs alltså inte vid vanliga kollar.

## Miljövariabler

| Namn | Beskrivning |
| --- | --- |
| `DATABASE_URL` | Neon-anslutningssträng |
| `AUTH_SECRET` | Hemlig nyckel för sessioner och mejllänkar (minst 32 slumpade tecken, t.ex. `openssl rand -base64 48`) |
| `RESEND_API_KEY` | API-nyckel för Resend |
| `ADMIN_EMAIL` | Adressen som blir admin och alltid får registrera sig |
| `MAIL_FROM` | Avsändare, standard `Freerider-bevakning <bevakning@oskarostlind.se>` |
| `APP_URL` | Publik bas-URL, t.ex. `https://freerider-bevakning.vercel.app` (mejllänkar och schemats adress `${APP_URL}/api/poll`) |
| `QSTASH_TOKEN` | Token för att skapa och läsa schemat |
| `QSTASH_CURRENT_SIGNING_KEY` | Nyckel för att verifiera leveranser till `/api/poll` |
| `QSTASH_NEXT_SIGNING_KEY` | Nästa signeringsnyckel (vid nyckelbyte) |
| `QSTASH_URL` | Valfri. Regionspecifik bas-URL, sätts av Vercels Upstash-integration |

Se `.env.example`. Bygget fungerar utan variabler; saknas någon vid anrop blir det ett tydligt fel.

## Bevakningsmotorn

Ett QStash-schema med fast id `freerider-poll` (cron `*/30 * * * *`, UTC, POST, 2 omförsök) anropar `${APP_URL}/api/poll`. Body:n är state:

```json
{ "v": 1, "seen": [70388, 70679], "updatedAt": "2026-12-10T12:00:00.000Z" }
```

Varje leverans tar alltså med sig senaste state. `/api/poll`:

1. Kräver giltig `Upstash-Signature` (annars 401).
2. Hämtar Hertz-flödet utan cache. Misslyckas det svarar den 502 (QStash försöker igen) och state lämnas orört.
3. `seen: null` (eller trasig body) = första körningen: inget mejlas, alla resor i flödet sparas som sedda.
4. Annars är nya resor = flödet minus `seen`. Bara då rörs Neon (`lib/notify.ts`). Misslyckas det (eller något mejl) blir svaret 500 och state lämnas orört, så att resorna tas om.
5. Nytt state = resor i flödet som redan setts eller nu hanterats; resor som lämnat flödet släpps. Har mängden ändrats skrivs schemat över med samma id och ny body (QStash ersätter ett schema med samma id). Misslyckas det tas samma resor om nästa gång – `notifications` hindrar dubbla mejl.

Logiken för state ligger i `lib/poll-state.ts` (ren, enhetstestad), QStash-anropen i `lib/qstash.ts`.

**Starta schemat:** sätt `QSTASH_*` och `APP_URL` i Vercel, deploya, gå till `/admin` och tryck *Starta schemat* i kortet Bevakningsmotor. Knappen skapar bara schemat om det saknas och nollställer aldrig ett befintligt state. Kortet visar status, cron, antal resor som följs och när state senast ändrades. Byts domänen: ta bort schemat i Upstash-konsolen och starta det igen från `/admin`.

## Utveckling

```bash
npm install
npm run dev      # kräver .env.local med variablerna ovan
npm test         # enhetstester (matchning, state, /api/poll med fejkad QStash/Hertz)
npm run build
```
