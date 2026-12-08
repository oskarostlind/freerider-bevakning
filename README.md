# Freerider-bevakning

Inbjudna användare loggar in och skapar bevakningar för Hertz Freerider-resor i Sverige (t.ex. från/till Luleå och Boden). När en ny resa som matchar dyker upp kommer ett mejl, och startsidan visar de resor som matchar just nu.

## Arkitektur

1. **Next.js (App Router) på Vercel** – sidor, Server Actions och API-routes, allt i Node-runtime.
2. **Neon Postgres** via `@neondatabase/serverless` (HTTP) – tabellerna i `db/schema.sql` (redan skapade, inga migreringar).
3. **Inloggning** med e-post + lösenord (bcrypt), JWT-session i httpOnly-cookie, registrering endast via inbjudan och mejlad länk.
4. **Hertz-flödet** läses live på startsidan (cachas 5 min) och matchas mot bevakningarna i `lib/match.ts`.
5. **GitHub Actions** kör `poller/check.mjs` var tionde minut och skickar bara *nya* resor till `POST /api/ingest`.
6. **`/api/ingest`** verifierar GitHub OIDC-token, matchar, sparar i `notifications` (varje resa mejlas en gång per bevakning) och mejlar via Resend.

## Miljövariabler

| Namn | Beskrivning |
| --- | --- |
| `DATABASE_URL` | Neon-anslutningssträng |
| `AUTH_SECRET` | Hemlig nyckel för sessioner och mejllänkar (minst 32 slumpade tecken, t.ex. `openssl rand -base64 48`) |
| `RESEND_API_KEY` | API-nyckel för Resend |
| `ADMIN_EMAIL` | Adressen som blir admin och alltid får registrera sig |
| `MAIL_FROM` | Avsändare, standard `Freerider-bevakning <bevakning@oskarostlind.se>` |
| `APP_URL` | Publik bas-URL, t.ex. `https://freerider-bevakning.vercel.app` (används i mejllänkar och som OIDC-audience) |
| `GITHUB_REPOSITORY_ALLOWED` | Repo som får anropa `/api/ingest`, standard `oskarostlind/freerider-bevakning` |

Se `.env.example`. Bygget fungerar utan variabler; saknas någon vid anrop blir det ett tydligt fel.

## Pollern

`.github/workflows/poll.yml` körs på minut 3, 13, 23 … varje timme (och manuellt via *Run workflow*):

1. Hämtar Hertz-flödet (20 s timeout). Misslyckas det blir körningen röd och state lämnas orört.
2. Läser `state/seen.json` (återställs från Actions-cachen). Saknas filen är det första körningen: inget mejlas, bara state sparas.
3. Finns nya resor hämtas en OIDC-token (audience = `APP_URL`) och de nya resorna (råa objekt från flödet, max 500 per anrop) postas till `/api/ingest`.
4. Bara om svaret är 2xx räknas resorna som sedda. Annars blir körningen röd och de försöks igen nästa gång.
5. Nytt state = resor som finns i flödet just nu. Cachen sparas bara när state har ändrats.

`APP_URL` står högst upp i workflow-filen – ändra den om domänen byts. Ingen delad hemlighet behövs: `/api/ingest` godtar bara tokens från rätt repo och grenen `main`.

## Utveckling

```bash
npm install
npm run dev      # kräver .env.local med variablerna ovan
npm test         # enhetstester för matchningen
npm run build
```
