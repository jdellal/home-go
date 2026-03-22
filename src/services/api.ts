const API_URL =
  `https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records` +
  `?where=id=38120001+OR+id=38120002&select=id,ville,adresse,gazole_prix,gazole_maj`

export type Station = {
  id: number
  ville: string
  adresse: string
  gazole_prix: number | null
  gazole_maj: string | null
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
