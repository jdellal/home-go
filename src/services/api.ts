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

// --- Meteo Open-Meteo ---

export type WeatherCity = {
  city: string
  temp: number
  feelsLike: number
  precipProb: number
  icon: string
  label: string
}

function wmoInfo(code: number): { icon: string; label: string } {
  if (code === 0)                    return { icon: '☀️',  label: 'Ensoleillé' }
  if (code === 1)                    return { icon: '🌤️', label: 'Peu nuageux' }
  if (code === 2)                    return { icon: '⛅',  label: 'Nuageux' }
  if (code === 3)                    return { icon: '☁️',  label: 'Couvert' }
  if (code === 45 || code === 48)    return { icon: '🌫️', label: 'Brouillard' }
  if (code >= 51 && code <= 55)      return { icon: '🌦️', label: 'Bruine' }
  if (code >= 61 && code <= 65)      return { icon: '🌧️', label: 'Pluie' }
  if (code >= 71 && code <= 75)      return { icon: '🌨️', label: 'Neige' }
  if (code >= 80 && code <= 82)      return { icon: '🌧️', label: 'Averses' }
  if (code >= 85 && code <= 86)      return { icon: '🌨️', label: 'Averses neige' }
  if (code >= 95)                    return { icon: '⛈️',  label: 'Orage' }
  return { icon: '🌡️', label: 'Inconnu' }
}

async function fetchWeatherCity(city: string, lat: number, lon: number): Promise<WeatherCity> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code` +
    `&hourly=precipitation_probability&forecast_days=1&timezone=Europe%2FParis`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Météo ${res.status}`)
  const data = await res.json()

  const c = data.current
  const nowHour = new Date(c.time).getHours()
  const precipProb = data.hourly.precipitation_probability[nowHour] ?? 0

  return {
    city,
    temp: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    precipProb,
    ...wmoInfo(c.weather_code),
  }
}

export async function fetchWeather(): Promise<{ saintEgreve: WeatherCity; grenoble: WeatherCity }> {
  const [saintEgreve, grenoble] = await Promise.all([
    fetchWeatherCity('St-Égrève', 45.2272, 5.6847),
    fetchWeatherCity('Grenoble',  45.1885, 5.7245),
  ])
  return { saintEgreve, grenoble }
}

// --- Qualite de l'air Open-Meteo ---

export type AirQuality = {
  aqi: number
  pm25: number
  no2: number
  ozone: number
  label: 'Bon' | 'Moyen' | 'Dégradé' | 'Mauvais' | 'Très mauvais'
  color: 'green' | 'yellow' | 'orange' | 'red' | 'purple'
}

function aqiMeta(aqi: number): Pick<AirQuality, 'label' | 'color'> {
  if (aqi <= 20)  return { label: 'Bon',          color: 'green'  }
  if (aqi <= 40)  return { label: 'Bon',          color: 'green'  }
  if (aqi <= 60)  return { label: 'Moyen',        color: 'yellow' }
  if (aqi <= 80)  return { label: 'Dégradé',      color: 'orange' }
  if (aqi <= 100) return { label: 'Mauvais',      color: 'red'    }
  return            { label: 'Très mauvais',  color: 'purple' }
}

export async function fetchAirQuality(): Promise<AirQuality> {
  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=45.1885&longitude=5.7245&current=european_aqi,pm2_5,nitrogen_dioxide,ozone`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Air Quality ${res.status}`)
  const data = await res.json()
  const c = data.current

  return {
    aqi:   c.european_aqi,
    pm25:  Math.round(c.pm2_5),
    no2:   Math.round(c.nitrogen_dioxide),
    ozone: Math.round(c.ozone),
    ...aqiMeta(c.european_aqi),
  }
}
