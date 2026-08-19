import { requestJson } from './apiClient'

export function getLiveLocation(trackerId) {
  return requestJson(`/api/location/live?trackerId=${encodeURIComponent(trackerId)}`, undefined, 'Location API request failed')
}

export function sendLocationPoint(payload) {
  return requestJson('/api/location/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'Location API request failed')
}

export async function reverseGeocode(lat, lng) {
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`)
  if (!response.ok) throw new Error('Reverse geocoding failed')

  const payload = await response.json()
  const address = payload.address || {}
  const locality = address.village || address.town || address.city || address.municipality || address.suburb || address.county
  const parts = [locality, address.state].filter(Boolean)

  return {
    label: parts.length ? parts.join(', ') : payload.display_name || 'Current location',
    detail: [address.postcode, address.country].filter(Boolean).join(' · '),
  }
}
