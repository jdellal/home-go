import type { WeatherCity } from '../services/api'

type Props = { w: WeatherCity }

function CityWeather({ w }: Props) {
  return (
    <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col gap-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {w.city}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-2xl">{w.icon}</span>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{w.temp}°</p>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{w.label}</p>
      <div className="flex gap-3 text-xs text-gray-400 dark:text-gray-500 mt-1">
        <span>Ressenti <strong className="text-gray-600 dark:text-gray-300">{w.feelsLike}°</strong></span>
        <span>Pluie <strong className={w.precipProb >= 50 ? 'text-blue-500' : 'text-gray-600 dark:text-gray-300'}>{w.precipProb}%</strong></span>
      </div>
    </div>
  )
}

export default function WeatherCard({ saintEgreve, grenoble }: { saintEgreve: WeatherCity; grenoble: WeatherCity }) {
  return (
    <div className="flex gap-3">
      <CityWeather w={saintEgreve} />
      <CityWeather w={grenoble} />
    </div>
  )
}
