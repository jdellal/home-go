import { useEffect, useState } from 'react'
import { fetchStations, fetchTraffic, type Station, type TrafficResult, type TrafficBoth } from '../services/api'

const STATUS_CONFIG: Record<TrafficResult['status'], { label: string; dot: string; text: string; bg: string }> = {
  fluide:  { label: 'Fluide',  dot: 'bg-green-500',  text: 'text-green-600 dark:text-green-400',  bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
  ralenti: { label: 'Ralenti', dot: 'bg-orange-500', text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
  dense:   { label: 'Dense',   dot: 'bg-red-500',    text: 'text-red-600 dark:text-red-400',       bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
}

function TrafficCard({ t, label }: { t: TrafficResult; label: string }) {
  const cfg = STATUS_CONFIG[t.status]
  return (
    <div className={`flex-1 rounded-2xl border p-4 flex flex-col gap-2 ${cfg.bg}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">{label}</p>
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} animate-pulse shrink-0`} />
        <p className={`font-semibold text-sm ${cfg.text}`}>{cfg.label}</p>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {t.distanceKm} km · {t.durationMin} min
        {t.delayMin > 0 && <span className="font-medium"> · +{t.delayMin} min</span>}
      </p>
    </div>
  )
}

export default function Home() {
  const [stations, setStations] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastFetch, setLastFetch] = useState<Date | null>(null)

  const [traffic, setTraffic] = useState<TrafficBoth | null>(null)
  const [trafficLoading, setTrafficLoading] = useState(true)
  const [trafficError, setTrafficError] = useState<string | null>(null)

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

  useEffect(() => {
    loadPrices()
    loadTraffic()
  }, [])

  const formatDate = (iso: string | null) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center px-4 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2 text-center">
        Prix du Gazole
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 text-center">
        Saint-Égrève · Isère · Données en temps réel
      </p>

      {loading && (
        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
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

          {/* --- Bloc Trafic --- */}
          <div>
            {trafficLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Analyse du trafic...
              </div>
            )}
            {trafficError && <p className="text-sm text-red-500">{trafficError}</p>}
            {!trafficLoading && !trafficError && traffic && (
              <div className="flex flex-col gap-2">
                <div className="flex gap-3">
                  <TrafficCard t={traffic.aller}  label="Fontanil → Grenoble" />
                  <TrafficCard t={traffic.retour} label="Grenoble → Fontanil" />
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={loadTraffic}
                    disabled={trafficLoading}
                    className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50"
                  >
                    {trafficLoading && (
                      <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                    )}
                    Actualiser
                  </button>
                </div>
              </div>
            )}
          </div>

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
              <div>
                {index === 0 && (
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                    Le moins cher
                  </span>
                )}
                <p className={`font-semibold text-gray-900 dark:text-white ${index === 0 ? 'text-lg' : 'text-base'}`}>
                  {s.ville}
                </p>
                <p className={`text-gray-500 dark:text-gray-400 ${index === 0 ? 'text-sm' : 'text-xs'}`}>
                  {s.adresse}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Mis à jour le {formatDate(s.gazole_maj)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">
                  Gazole
                </p>
                <p className={`font-bold text-indigo-600 dark:text-indigo-400 ${index === 0 ? 'text-3xl' : 'text-xl'}`}>
                  {s.gazole_prix !== null ? `${s.gazole_prix.toFixed(3)} €` : '—'}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">par litre</p>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {lastFetch ? `Fetché le ${lastFetch.toLocaleTimeString('fr-FR')}` : ''}
            </p>
            <button
              onClick={loadPrices}
              disabled={loading}
              className="flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium disabled:opacity-50"
            >
              {loading && (
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
              )}
              Rafraîchir
            </button>
          </div>

        </div>
      )}
    </div>
  )
}
