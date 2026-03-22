import { useEffect, useState } from 'react'
import { fetchStations, fetchTraffic, fetchAirQuality, fetchWeather, distanceKm, type Station, type TrafficBoth, type AirQuality, type WeatherCity } from '../services/api'
import TrafficCard from '../components/TrafficCard'
import AirQualityCard from '../components/AirQualityCard'
import WeatherCard from '../components/WeatherCard'
import InstallPrompt from '../components/InstallPrompt'

const Spinner = ({ size = 'w-4 h-4' }: { size?: string }) => (
  <svg className={`animate-spin ${size}`} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
)

export default function Home() {
  const [stations, setStations] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastFetch, setLastFetch] = useState<Date | null>(null)

  const [traffic, setTraffic] = useState<TrafficBoth | null>(null)
  const [trafficLoading, setTrafficLoading] = useState(true)
  const [trafficError, setTrafficError] = useState<string | null>(null)

  const [air, setAir] = useState<AirQuality | null>(null)
  const [airLoading, setAirLoading] = useState(true)
  const [airError, setAirError] = useState<string | null>(null)

  const [weather, setWeather] = useState<{ saintEgreve: WeatherCity; grenoble: WeatherCity } | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(true)
  const [weatherError, setWeatherError] = useState<string | null>(null)

  const [direction, setDirection] = useState<'aller' | 'retour' | null>(null)

  const FONTANIL = { lat: 45.2458333, lon: 5.6672222 }
  const GRENOBLE = { lat: 45.1889201, lon: 5.7056439 }

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords
      const dFontanil = distanceKm(latitude, longitude, FONTANIL.lat, FONTANIL.lon)
      const dGrenoble = distanceKm(latitude, longitude, GRENOBLE.lat, GRENOBLE.lon)
      setDirection(dFontanil < dGrenoble ? 'aller' : 'retour')
    })
  }, [])

  const loadPrices = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchStations()
      setStations(data)
      setLastFetch(new Date())
    } catch {
      setError('Impossible de recuperer les prix. Verifie ta connexion.')
    } finally {
      setLoading(false)
    }
  }

  const loadTraffic = async () => {
    try {
      setTrafficLoading(true)
      setTrafficError(null)
      const data = await fetchTraffic()
      setTraffic(data)
    } catch {
      setTrafficError('Impossible de recuperer le trafic.')
    } finally {
      setTrafficLoading(false)
    }
  }

  const loadAir = async () => {
    try {
      setAirLoading(true)
      setAirError(null)
      const data = await fetchAirQuality()
      setAir(data)
    } catch {
      setAirError('Impossible de recuperer la qualite de l\'air.')
    } finally {
      setAirLoading(false)
    }
  }

  const loadWeather = async () => {
    try {
      setWeatherLoading(true)
      setWeatherError(null)
      const data = await fetchWeather()
      setWeather(data)
    } catch {
      setWeatherError('Impossible de recuperer la meteo.')
    } finally {
      setWeatherLoading(false)
    }
  }

  useEffect(() => {
    loadPrices()
    loadTraffic()
    loadAir()
    loadWeather()
  }, [])

  const formatDate = (iso: string | null) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center px-4 py-4">
      {loading && (
        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
          <Spinner size="w-5 h-5" />
          <span>Chargement...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-6 py-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="w-full max-w-xl flex flex-col gap-4">
          {/* --- Trafic --- */}
          <div className="flex flex-col gap-2">
            {trafficLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Spinner /> Analyse du trafic...
              </div>
            )}
            {trafficError && <p className="text-sm text-red-500">{trafficError}</p>}
            {!trafficLoading && !trafficError && traffic && (
              <>
                <div className="flex gap-3">
                  <TrafficCard t={traffic.aller}  label="Fontanil → Grenoble" highlighted={direction === 'aller'} />
                  <TrafficCard t={traffic.retour} label="Grenoble → Fontanil" highlighted={direction === 'retour'} />
                </div>
              </>
            )}
          </div>

          {/* --- Meteo --- */}
          {weatherLoading && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Spinner /> Météo...
            </div>
          )}
          {weatherError && <p className="text-sm text-red-500">{weatherError}</p>}
          {!weatherLoading && !weatherError && weather && (
            <WeatherCard saintEgreve={weather.saintEgreve} grenoble={weather.grenoble} />
          )}

          {/* --- Qualite de l'air --- */}
          {airLoading && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Spinner /> Qualite de l'air...
            </div>
          )}
          {airError && <p className="text-sm text-red-500">{airError}</p>}
          {!airLoading && !airError && air && <AirQualityCard air={air} />}

          {/* --- Prix stations --- */}
          {stations.map((s, index) => (
            <div
              key={s.id}
              className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border flex items-center justify-between ${
                index === 0
                  ? 'border-indigo-400 dark:border-indigo-500 p-6'
                  : 'border-gray-200 dark:border-gray-700 p-4'
              }`}
            >
              {index === 0 ? (
                <>
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                      Le moins cher
                    </span>
                    <p className="font-semibold text-gray-900 dark:text-white text-lg">{s.ville}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{s.adresse}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Mis à jour le {formatDate(s.gazole_maj)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">Gazole</p>
                    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                      {s.gazole_prix !== null ? `${s.gazole_prix.toFixed(3)} €` : '—'}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">par litre</p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{s.ville}</p>
                  <div className="text-right">
                    <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                      {s.gazole_prix !== null ? `${s.gazole_prix.toFixed(3)} €` : '—'}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Maj {formatDate(s.gazole_maj)}
                    </p>
                  </div>
                </>
              )}
            </div>
          ))}

          <InstallPrompt />

          {lastFetch && (
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Fetché le {lastFetch.toLocaleTimeString('fr-FR')}
            </p>
          )}

        </div>
      )}
    </div>
  )
}
