// Statisk lista över svenska orter med ungefärliga koordinater (WGS84).
export type KnownPlace = { label: string; lat: number; lon: number }

export const PLACES: KnownPlace[] = [
  // Norrbotten
  { label: 'Luleå', lat: 65.584, lon: 22.155 },
  { label: 'Luleå Airport (Kallax)', lat: 65.544, lon: 22.122 },
  { label: 'Boden', lat: 65.825, lon: 21.689 },
  { label: 'Piteå', lat: 65.317, lon: 21.48 },
  { label: 'Kalix', lat: 65.854, lon: 23.156 },
  { label: 'Haparanda', lat: 65.836, lon: 24.137 },
  { label: 'Älvsbyn', lat: 65.677, lon: 21.003 },
  { label: 'Överkalix', lat: 66.327, lon: 22.844 },
  { label: 'Övertorneå', lat: 66.389, lon: 23.655 },
  { label: 'Pajala', lat: 67.212, lon: 23.368 },
  { label: 'Jokkmokk', lat: 66.607, lon: 19.823 },
  { label: 'Gällivare', lat: 67.133, lon: 20.659 },
  { label: 'Kiruna', lat: 67.856, lon: 20.225 },
  { label: 'Arvidsjaur', lat: 65.592, lon: 19.18 },
  { label: 'Arjeplog', lat: 66.051, lon: 17.886 },
  // Västerbotten
  { label: 'Skellefteå', lat: 64.75, lon: 20.951 },
  { label: 'Umeå', lat: 63.826, lon: 20.263 },
  { label: 'Lycksele', lat: 64.596, lon: 18.675 },
  { label: 'Vilhelmina', lat: 64.624, lon: 16.656 },
  { label: 'Storuman', lat: 65.096, lon: 17.112 },
  { label: 'Sorsele', lat: 65.535, lon: 17.534 },
  { label: 'Vindeln', lat: 64.201, lon: 19.718 },
  { label: 'Robertsfors', lat: 64.192, lon: 20.85 },
  // Västernorrland & Jämtland
  { label: 'Örnsköldsvik', lat: 63.29, lon: 18.716 },
  { label: 'Sollefteå', lat: 63.167, lon: 17.267 },
  { label: 'Kramfors', lat: 62.931, lon: 17.777 },
  { label: 'Härnösand', lat: 62.632, lon: 17.938 },
  { label: 'Sundsvall', lat: 62.391, lon: 17.307 },
  { label: 'Östersund', lat: 63.179, lon: 14.636 },
  { label: 'Åre', lat: 63.399, lon: 13.081 },
  // Gävleborg & Dalarna
  { label: 'Hudiksvall', lat: 61.729, lon: 17.104 },
  { label: 'Söderhamn', lat: 61.304, lon: 17.059 },
  { label: 'Bollnäs', lat: 61.348, lon: 16.394 },
  { label: 'Gävle', lat: 60.675, lon: 17.141 },
  { label: 'Sandviken', lat: 60.616, lon: 16.776 },
  { label: 'Falun', lat: 60.607, lon: 15.636 },
  { label: 'Borlänge', lat: 60.484, lon: 15.434 },
  { label: 'Mora', lat: 61.005, lon: 14.537 },
  { label: 'Ludvika', lat: 60.149, lon: 15.187 },
  // Mälardalen & Stockholm
  { label: 'Stockholm', lat: 59.329, lon: 18.069 },
  { label: 'Arlanda', lat: 59.65, lon: 17.93 },
  { label: 'Bromma', lat: 59.354, lon: 17.94 },
  { label: 'Södertälje', lat: 59.196, lon: 17.626 },
  { label: 'Norrtälje', lat: 59.758, lon: 18.705 },
  { label: 'Uppsala', lat: 59.859, lon: 17.639 },
  { label: 'Enköping', lat: 59.636, lon: 17.078 },
  { label: 'Västerås', lat: 59.61, lon: 16.545 },
  { label: 'Eskilstuna', lat: 59.371, lon: 16.51 },
  { label: 'Nyköping', lat: 58.753, lon: 17.009 },
  { label: 'Örebro', lat: 59.275, lon: 15.213 },
  { label: 'Karlstad', lat: 59.402, lon: 13.511 },
  // Östergötland, Småland, Öland, Gotland
  { label: 'Norrköping', lat: 58.588, lon: 16.192 },
  { label: 'Linköping', lat: 58.411, lon: 15.621 },
  { label: 'Jönköping', lat: 57.782, lon: 14.161 },
  { label: 'Värnamo', lat: 57.186, lon: 14.04 },
  { label: 'Växjö', lat: 56.879, lon: 14.806 },
  { label: 'Kalmar', lat: 56.663, lon: 16.356 },
  { label: 'Västervik', lat: 57.758, lon: 16.637 },
  { label: 'Visby', lat: 57.634, lon: 18.294 },
  // Västkusten
  { label: 'Göteborg', lat: 57.709, lon: 11.975 },
  { label: 'Landvetter', lat: 57.668, lon: 12.292 },
  { label: 'Borås', lat: 57.721, lon: 12.94 },
  { label: 'Trollhättan', lat: 58.284, lon: 12.289 },
  { label: 'Uddevalla', lat: 58.349, lon: 11.938 },
  { label: 'Skövde', lat: 58.39, lon: 13.846 },
  { label: 'Varberg', lat: 57.106, lon: 12.25 },
  { label: 'Halmstad', lat: 56.674, lon: 12.857 },
  // Skåne & Blekinge
  { label: 'Helsingborg', lat: 56.046, lon: 12.694 },
  { label: 'Lund', lat: 55.705, lon: 13.191 },
  { label: 'Malmö', lat: 55.605, lon: 13.004 },
  { label: 'Ystad', lat: 55.429, lon: 13.82 },
  { label: 'Kristianstad', lat: 56.031, lon: 14.156 },
  { label: 'Karlskrona', lat: 56.161, lon: 15.587 },
]

const byLabel = new Map(PLACES.map((p) => [p.label.toLowerCase(), p]))

export function findPlace(label: string | null | undefined): KnownPlace | null {
  if (!label) return null
  return byLabel.get(label.trim().toLowerCase()) ?? null
}
