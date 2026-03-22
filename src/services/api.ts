const API_URL =
  `https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records` +
  `?where=id%20IN%20(38120001%2C38120002)&select=id,ville,adresse,gazole_prix,gazole_maj`

export type Station = {
  id: number
  ville: string
  adresse: string
  gazole_prix: number | null
  gazole_maj: string | null
}

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export async function fetchStations(): Promise<Station[]> {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`)
  const data = await res.json()
const sorted = [...data.results].sort(
    (a: Station, b: Station) => (a.gazole_prix ?? Infinity) - (b.gazole_prix ?? Infinity)
  )
  return sorted
}

// --- Trafic TomTom ---

const FONTANIL = '45.2458333,5.6672222'
const GRENOBLE = '45.1889201,5.7056439'
const TOMTOM_KEY = import.meta.env.VITE_TOMTOM_KEY

export type TrafficResult = {
  distanceKm: number
  durationMin: number
  delayMin: number
  status: 'fluide' | 'ralenti' | 'dense'
}

export type TrafficBoth = {
  aller: TrafficResult   // Fontanil → Grenoble
  retour: TrafficResult  // Grenoble → Fontanil
}

async function fetchOneDirection(from: string, to: string): Promise<TrafficResult> {
  const url =
    `https://api.tomtom.com/routing/1/calculateRoute/${from}:${to}/json` +
    `?travelMode=car&traffic=true&key=${TOMTOM_KEY}`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Erreur TomTom ${res.status}`)
  const data = await res.json()

  const summary = data.routes[0].summary
  const durationMin = Math.round(summary.travelTimeInSeconds / 60)
  const delayMin = Math.round(summary.trafficDelayInSeconds / 60)
  const distanceKm = Math.round(summary.lengthInMeters / 100) / 10

  let status: TrafficResult['status'] = 'fluide'
  if (delayMin >= 10) status = 'dense'
  else if (delayMin >= 3) status = 'ralenti'

  return { distanceKm, durationMin, delayMin, status }
}

export async function fetchTraffic(): Promise<TrafficBoth> {
  const [aller, retour] = await Promise.all([
    fetchOneDirection(FONTANIL, GRENOBLE),
    fetchOneDirection(GRENOBLE, FONTANIL),
  ])
  return { aller, retour }
}
