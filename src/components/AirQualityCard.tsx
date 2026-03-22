import type { AirQuality } from '../services/api'

const COLOR = {
  green:  { bar: 'bg-green-500',  text: 'text-green-600 dark:text-green-400',  bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
  yellow: { bar: 'bg-yellow-400', text: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' },
  orange: { bar: 'bg-orange-500', text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
  red:    { bar: 'bg-red-500',    text: 'text-red-600 dark:text-red-400',       bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
  purple: { bar: 'bg-purple-500', text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' },
}

const MAX_AQI = 120

type Props = { air: AirQuality }

export default function AirQualityCard({ air }: Props) {
  const cfg = COLOR[air.color]
  const pct = Math.min(Math.round((air.aqi / MAX_AQI) * 100), 100)

  return (
    <div className={`rounded-2xl border p-4 flex flex-col gap-3 ${cfg.bg}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">🌬️</span>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
            Air · Grenoble
          </p>
        </div>
        <p className={`text-sm font-bold ${cfg.text}`}>IQA : {air.aqi}</p>
      </div>

      {/* Barre de progression */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${cfg.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={`text-sm font-semibold w-24 text-right ${cfg.text}`}>{air.label}</span>
      </div>

      {/* Polluants */}
      <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
        <span>PM2.5 : <strong>{air.pm25} µg/m³</strong></span>
        <span>NO₂ : <strong>{air.no2} µg/m³</strong></span>
        <span>O₃ : <strong>{air.ozone} µg/m³</strong></span>
      </div>
    </div>
  )
}
