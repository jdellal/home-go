import type { TrafficResult } from '../services/api'

const STATUS_CONFIG: Record<TrafficResult['status'], { label: string; dot: string; text: string; bg: string }> = {
  fluide:  { label: 'Fluide',  dot: 'bg-green-500',  text: 'text-green-600 dark:text-green-400',  bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
  ralenti: { label: 'Ralenti', dot: 'bg-orange-500', text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
  dense:   { label: 'Dense',   dot: 'bg-red-500',    text: 'text-red-600 dark:text-red-400',       bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
}

type Props = { t: TrafficResult; label: string; highlighted?: boolean }

export default function TrafficCard({ t, label, highlighted = false }: Props) {
  const cfg = STATUS_CONFIG[t.status]

  const arrival = new Date(Date.now() + t.durationMin * 60000)
  const arrivalStr = arrival.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className={`flex-1 rounded-2xl border p-4 flex flex-col gap-2 ${cfg.bg} ${highlighted ? 'ring-2 ring-indigo-400 dark:ring-indigo-500' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">{label}</p>
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} animate-pulse shrink-0`} />
        <p className={`font-semibold text-sm ${cfg.text}`}>{cfg.label}</p>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {t.distanceKm} km · {t.durationMin} min
        {t.delayMin > 0 && <span className="font-medium"> · +{t.delayMin} min</span>}
      </p>
      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
        Arrivée estimée : {arrivalStr}
      </p>
    </div>
  )
}
